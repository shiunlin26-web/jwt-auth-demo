/**
 * 【修正 2026-12】註冊、登入、登出的請求不會無限等下去
 *
 * 原本只有 refresh 有逾時（B1）。publicApi 的其他請求沒有：連線卡在半路（網路斷在中間、伺服器收了請求卻沒回），
 * 按鈕就一直停在「登入中...」，使用者不知道該等還是重來。
 * 逾時和 refresh 一樣不能短：Render 冷啟動 30～60 秒、Vercel 等外部網址最多 120 秒（之後回 502）。
 */
import { AxiosError } from "axios";
import { http, HttpResponse, delay } from "msw";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { server } from "../test/server";
import { login, logout, register } from "./auth";
import { getErrorMessage } from "./client";

/** 記下 promise 現在的狀態（假時鐘往前撥之後再看），失敗時留下錯誤 */
function track(promise: Promise<unknown>) {
  const state = {
    settled: "pending" as "pending" | "resolved" | "rejected",
    error: undefined as unknown,
  };
  promise.then(
    () => (state.settled = "resolved"),
    (error: unknown) => {
      state.settled = "rejected";
      state.error = error;
    },
  );
  return state;
}

const hang = async () => {
  await delay("infinite"); // 連線卡住，什麼都沒回來
  return HttpResponse.json({});
};

describe("註冊、登入、登出不會無限等下去", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  const cases = [
    ["註冊", "*/api/auth/register", () => register("a@b.com", "Passw0rd!x")],
    ["登入", "*/api/auth/login", () => login("a@b.com", "Passw0rd!x")],
    ["登出", "*/api/auth/logout", () => logout()],
  ] as const;

  for (const [name, path, call] of cases) {
    it(`${name}卡住：120 秒內繼續等（冷啟動、Vercel 的 502 會先回來），之後放棄並顯示中文訊息`, async () => {
      server.use(http.post(path, hang));
      const result = track(call());

      await vi.advanceTimersByTimeAsync(121_000);
      expect(result.settled).toBe("pending");

      await vi.advanceTimersByTimeAsync(60_000);
      expect(result.settled).toBe("rejected");
      expect(getErrorMessage(result.error)).toBe("伺服器太久沒有回應，請稍後再試一次");
    });
  }
});

it("瀏覽器中斷請求（重新整理、換頁）也是 ECONNABORTED，但不是逾時：不能說伺服器太久沒回應", () => {
  // axios 的 xhr adapter：逾時是「timeout of Nms exceeded」，瀏覽器中斷是「Request aborted」，代碼都是 ECONNABORTED
  const aborted = new AxiosError("Request aborted", AxiosError.ECONNABORTED);
  expect(getErrorMessage(aborted)).not.toBe("伺服器太久沒有回應，請稍後再試一次");
  const timedOut = new AxiosError("timeout of 130000ms exceeded", AxiosError.ECONNABORTED);
  expect(getErrorMessage(timedOut)).toBe("伺服器太久沒有回應，請稍後再試一次");
});
