import { createApiClients } from "../src/shared/api";
import { parseProviderEnv } from "../src/shared/config";
import { beforeEach, describe, expect, test } from "vitest";
import type { StoreProvider } from "../src/shared/config";
import type { WebUser } from "../src/shared/api";
import { createAuthSession } from "../src/features/auth/auth-session";

const providers: readonly StoreProvider[] = ["zustand", "jotai"];

const user: WebUser = {
  createdAt: "2026-01-01T00:00:00.000Z",
  dayNumber: 1,
  id: "user-1",
  isTimingTask: false,
  name: "Ada",
  phone: "10086",
  timingTaskTime: "09:00",
  token: {
    accessToken: "access-token",
    refreshToken: "refresh-token",
  },
  updatedAt: "2026-01-01T00:00:00.000Z",
  wordNumber: 0,
};

describe("createAuthSession", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  test.each(providers)("keeps behavior stable for %s", (provider) => {
    const session = createAuthSession(provider);
    let notificationCount = 0;
    const unsubscribe = session.subscribe(() => {
      notificationCount += 1;
    });

    session.setUser(user);
    session.updateToken({
      accessToken: "new-access-token",
      refreshToken: "new-refresh-token",
    });

    expect(session.getAccessToken()).toBe("new-access-token");
    expect(session.getRefreshToken()).toBe("new-refresh-token");

    session.logout();

    expect(session.getState().user).toBeNull();
    expect(notificationCount).toBe(3);

    unsubscribe();
  });
});
test.each(providers)(
  "recovers from corrupt storage and rejects stale profiles for %s",
  (provider) => {
    localStorage.setItem("ai-en.auth-session", "{");
    const session = createAuthSession(provider);
    expect(session.getState().user).toBeNull();
    session.setUser(user);
    session.updateUser({ ...user, id: "other" });
    expect(session.getState().user?.id).toBe(user.id);
  },
);

test.each(providers)(
  "reuses a refreshed token for a delayed 401 on %s",
  async (provider) => {
    const session = createAuthSession(provider);
    session.setUser(user);
    let refreshes = 0;
    let finish: (res: Response) => void = () => undefined;
    const delayed = new Promise<Response>((resolve) => {
      finish = resolve;
    });
    const { authenticatedFetch } = createApiClients({
      config: parseProviderEnv({}),
      session,
      onAuthExpired: session.logout,
      fetchImpl: async (input, init) => {
        if (String(input).endsWith("refresh-token")) {
          refreshes++;
          return Response.json({
            ok: true,
            code: 200,
            message: "ok",
            timestamp: 1,
            data: { accessToken: "next", refreshToken: "refresh" },
          });
        }
        if (new Headers(init?.headers).get("authorization") === "Bearer next")
          return new Response("ok");
        if (input === "/late") return delayed;
        return new Response(null, { status: 401 });
      },
    });
    const late = authenticatedFetch("/late");
    expect((await authenticatedFetch("/first")).status).toBe(200);
    finish(new Response(null, { status: 401 }));
    expect((await late).status).toBe(200);
    expect(refreshes).toBe(1);
    session.logout();
  },
);
