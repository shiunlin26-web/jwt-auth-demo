/**
 * 【修正 2026-12】測「只給未登入的人看」的守門員（登入頁、註冊頁）
 *
 * 登入成功後跳轉也是靠它（GuestOnly.tsx 開頭的說明）：LoginForm 只把 token 放進 store，
 * 這裡看到 status 變成 authenticated 就把人導走。所以它壞了，症狀是「登入成功卻停在登入頁」。
 */
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { MemoryRouter, Route, Routes } from "react-router";
import { describe, expect, it } from "vitest";
import { server } from "../test/server";
import { initializeAuth } from "./authService";
import { useAuthStore } from "./authStore";
import { GuestOnly } from "./GuestOnly";
import { RequireAuth } from "./RequireAuth";

/** 和 router.tsx 一樣的結構：/login 只給未登入的人，/、/settings 要登入 */
function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route element={<GuestOnly />}>
          <Route path="/login" element={<p>登入頁面</p>} />
        </Route>
        <Route element={<RequireAuth />}>
          <Route path="/" element={<p>首頁</p>} />
          <Route path="/settings" element={<p>設定頁面</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

describe("GuestOnly", () => {
  it("還在確認登入狀態時顯示載入中，不先顯示登入頁", () => {
    useAuthStore.setState({ initialized: false });
    renderAt("/login");
    expect(screen.getByText("載入中...")).toBeInTheDocument();
    expect(screen.queryByText("登入頁面")).not.toBeInTheDocument();
  });

  it("未登入 → 顯示登入頁", () => {
    useAuthStore.setState({ initialized: true, accessToken: null });
    renderAt("/login");
    expect(screen.getByText("登入頁面")).toBeInTheDocument();
  });

  it("已登入的人打開 /login → 導回首頁", () => {
    useAuthStore.setState({ initialized: true, accessToken: "token" });
    renderAt("/login");
    expect(screen.getByText("首頁")).toBeInTheDocument();
    expect(screen.queryByText("登入頁面")).not.toBeInTheDocument();
  });

  it("沒登入時想去 /settings → 先到登入頁；登入後回到 /settings，不是首頁", () => {
    useAuthStore.setState({ initialized: true, accessToken: null });
    renderAt("/settings");
    expect(screen.getByText("登入頁面")).toBeInTheDocument(); // RequireAuth 導過來，記住了 from

    act(() => useAuthStore.setState({ accessToken: "token" })); // 等於 LoginForm 登入成功

    expect(screen.getByText("設定頁面")).toBeInTheDocument();
  });

  // 【修正 2026-12】連不上時不知道有沒有登入：不顯示登入表單（登入過的人會以為被登出了）
  it("連不上伺服器 → 顯示錯誤和重試，不顯示登入頁；重試後是未登入就顯示登入頁", async () => {
    server.use(
      http.post("*/api/auth/refresh", () =>
        HttpResponse.json({ detail: "Service Unavailable" }, { status: 503 }),
      ),
    );
    await initializeAuth();
    const user = userEvent.setup();
    renderAt("/login");

    expect(screen.getByRole("alert")).toHaveTextContent("連不上伺服器");
    expect(screen.queryByText("登入頁面")).not.toBeInTheDocument();

    server.use(
      http.post("*/api/auth/refresh", () =>
        HttpResponse.json({ detail: "Refresh token missing" }, { status: 401 }),
      ),
    );
    await user.click(screen.getByRole("button", { name: "重試" }));

    expect(await screen.findByText("登入頁面")).toBeInTheDocument();
  });
});
