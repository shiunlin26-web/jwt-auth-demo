/**
 * 【修正 2026-12】E2E 共用的小工具（原本在 auth.spec.ts 裡，security-headers.spec.ts 也要用，抽出來）
 */
import { expect, type Page } from "@playwright/test";

export const PASSWORD = "Passw0rd!x";

/** 每個測試一個新 email，避免互相影響 */
export function uniqueEmail(workerIndex: number): string {
  return `e2e-${Date.now()}-${workerIndex}@example.com`;
}

/** 用 API 直接註冊（省掉每個測試都走一次註冊畫面；註冊畫面本身由第一個測試驗） */
export async function registerViaApi(page: Page, email: string): Promise<void> {
  const response = await page.request.post("/api/auth/register", {
    data: { email, password: PASSWORD },
  });
  expect(response.status(), "註冊 API 應回 201").toBe(201);
}

/** 走登入畫面：填表單、按登入、等首頁出現 */
export async function loginViaUi(page: Page, email: string): Promise<void> {
  await page.goto("/login");
  await page.getByPlaceholder("Email").fill(email);
  await page.getByPlaceholder("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "登入" }).click();
  await expect(page.getByRole("heading", { name: `嗨，${email}` })).toBeVisible();
}
