import type { AppConfig } from "../config";
import { createRefreshQueue } from "../http/refresh-queue";
import { HttpRequestError, createApiClient, type ApiClient } from "../http";
import type { AuthSession } from "../../features/auth";
import { createResponseSchema } from "./response-schema";
import { TokenSchema } from "./user-schema";

export type ApiClients = {
  readonly refresh: ApiClient;
  readonly server: ApiClient;
  readonly authenticatedFetch: typeof fetch;
};

export type ApiClientsOptions = {
  readonly config: AppConfig;
  readonly fetchImpl?: typeof fetch;
  readonly onAuthExpired: () => void;
  readonly session: AuthSession;
};

export function createApiClients(options: ApiClientsOptions): ApiClients {
  const fetchImpl = options.fetchImpl ?? fetch;
  const sharedOptions = {
    fetchImpl,
    timeoutMs: options.config.requestTimeoutMs,
  };
  const refresh = createApiClient({
    ...sharedOptions,
    baseUrl: options.config.baseUrl,
  });

  const session = options.session;
  // Only tokens from a successful refresh belong to the same sign-in.
  const renewed = new WeakMap<object, string>();
  const queue = createRefreshQueue(async () => {
    const previous = session.getState().user?.token;
    const refreshToken = session.getRefreshToken();
    if (!refreshToken) throw new HttpRequestError("Sign in required", 401);
    try {
      const response = await refresh.post(
        "/user/refresh-token",
        createResponseSchema(TokenSchema),
        { body: { refreshToken } },
      );
      if (session.getRefreshToken() !== refreshToken)
        throw new Error("Session changed");
      if (previous) renewed.set(previous, response.data.accessToken);
      session.updateToken(response.data);
      return response.data.accessToken;
    } catch (error) {
      if (
        session.getRefreshToken() === refreshToken &&
        error instanceof HttpRequestError &&
        error.status === 401
      )
        options.onAuthExpired();
      throw error;
    }
  });
  const authenticatedFetch: typeof fetch = async (input, init) => {
    const original = session.getState().user?.token;
    const token = original?.accessToken;
    const send = (value: string) => {
      const headers = new Headers(init?.headers);
      headers.set("Authorization", "Bearer " + value);
      return fetchImpl(input, { ...init, headers });
    };
    if (!token) return fetchImpl(input, init);
    const response = await send(token);
    if (response.status !== 401) return response;
    await response.body?.cancel();
    init?.signal?.throwIfAborted();
    const next =
      session.getAccessToken() === token
        ? await queue.refresh()
        : renewed.get(original);
    if (!next) throw new Error("Session changed");
    if (session.getAccessToken() !== next) throw new Error("Session changed");
    return send(next);
  };
  return {
    refresh,
    authenticatedFetch,
    server: createApiClient({
      ...sharedOptions,
      baseUrl: options.config.baseUrl,
      fetchImpl: authenticatedFetch,
    }),
  };
}
