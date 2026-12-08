/** 【關卡 16】測登入表單：驗證擋住送出、後端的錯誤訊息會顯示、成功後 token 進 store */
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { useAuthStore } from "../auth/authStore";
import { server } from "../test/server";
import { LoginForm } from "./LoginForm";

describe("LoginForm", () => {
  // 【修正 2026-12】原本是「欄位沒填完之前按鈕是 disabled」。灰掉的按鈕鍵盤跳不到、螢幕閱讀器只念「無法使用」，
  // 使用者不知道哪裡沒填。改成按鈕一直可以按，按了才告訴你哪裡不對，游標直接移過去
  it("沒填就按登入：不送出，標出沒填的欄位，游標移到第一個", async () => {
    const user = userEvent.setup();
    render(<LoginForm />);

    await user.click(screen.getByRole("button", { name: "登入" }));

    const email = screen.getByLabelText("Email");
    expect(email).toHaveAttribute("aria-invalid", "true");
    expect(email).toHaveAccessibleDescription("請輸入 Email");
    expect(email).toHaveFocus();
    expect(screen.getByLabelText("密碼")).toHaveAccessibleDescription("請輸入密碼");
    expect(useAuthStore.getState().accessToken).toBeNull(); // 沒有送出
  });

  it("每個欄位都有看得到的 label，而且標成必填", () => {
    render(<LoginForm />);
    expect(screen.getByLabelText("Email")).toBeRequired();
    expect(screen.getByLabelText("密碼")).toBeRequired();
  });

  it("密碼錯誤：顯示後端的訊息，按鈕恢復可按（可以直接重試）", async () => {
    server.use(
      http.post("*/api/auth/login", () =>
        HttpResponse.json({ detail: "Incorrect email or password" }, { status: 401 }),
      ),
    );
    const user = userEvent.setup();
    render(<LoginForm defaultEmail="a@b.com" />);

    await user.type(screen.getByLabelText("密碼"), "wrong");
    await user.click(screen.getByRole("button", { name: "登入" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "登入失敗：Incorrect email or password",
    );
    expect(screen.getByRole("button", { name: "登入" })).toBeEnabled(); // 關卡 15 修的 bug
    expect(useAuthStore.getState().accessToken).toBeNull();
  });

  it("登入成功：token 進 store、提示登入成功", async () => {
    const user = userEvent.setup();
    render(<LoginForm defaultEmail="a@b.com" />);

    await user.type(screen.getByLabelText("密碼"), "correct-password");
    await user.click(screen.getByRole("button", { name: "登入" }));

    await expect.poll(() => useAuthStore.getState().accessToken).toBe("login-token");
    expect(useAuthStore.getState().notice).toBe("登入成功");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
