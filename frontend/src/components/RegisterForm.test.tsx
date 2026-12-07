/** 【修正 2026-12】註冊表單的無障礙：說明、錯誤和欄位接在一起；離開欄位才檢查，打字途中不吵 */
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { PASSWORD_HINT } from "../schemas/auth";
import { RegisterForm } from "./RegisterForm";

describe("RegisterForm", () => {
  it("密碼欄位的說明是密碼規則：游標進去就會念出來，不用另外找", () => {
    render(<RegisterForm onSuccess={() => {}} />);
    expect(screen.getByLabelText("密碼")).toHaveAccessibleDescription(PASSWORD_HINT);
  });

  it("Email 格式不對：打字途中不顯示錯誤，離開欄位才標出來", async () => {
    const user = userEvent.setup();
    render(<RegisterForm onSuccess={() => {}} />);
    const email = screen.getByLabelText("Email");

    await user.type(email, "abc");
    expect(email).not.toHaveAttribute("aria-invalid");

    await user.tab();
    expect(email).toHaveAttribute("aria-invalid", "true");
    expect(email).toHaveAccessibleDescription("Email 格式不正確");
  });

  it("密碼不符合規則：錯誤訊息取代規則提示，標成 invalid", async () => {
    const user = userEvent.setup();
    render(<RegisterForm onSuccess={() => {}} />);
    const password = screen.getByLabelText("密碼");

    await user.type(password, "short");
    await user.tab();

    expect(password).toHaveAttribute("aria-invalid", "true");
    expect(password).toHaveAccessibleDescription("密碼至少 8 個字元");
  });
});
