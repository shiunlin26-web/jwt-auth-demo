/**
 * 【修正 2026-12】頁面出錯時的畫面（router.tsx 的 errorElement）
 *
 * 原本沒有 errorElement：任何頁面在 render 時丟出錯誤，React Router 顯示它內建的錯誤畫面，
 * 英文的 "Unexpected Application Error!" 加上錯誤訊息和整段 stack（正式 build 也一樣），
 * 導覽列不見了，也沒有回去的路，使用者只能自己改網址。
 */
import { QueryClientProvider } from "@tanstack/react-query";
import { act, render, screen } from "@testing-library/react";
import { RouterProvider } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { queryClient } from "../api/queryClient";
import { useAuthStore } from "../auth/authStore";
import { router } from "./router";

// 讓設定頁一打開就丟錯（模擬某個元件的 bug）
vi.mock("../pages/SettingsPage", () => ({
  SettingsPage: () => {
    throw new Error("設定頁壞掉了");
  },
}));

describe("頁面出錯", () => {
  beforeEach(() => {
    // React 和 React Router 會把接到的錯誤印到 console.error，這裡是故意的，不要洗版
    vi.spyOn(console, "error").mockImplementation(() => {});
    useAuthStore.setState({ initialized: true, accessToken: "token" });
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it("顯示中文的錯誤頁，導覽列還在，可以回首頁；不顯示 stack", async () => {
    await act(() => router.navigate("/settings"));
    render(
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>,
    );

    expect(await screen.findByRole("heading", { name: "這一頁出了問題" })).toBeInTheDocument();
    expect(screen.queryByText("Unexpected Application Error!")).not.toBeInTheDocument();
    expect(screen.queryByText(/at SettingsPage/)).not.toBeInTheDocument(); // stack
    expect(screen.getByRole("link", { name: "回首頁" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("button", { name: "重新整理" })).toBeInTheDocument();
    // 只有頁面那一塊換成錯誤頁，外框（標題、導覽列）還在
    expect(screen.getByRole("heading", { name: "JWT Auth Demo" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "帳號設定" })).toBeInTheDocument();
  });

  it("正式環境不顯示錯誤訊息（開發時才顯示，方便除錯）", async () => {
    vi.stubEnv("DEV", false);
    await act(() => router.navigate("/settings"));
    render(
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>,
    );

    expect(await screen.findByRole("heading", { name: "這一頁出了問題" })).toBeInTheDocument();
    expect(screen.queryByText("設定頁壞掉了")).not.toBeInTheDocument();
  });
});
