import { z } from "zod";

const ProviderEnvSchema = z
  .object({
    VITE_ROUTER_PROVIDER: z
      .enum(["react-router", "tanstack"])
      .default("react-router"),
    VITE_BASE_URL: z
      .union([
        z.string().regex(/^\/(?!\/)[^?#\\]*$/),
        z.url({ protocol: /^https?$/ }),
      ])
      .default("/api/v1")
      .transform((url) => url.replace(/\/+$/, "")),
    VITE_STORE_PROVIDER: z.enum(["zustand", "jotai"]).default("zustand"),
    VITE_SWR_PROVIDER: z.enum(["swr", "tanstack"]).default("swr"),
    VITE_REQUEST_TIMEOUT_MS: z.coerce
      .number()
      .int()
      .positive()
      .max(2147483647)
      .default(50_000),
    VITE_SOCKET_BASE_URL: z
      .url({ protocol: /^https?$/ })
      .or(z.literal(""))
      .default(""),
  })
  .transform((value) => ({
    dataProvider: value.VITE_SWR_PROVIDER,
    requestTimeoutMs: value.VITE_REQUEST_TIMEOUT_MS,
    routerProvider: value.VITE_ROUTER_PROVIDER,
    baseUrl: value.VITE_BASE_URL,
    socketBaseUrl: value.VITE_SOCKET_BASE_URL,
    storeProvider: value.VITE_STORE_PROVIDER,
  }));

export type AppConfig = z.infer<typeof ProviderEnvSchema>;
export type DataProvider = AppConfig["dataProvider"];
export type RouterProvider = AppConfig["routerProvider"];
export type StoreProvider = AppConfig["storeProvider"];

export function parseProviderEnv(input: unknown): AppConfig {
  return ProviderEnvSchema.parse(input);
}
