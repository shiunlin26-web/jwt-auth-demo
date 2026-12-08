/**
 * 【修正 2026-12】測 App 啟動時的登入檢查（initializeAuth）：用 cookie 裡的 refresh token 換 access token
 *
 * 換得到 → 已登入；後端回 401（沒有票、過期、被撤銷）→ 未登入，顯示登入頁。
 * 【修正 2026-12】連不上（網路斷線、5xx，例如 Render 冷啟動）→ 不知道有沒有登入，顯示「連不上伺服器」和重試。
 * 原本一律當成未登入：cookie 明明還有效，畫面卻叫人重新登入。
 */
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { server } from "../test/server";
import { initializeAuth, logout } from "./authService";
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

  it("5xx（例如 Render 冷啟動）→ 連不上，不是未登入", async () => {
    server.use(
      http.post("*/api/auth/refresh", () =>
        HttpResponse.json({ detail: "Service Unavailable" }, { status: 503 }),
      ),
    );

    await initializeAuth();

    expect(status()).toBe("unreachable");
  });

  it("網路斷線 → 連不上，不是未登入", async () => {
    server.use(http.post("*/api/auth/refresh", () => HttpResponse.error()));

    await initializeAuth();

    expect(status()).toBe("unreachable");
  });

  it("連不上之後重試，這次換得到 → 已登入", async () => {
    server.use(http.post("*/api/auth/refresh", () => HttpResponse.error(), { once: true }));
    await initializeAuth();
    expect(status()).toBe("unreachable");

    const retry = initializeAuth();
    expect(status()).toBe("loading"); // 重試中：回到載入中，不是停在連不上
    await retry;

    expect(status()).toBe("authenticated");
  });
});

/**
 * 【修正 2026-12】登出：後端沒回應（逾時、斷線、5xx）時，原本 clearSession 不會執行，
 * 畫面還是登入狀態，使用者以為登出了其實沒有。現在不管後端成不成功，都清掉這台的登入狀態。
 * 後端沒收到的話 refresh cookie 還在（httpOnly，前端碰不到），重新整理可能又登入，所以訊息要老實說
 */
describe("logout", () => {
  it("後端成功 → 未登入，顯示已登出", async () => {
    useAuthStore.getState().setInitialized(); // App 已經啟動完成、登入中
    useAuthStore.getState().setAccessToken("t");

    await logout();

    expect(status()).toBe("unauthenticated");
    expect(useAuthStore.getState().notice).toBe("已登出");
  });

  it("後端沒回應 → 一樣清掉這台的登入狀態、不丟錯誤，訊息說明伺服器沒確認", async () => {
    server.use(http.post("*/api/auth/logout", () => HttpResponse.error()));
    useAuthStore.getState().setInitialized(); // App 已經啟動完成、登入中
    useAuthStore.getState().setAccessToken("t");

    await expect(logout()).resolves.toBeUndefined();

    expect(status()).toBe("unauthenticated");
    expect(useAuthStore.getState().notice).toMatch(/伺服器沒有確認登出/);
  });

  it("後端回 500（有回應但沒成功）→ 一樣清掉，訊息不能說「沒有回應」", async () => {
    server.use(http.post("*/api/auth/logout", () => new HttpResponse(null, { status: 500 })));
    useAuthStore.getState().setInitialized();
    useAuthStore.getState().setAccessToken("t");

    await logout();

    expect(status()).toBe("unauthenticated");
    expect(useAuthStore.getState().notice).toMatch(/伺服器沒有確認登出/);
  });
});
