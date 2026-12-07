/** 【修正 2026-12】TextField：label、說明、錯誤和輸入框接在一起，螢幕閱讀器才念得出來 */
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TextField } from "./ui";

describe("TextField", () => {
  it("label 和輸入框連在一起：點 label 會跳到輸入框，螢幕閱讀器念得出欄位名稱", () => {
    render(<TextField label="Email" />);
    expect(screen.getByLabelText("Email")).toBeInstanceOf(HTMLInputElement);
  });

  it("有提示時，提示是輸入框的說明（aria-describedby）：游標進到欄位就會念出來", () => {
    render(<TextField label="密碼" hint="至少 8 個字元" />);
    const input = screen.getByLabelText("密碼");
    expect(input).toHaveAccessibleDescription("至少 8 個字元");
    expect(input).not.toHaveAttribute("aria-invalid");
  });

  it("有錯誤時：標成 invalid，錯誤訊息取代提示成為說明", () => {
    render(<TextField label="密碼" hint="至少 8 個字元" error="密碼至少 8 個字元" />);
    const input = screen.getByLabelText("密碼");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("密碼至少 8 個字元");
  });

  it("錯誤出現時會被念出來（role=alert）；平常的提示不會", () => {
    // React Hook Form 送出時先把游標移到錯的欄位，下一輪畫面才把錯誤畫上去：游標到的那一刻欄位上還沒有錯誤，
    // 只靠 aria-describedby 的話，螢幕閱讀器念完欄位名稱就沒了。錯誤自己 role="alert"，出現時就會念
    const { rerender } = render(<TextField label="密碼" hint="至少 8 個字元" />);
    expect(screen.queryByRole("alert")).toBeNull();

    rerender(<TextField label="密碼" hint="至少 8 個字元" error="密碼至少 8 個字元" />);
    expect(screen.getByRole("alert")).toHaveTextContent("密碼至少 8 個字元");
    expect(screen.getByLabelText("密碼")).toHaveAccessibleDescription("密碼至少 8 個字元");
  });

  it("同一頁兩個欄位的 id 不會撞在一起", () => {
    render(
      <>
        <TextField label="目前密碼" hint="甲" />
        <TextField label="新密碼" hint="乙" />
      </>,
    );
    expect(screen.getByLabelText("目前密碼")).toHaveAccessibleDescription("甲");
    expect(screen.getByLabelText("新密碼")).toHaveAccessibleDescription("乙");
  });
});
