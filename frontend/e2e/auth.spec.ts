/**
 * 【關卡 21】登入主路徑的 E2E：註冊 → 登入 → 重新整理還在 → 登出
 *
 * 這三條就是 docs/RUNBOOK.md 第 0 節「部署後檢查」和 CHAIN.md 環 2 驗收標準的自動化版。
 * 每個測試註冊一個新帳號（email 帶時間戳），所以測試之間不共用資料、可以平行跑、重跑不會撞「email 已存在」。
 *
 * 怎麼找元素：優先用使用者看得到的東西（placeholder、按鈕文字、標題），不用 CSS class 或 id，
 * 改樣式不會讓測試壞掉，改文案才會（那本來就該重新確認）。
 */
import { expect, test, type Page } from "@playwright/test";

const PASSWORD = "Passw0rd!x";

/** 每個測試一個新 email，避免互相影響 */
function uniqueEmail(workerIndex: number): string {
  return `e2e-${Date.now()}-${workerIndex}@example.com`;
}

/** 用 API 直接註冊（省掉每個測試都走一次註冊畫面；註冊畫面本身由第一個測試驗） */
async function registerViaApi(page: Page, email: string): Promise<void> {
  const response = await page.request.post("/api/auth/register", {
    data: { email, password: PASSWORD },
  });
  expect(response.status(), "註冊 API 應回 201").toBe(201);
}

/** 走登入畫面：填表單、按登入、等首頁出現 */
async function loginViaUi(page: Page, email: string): Promise<void> {
  await page.goto("/login");
  await page.getByPlaceholder("Email").fill(email);
  await page.getByPlaceholder("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "登入" }).click();
  await expect(page.getByRole("heading", { name: `嗨，${email}` })).toBeVisible();
}

test("註冊 → 登入 → 首頁看到自己的 email", async ({ page }, testInfo) => {
  const email = uniqueEmail(testInfo.workerIndex);

  await page.goto("/register");
  await page.getByPlaceholder("Email").fill(email);
  await page.getByPlaceholder("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "註冊" }).click();

  // RegisterPage：成功後導到 /login，並把 email 帶過去填好
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByText("註冊成功，請登入")).toBeVisible();
  await expect(page.getByPlaceholder("Email")).toHaveValue(email);

  await page.getByPlaceholder("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "登入" }).click();

  // GuestOnly：登入後自動導到首頁；HomePage 的標題用 /api/me 的資料
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { name: `嗨，${email}` })).toBeVisible();
});

test("重新整理後還在登入狀態（refresh token cookie → 新的 access token）", async ({
  page,
}, testInfo) => {
  const email = uniqueEmail(testInfo.workerIndex);
  await registerViaApi(page, email);
  await loginViaUi(page, email);

  // 重新整理：記憶體裡的 access token 消失，main.tsx 的 initializeAuth() 用 cookie 打 /api/auth/refresh 換一張新的
  await page.reload();
  await expect(page.getByRole("heading", { name: `嗨，${email}` })).toBeVisible();
  // 導覽列也顯示 email（AppLayout 和 HomePage 共用同一個 /api/me 快取）
  await expect(page.getByText(email).first()).toBeVisible();
});

test("登出後回到登入頁，再開首頁會被守門員擋回登入頁", async ({ page }, testInfo) => {
  const email = uniqueEmail(testInfo.workerIndex);
  await registerViaApi(page, email);
  await loginViaUi(page, email);

  await page.getByRole("button", { name: "登出" }).click();
  // RequireAuth：status 變成 unauthenticated，導到 /login
  await expect(page).toHaveURL(/\/login$/);

  // 直接開需要登入的頁面：cookie 已被後端清掉，refresh 失敗 → 還是 /login
  await page.goto("/");
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole("heading", { name: "登入" })).toBeVisible();
});

// 【修正 2026-12】同一個瀏覽器開兩個分頁，access token 過期後兩個同時打 API：兩個都拿同一張 refresh token 去換票。
// 沒有跨分頁的鎖時，後端把晚到的那個當成「舊票被重用」，那次登入整組作廢，那個分頁被登出。
// client.ts 用 navigator.locks 讓分頁排隊。refresh.test.ts（Vitest）裡的鎖是假的，這裡是真瀏覽器的鎖和 cookie。

/**
 * 在分頁裡讓 access token 失效，到 `at`（Date.now() 的毫秒）那一刻打 /api/me：攔截器收到 401 就去換票。
 * 兩個分頁約好同一個時間點，請求幾乎同時出發，帶的是同一張 refresh token（本機太快，不約好常常一個做完另一個才開始）。
 * 做法和 docs/COACHING.md 關卡 1 第 7 步在 Console 貼的一樣。回傳 "ok"，或錯誤訊息。
 */
async function expireTokenAndCallApiAt(tab: Page, at: number): Promise<string> {
  return tab.evaluate(async (at) => {
    // 這段在瀏覽器裡跑，模組由 Vite dev server 提供，和網頁本身用的是同一份。
    // 路徑放在變數裡：TypeScript 不去解析它（這個檔案的型別檢查環境沒有前端的模組）
    const storeModule = "/src/auth/authStore.ts";
    const apiModule = "/src/api/auth.ts";
    const { useAuthStore } = await import(storeModule);
    const { getMe } = await import(apiModule);
    useAuthStore.getState().setAccessToken("expired");
    await new Promise((resolve) => setTimeout(resolve, at - Date.now()));
    return getMe().then(
      () => "ok",
      (error: unknown) => String(error),
    );
  }, at);
}

test("兩個分頁同時換票：排隊換，兩個都還在登入狀態", async ({ page, context }, testInfo) => {
  const email = uniqueEmail(testInfo.workerIndex);
  await registerViaApi(page, email);
  await loginViaUi(page, email);
  const second = await context.newPage();
  await second.goto("/");
  await expect(second.getByRole("heading", { name: `嗨，${email}` })).toBeVisible();

  const refreshStatuses: number[] = [];
  context.on("response", (response) => {
    if (response.url().endsWith("/api/auth/refresh")) refreshStatuses.push(response.status());
  });
  const at = Date.now() + 500;
  const results = await Promise.all([
    expireTokenAndCallApiAt(page, at),
    expireTokenAndCallApiAt(second, at),
  ]);

  expect(results).toEqual(["ok", "ok"]);
  expect(refreshStatuses, "第二個分頁等第一個換完，拿新票去換").toEqual([200, 200]);
  // 重新整理兩個分頁：票還在資料庫裡（沒有被當成重用而整組刪掉）
  for (const tab of [page, second]) {
    await tab.reload();
    await expect(tab.getByRole("heading", { name: `嗨，${email}` })).toBeVisible();
  }
});
