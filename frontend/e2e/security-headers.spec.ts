/**
 * 【修正 2026-12】安全標頭：正式 build 在 vercel.json 的 CSP 底下，登入主路徑走得通、沒有東西被擋
 *
 * 這個檔案只在 production-build 這個 project 跑（playwright.config.ts）：npm run build 的產物 + vite preview，
 * vite preview 加上的標頭讀自 vercel.json（vite.config.ts），跟 Vercel 上的一樣。
 *
 * 為什麼要真的走一遍：CSP 寫得太嚴，被擋的東西不會讓 build 或單元測試失敗，只會在使用者的瀏覽器裡
 * 默默不執行（畫面空白、按鈕沒反應），或像 zod 那樣被接住、功能照常但每次都記一筆違規（zodConfig.ts）。
 * 瀏覽器每擋一次就發一個 securitypolicyviolation 事件，這裡全部收起來，最後要是空的。
 *
 * 不用 Console 的訊息判斷：Chrome 會把一筆違規拆成好幾段印，比對文字很容易漏（一開始這樣寫，zod 那筆就沒抓到）。
 */
import { expect, test } from "@playwright/test";
import { PASSWORD, uniqueEmail } from "./helpers.ts";

test("正式 build 套上安全標頭，註冊 → 登入 → 重新整理 → 登出都沒有違反 CSP", async ({
  page,
}, testInfo) => {
  // 瀏覽器裡一發生違規就呼叫 reportCspViolation，把內容送回這邊的 violations。
  // exposeFunction 和 addInitScript 對之後每一次載入頁面都有效（重新整理也是），不會漏掉
  const violations: string[] = [];
  await page.exposeFunction("reportCspViolation", (violation: string) => {
    violations.push(violation);
  });
  // 用字串寫：e2e 的型別環境沒有 DOM（window、document），這段只在瀏覽器裡跑
  await page.addInitScript({
    content: `document.addEventListener("securitypolicyviolation", (e) =>
      window.reportCspViolation(e.effectiveDirective + " 擋了 " + e.blockedURI + "（" + e.sourceFile + ":" + e.lineNumber + "）"));`,
  });

  const email = uniqueEmail(testInfo.workerIndex);
  const response = await page.goto("/register");
  const headers = response?.headers() ?? {};
  expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(headers["x-content-type-options"]).toBe("nosniff");

  await page.getByLabel("Email").fill(email);
  await page.getByLabel("密碼", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "註冊" }).click();
  await expect(page.getByText("註冊成功，請登入")).toBeVisible();
  await page.getByLabel("密碼", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "登入" }).click();
  await expect(page.getByRole("heading", { name: `嗨，${email}` })).toBeVisible();

  await page.reload();
  await expect(page.getByRole("heading", { name: `嗨，${email}` })).toBeVisible();

  await page.getByRole("button", { name: "登出" }).click();
  await expect(page).toHaveURL(/\/login$/);

  expect(violations).toEqual([]);
});
