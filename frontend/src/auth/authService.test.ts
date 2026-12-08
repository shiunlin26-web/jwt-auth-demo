/**
 * 【修正 2026-12】測 App 啟動時的登入檢查（initializeAuth）：用 cookie 裡的 refresh token 換 access token
 *
 * 換得到 → 已登入；後端回 401（沒有票、過期、被撤銷）→ 未登入，顯示登入頁。
 */
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { server } from "../test/server";
import { initializeAuth } from "./authService";
import { selectStatus, useAuthStore } from "./authStore";

const status = () => selectStatus(useAuthStore.getState());

describe("initializeAuth", () => {
  it("換得到票 → 已登入，token 進 store", async () => {
    expect(status()).toBe("loading");

    await initializeAuth();

    expect(status()).toBe("authenticated");
    expect(useAuthStore.getState().accessToken).toBe("refreshed-token"); // test/server.ts 的預設回應
  });

  it("後端回 401 → 未登入", async () => {
    server.use(
      http.post("*/api/auth/refresh", () =>
        HttpResponse.json({ detail: "Refresh token missing" }, { status: 401 }),
      ),
    );

    await initializeAuth();

    expect(status()).toBe("unauthenticated");
    expect(useAuthStore.getState().accessToken).toBeNull();
  });
});
