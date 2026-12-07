/**
 * 【修正 2026-12】refresh 的兩個 bug，各一組測試
 *
 * 1. 多分頁：同一個瀏覽器的分頁共用同一個 refresh cookie。兩個分頁同時拿同一張票去換，
 *    後端會把晚到的當成「舊票被重用」、整次登入作廢（test_auth.py 的同時 refresh 測試），
 *    兩個分頁一起被登出。client.ts 的 single-flight 只管得到同一個分頁，所以要用 navigator.locks 跨分頁排隊。
 * 2. 暫時性的錯誤：refresh 遇到網路斷線或 5xx（例如 Render 冷啟動），票其實還是好的，不該當成登入過期。
 */
import { http, HttpResponse, delay } from "msw";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useAuthStore } from "../auth/authStore";
import { server } from "../test/server";
import { getMe } from "./auth";

/**
 * 假的 navigator.locks：同一個名字的鎖一次只給一個人，其他人排隊（真的瀏覽器是跨分頁共用的）
 * jsdom 沒有 navigator.locks，所以測試自己裝一個
 */
function installFakeLocks() {
  let tail: Promise<unknown> = Promise.resolve();
  const requested: string[] = [];
  const locks = {
    request: (name: string, callback: () => Promise<unknown>) => {
      requested.push(name);
      const run = tail.then(callback);
      tail = run.catch(() => undefined);
      return run;
    },
  };
  Object.defineProperty(navigator, "locks", { value: locks, configurable: true });
  return requested;
}

/**
 * 假後端的 refresh，行為跟 routes/auth.py 一樣：每次換票發新的、舊的作廢；舊票再來就整次登入作廢
 * jar 模擬瀏覽器的 cookie 存放處：同一個瀏覽器的分頁共用一個，送出請求的那一刻讀、回應回來時寫
 */
function rotatingRefresh() {
  const jar = { cookie: "t0" };
  let valid: string | null = "t0";
  let n = 0;
  server.use(
    http.post("*/api/auth/refresh", async () => {
      const sent = jar.cookie; // 瀏覽器在送出時帶上當下的 cookie
      await delay(20); // 網路與資料庫的時間：讓兩個同時送出的請求都在路上
      if (sent !== valid) {
        valid = null; // 重複使用偵測：整次登入作廢
        return HttpResponse.json({ detail: "Refresh token reused" }, { status: 401 });
      }
      n += 1;
      valid = `t${n}`;
      jar.cookie = valid; // Set-Cookie：同一個瀏覽器的所有分頁都看得到新的票
      return HttpResponse.json({ access_token: `access-${n}`, token_type: "bearer" });
    }),
  );
}

/** 開一個「分頁」：重新載入一份 client.ts（各自有自己的 single-flight 變數），跟真的分頁一樣互相不知道對方 */
async function openTab() {
  vi.resetModules();
  const client = await import("./client");
  return client.refreshAccessToken;
}

describe("多分頁同時 refresh", () => {
  beforeEach(() => {
    installFakeLocks();
    rotatingRefresh();
  });
  afterEach(() => {
    Reflect.deleteProperty(navigator, "locks");
  });

  it("兩個分頁同時換票，兩邊都換得到（排隊，不會被當成重複使用）", async () => {
    const tab1 = await openTab();
    const tab2 = await openTab();

    const [a, b] = await Promise.all([tab1(), tab2()]);

    // 沒有跨分頁的鎖：第二個分頁拿著舊票 t0 去換，被當成重複使用 → null，而且整次登入作廢
    expect(a).not.toBeNull();
    expect(b).not.toBeNull();
    expect(a).not.toBe(b);
  });

  it("用的是名為 auth-refresh 的鎖", async () => {
    const requested = installFakeLocks();
    const tab = await openTab();

    await tab();

    expect(requested).toEqual(["auth-refresh"]);
  });
});

describe("refresh 遇到暫時性的錯誤", () => {
  beforeEach(() => {
    useAuthStore.setState({ accessToken: "expired", initialized: true });
    server.use(
      http.get("*/api/me", () => HttpResponse.json({ detail: "expired" }, { status: 401 })),
    );
  });

  it("5xx（例如 Render 冷啟動）→ 保留登入狀態，請求照樣失敗", async () => {
    server.use(
      http.post("*/api/auth/refresh", () =>
        HttpResponse.json({ detail: "Service Unavailable" }, { status: 503 }),
      ),
    );

    await expect(getMe()).rejects.toThrow();
    expect(useAuthStore.getState().accessToken).toBe("expired");
    expect(useAuthStore.getState().notice).not.toBe("登入已過期，請重新登入");
  });

  it("網路斷線 → 保留登入狀態", async () => {
    server.use(http.post("*/api/auth/refresh", () => HttpResponse.error()));

    await expect(getMe()).rejects.toThrow();
    expect(useAuthStore.getState().accessToken).toBe("expired");
  });

  it("對照組：refresh 回 401 才是真的登入過期", async () => {
    server.use(
      http.post("*/api/auth/refresh", () =>
        HttpResponse.json({ detail: "Refresh token expired" }, { status: 401 }),
      ),
    );

    await expect(getMe()).rejects.toThrow();
    expect(useAuthStore.getState().accessToken).toBeNull();
    expect(useAuthStore.getState().notice).toBe("登入已過期，請重新登入");
  });
});
