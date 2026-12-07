/** 【修正 2026-12】改密碼表單的無障礙：兩個密碼欄位各有 label，新密碼的規則是它的說明 */
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { PASSWORD_HINT } from "../schemas/auth";
import { ChangePasswordForm } from "./ChangePasswordForm";

describe("ChangePasswordForm", () => {
  it("兩個密碼欄位各有 label；新密碼的說明是密碼規則", () => {
    render(<ChangePasswordForm />);
    expect(screen.getByLabelText("目前密碼")).toBeRequired();
    expect(screen.getByLabelText("新密碼")).toHaveAccessibleDescription(PASSWORD_HINT);
  });

  it("沒填就送出：兩個欄位都標出來，游標移到目前密碼", async () => {
    const user = userEvent.setup();
    render(<ChangePasswordForm />);

    await user.click(screen.getByRole("button", { name: "修改密碼" }));

    const current = screen.getByLabelText("目前密碼");
    expect(current).toHaveAttribute("aria-invalid", "true");
    expect(current).toHaveAccessibleDescription("請輸入目前密碼");
    expect(current).toHaveFocus();
    expect(screen.getByLabelText("新密碼")).toHaveAttribute("aria-invalid", "true");
  });
});
