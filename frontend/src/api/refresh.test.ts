/**
 * 【修正 2026-12】refresh 的兩個 bug，各一組測試
 *
 * 1. 多分頁：同一個瀏覽器的分頁共用同一個 refresh cookie。兩個分頁同時拿同一張票去換，
 *    後端會把晚到的當成「舊票被重用」、整次登入作廢（test_auth.py 的同時 refresh 測試），
 *    兩個分頁一起被登出。client.ts 的 single-flight 只管得到同一個分頁，所以要用 navigator.locks 跨分頁排隊。
 * 2. 暫時性的錯誤：refresh 遇到網路斷線或 5xx（例如 Render 冷啟動），票其實還是好的，不該當成登入過期。
 * 3. 【B1】不會無限等下去：refresh 請求卡住、或別的分頁拿著鎖不放，原本會一直等。
 */
import { http, HttpResponse, delay } from "msw";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { initializeAuth } from "../auth/authService";
import { selectStatus, useAuthStore } from "../auth/authStore";
import { server } from "../test/server";
import { getMe } from "./auth";

type LockCallback = () => Promise<unknown>;

/**
 * 假的 navigator.locks：同一個名字的鎖一次只給一個人，其他人排隊（真的瀏覽器是跨分頁共用的）
 * jsdom 沒有 navigator.locks，所以測試自己裝一個
 * 【B1】和真的一樣支援 request(name, { signal }, callback)：還在排隊時 signal 中止，就丟出 signal.reason、
 * 不再排隊（輪到它時直接讓給下一個）。已經拿到鎖之後中止不影響（規格如此）
 */
function installFakeLocks() {
  let tail: Promise<void> = Promise.resolve();
  const requested: string[] = [];
  const locks = {
    request: (
      name: string,
      ...args: [LockCallback] | [{ signal?: AbortSignal }, LockCallback]
    ): Promise<unknown> => {
      const [options, callback] = args.length === 1 ? [{}, args[0]] : args;
      const { signal } = options;
      requested.push(name);
      const previous = tail;
      let release!: () => void;
      tail = new Promise((resolve) => (release = resolve));
      return new Promise((resolve, reject) => {
        const giveUp = () => reject(signal?.reason);
        signal?.addEventListener("abort", giveUp, { once: true });
        void previous.then(async () => {
          signal?.removeEventListener("abort", giveUp);
          if (signal?.aborted) return release();
          try {
            resolve(await callback());
          } catch (error) {
            reject(error);
          } finally {
            release();
          }
        });
      });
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

describe("refresh 不會無限等下去（B1）", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    // AbortSignal.timeout 用的是 Node 內部的計時器，vi.useFakeTimers 管不到；換成用（假的）setTimeout 的同一件事
    vi.spyOn(AbortSignal, "timeout").mockImplementation((ms) => {
      const controller = new AbortController();
      setTimeout(() => controller.abort(new DOMException("timed out", "TimeoutError")), ms);
      return controller.signal;
    });
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    Reflect.deleteProperty(navigator, "locks");
  });

  /** 記下 promise 現在的狀態（假時鐘往前撥之後再看） */
  function track(promise: Promise<unknown>) {
    const state = { settled: "pending" as "pending" | "resolved" | "rejected" };
    promise.then(
      () => (state.settled = "resolved"),
      () => (state.settled = "rejected"),
    );
    return state;
  }

  it("refresh 請求卡住：Vercel 回 502 之前（120 秒）繼續等，之後放棄", async () => {
    server.use(
      http.post("*/api/auth/refresh", async () => {
        await delay("infinite"); // 連線卡住，什麼都沒回來
        return HttpResponse.json({});
      }),
    );
    const tab = await openTab();
    const result = track(tab());

    // 冷啟動 30～60 秒，Vercel 等外部網址最多 120 秒。這段時間內放棄的話，
    // 伺服器可能已經換了票、瀏覽器卻沒收到新 cookie，下次拿舊票會被當成重複使用，整次登入作廢
    await vi.advanceTimersByTimeAsync(121_000);
    expect(result.settled).toBe("pending");

    await vi.advanceTimersByTimeAsync(60_000);
    expect(result.settled).toBe("rejected");
  });

  it("別的分頁拿著鎖不放（例如分頁卡住）：等一段時間就放棄，沒送出 refresh", async () => {
    let refreshCalls = 0;
    server.use(
      http.post("*/api/auth/refresh", () => {
        refreshCalls += 1;
        return HttpResponse.json({ access_token: "new", token_type: "bearer" });
      }),
    );
    installFakeLocks();
    void navigator.locks.request("auth-refresh", () => new Promise(() => {})); // 卡住的分頁
    const tab = await openTab();
    const result = track(tab());

    // 拿著鎖的分頁可能正在合法地等一個很慢的 refresh（上一個測試的 120 秒），要等得比它久
    await vi.advanceTimersByTimeAsync(121_000);
    expect(result.settled).toBe("pending");

    await vi.advanceTimersByTimeAsync(180_000);
    expect(result.settled).toBe("rejected");
    expect(refreshCalls).toBe(0);
  });

  it("App 啟動時的 refresh 卡住：最後顯示連不上，不是一直載入中", async () => {
    server.use(
      http.post("*/api/auth/refresh", async () => {
        await delay("infinite");
        return HttpResponse.json({});
      }),
    );
    void initializeAuth();

    await vi.advanceTimersByTimeAsync(300_000);

    expect(selectStatus(useAuthStore.getState())).toBe("unreachable");
  });
});
