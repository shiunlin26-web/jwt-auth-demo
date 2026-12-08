/**
 * 【修正 2026-12】測「token 沒了就清掉 query 快取」（queryClient.ts 最下面的訂閱）
 *
 * 快取的 key 是 ["me"]，不含使用者 id。沒清的話，A 登出、B 在同一個分頁登入，
 * B 的畫面會先拿到 A 的資料（staleTime 30 秒內甚至不會重抓）。
 * 清 token 的路有三條，每條各測一次：登出、登出所有裝置、攔截器 refresh 回 401。
 */
import { http, HttpResponse } from "msw";
import { beforeEach, describe, expect, it } from "vitest";
import { logout, logoutAll } from "../auth/authService";
import { useAuthStore } from "../auth/authStore";
import { meQueryKey } from "../auth/useMe";
import { fakeUser, server } from "../test/server";
import { getMe } from "./auth";
import { queryClient } from "./queryClient";

const cachedMe = () => queryClient.getQueryData(meQueryKey);

describe("token 沒了就清掉 query 快取", () => {
  beforeEach(() => {
    useAuthStore.setState({ initialized: true, accessToken: "token-of-a" });
    queryClient.setQueryData(meQueryKey, fakeUser); // A 的資料已經在快取裡
  });

  it("登出", async () => {
    await logout();
    expect(cachedMe()).toBeUndefined();
  });

  it("登出所有裝置", async () => {
    server.use(http.post("*/api/auth/logout-all", () => new HttpResponse(null, { status: 204 })));
    await logoutAll();
    expect(cachedMe()).toBeUndefined();
  });

  it("登入過期（攔截器 refresh 回 401）", async () => {
    server.use(
      http.get("*/api/me", () => HttpResponse.json({ detail: "expired" }, { status: 401 })),
      http.post("*/api/auth/refresh", () =>
        HttpResponse.json({ detail: "Refresh token expired" }, { status: 401 }),
      ),
    );
    await expect(getMe()).rejects.toThrow();
    expect(cachedMe()).toBeUndefined();
  });

  it("對照組：換到新的 token（還是同一個人）不清快取", () => {
    useAuthStore.getState().setAccessToken("token-of-a-refreshed");
    expect(cachedMe()).toEqual(fakeUser);
  });
});
