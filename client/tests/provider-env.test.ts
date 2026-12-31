import { describe, expect, test } from "vitest";
import { parseProviderEnv } from "../src/shared/config/provider-env";

describe("parseProviderEnv", () => {
  test("uses documented defaults when provider values are missing", () => {
    expect(parseProviderEnv({})).toEqual({
      dataProvider: "swr",
      requestTimeoutMs: 50_000,
      routerProvider: "react-router",
      baseUrl: "/api/v1",
      socketBaseUrl: "",
      storeProvider: "zustand",
    });
  });

  test("accepts every supported provider branch", () => {
    expect(
      parseProviderEnv({
        VITE_REQUEST_TIMEOUT_MS: "1000",
        VITE_ROUTER_PROVIDER: "tanstack",
        VITE_BASE_URL: "/custom-server",
        VITE_SOCKET_BASE_URL: "http://socket.example",
        VITE_STORE_PROVIDER: "jotai",
        VITE_SWR_PROVIDER: "tanstack",
      }),
    ).toEqual({
      dataProvider: "tanstack",
      requestTimeoutMs: 1000,
      routerProvider: "tanstack",
      baseUrl: "/custom-server",
      socketBaseUrl: "http://socket.example",
      storeProvider: "jotai",
    });
  });

  test("fails fast for invalid provider values", () => {
    expect(() =>
      parseProviderEnv({
        VITE_ROUTER_PROVIDER: "legacy-router",
        VITE_STORE_PROVIDER: "legacy-store",
        VITE_SWR_PROVIDER: "legacy-query",
      }),
    ).toThrow();
  });
});
test("normalizes local API prefixes and accepts local sockets", () => {
  expect(
    parseProviderEnv({
      VITE_BASE_URL: "/api/v1/",
      VITE_SOCKET_BASE_URL: "http://127.0.0.1:3000",
    }).baseUrl,
  ).toBe("/api/v1");
  expect(() => parseProviderEnv({ VITE_BASE_URL: "//other.host" })).toThrow();
});
