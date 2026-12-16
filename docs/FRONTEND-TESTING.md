# FRONTEND-TESTING.md：前端測試實作範例（主流工具組合）

> 用一個完整情境，示範主流前端測試組合中每個工具的用途與寫法，供新專案建立測試架構時參考。
>
> 來源：學習者 2026-12-16 整理。家教在雲端容器照原樣跑過一次（Vitest 5、MSW 3、Playwright 1.65，和 `frontend/package.json` 同版），
> 修了會讓測試「假綠」（測試綠了，其實沒在檢查）或在別台機器紅的地方：MSW 3 的選項改名、`tsc -b`、E2E 的網址、語系，
> 每處都標了「【修正 2026-12-16】」；第 13 節 flaky test 補了 AI 的規則；最後加了第 14 節「本專案不一樣的地方」。
> **本專案用的就是這套組合**，套件不用換；寫法上的差別看第 14 節。
>
> 怎麼用：上課學到一種前端測試寫法之後，回來看對應的那一節當複習（`COURSE.md` 第 2 節「前端的測試」）。不用從頭讀完。

**主流組合**

```
TypeScript + ESLint + Vitest + jsdom + React Testing Library（+ user-event、jest-dom）+ MSW + Playwright
```

---

## 目錄

1. [工具總覽](#1-工具總覽)
2. [情境說明](#2-情境說明)
3. [安裝](#3-安裝)
4. [專案結構](#4-專案結構)
5. [被測的程式碼](#5-被測的程式碼)
6. [靜態檢查：TypeScript + ESLint](#6-靜態檢查typescript--eslint)
7. [共用設定與假資料](#7-共用設定與假資料)
8. [單元測試：Vitest](#8-單元測試vitest)
9. [元件測試：Vitest + jsdom + RTL + MSW](#9-元件測試vitest--jsdom--rtl--msw)
10. [E2E 測試：Playwright](#10-e2e-測試playwright)
11. [開發時使用 MSW（選用）](#11-開發時使用-msw選用)
12. [執行方式與 CI](#12-執行方式與-ci)
13. [重要須知](#13-重要須知)
14. [本專案不一樣的地方](#14-本專案不一樣的地方)

---

## 1. 工具總覽

### 測試層次

| 層次 | 測什麼 | 速度 | 數量 |
|---|---|---|---|
| 靜態檢查 | 型別、語法、寫法 | 即時 | 全面 |
| 單元測試 | 純函式、計算邏輯 | 極快 | 適量 |
| 元件／整合測試 | 元件互動、畫面狀態 | 快 | **最多** |
| E2E 測試 | 完整使用者流程 | 慢 | 少量，只測關鍵路徑 |

### 各工具的角色

| 工具 | 類別 | 用途 |
|---|---|---|
| TypeScript | 靜態檢查 | 型別檢查 |
| ESLint | 靜態檢查 | 檢查寫法與程式碼品質 |
| Vitest | 測試執行器 | 執行單元與元件測試，提供斷言、mock、覆蓋率 |
| jsdom | 瀏覽器環境 | 在 Node 中模擬 `document`、`window` |
| React Testing Library | 元件測試 | render 元件，用角色、label、文字找元素 |
| user-event | 元件測試 | 模擬真人的輸入與點擊 |
| jest-dom | 元件測試 | 提供 `toBeInTheDocument()`、`toBeDisabled()` 等斷言 |
| MSW | API mock | 在網路層攔截請求並回傳假資料，瀏覽器與 Node 皆可用 |
| Playwright | E2E | 在真實瀏覽器中執行完整流程，失敗時可用 trace 除錯 |

### 選擇原則

- **替代關係選一個，搭配關係一起用**
  - 測試執行器：Vitest 或 Jest，二選一（Vite 專案選 Vitest）
  - 瀏覽器環境：jsdom、happy-dom、Vitest Browser Mode，三選一
  - E2E：Playwright 或 Cypress，二選一
  - TypeScript + ESLint：兩者互補，都要
  - React Testing Library + user-event + jest-dom：一組一起用
- 一般專案會同時有兩個執行器：**Vitest 跑單元與元件測試，Playwright 跑 E2E**

---

## 2. 情境說明

結帳頁的「優惠碼」功能：

- 輸入優惠碼、按下「套用」後，呼叫 API 驗證
- 有效：顯示折扣並更新總額
- 無效：顯示錯誤訊息
- 送出期間按鈕停用，避免重複送出
- 折扣規則：滿 NT$1,000 才能使用，打 9 折，最多折 NT$200

---

## 3. 安裝

以 Vite + React + TypeScript 專案為前提：

```bash
# 單元與元件測試
npm i -D vitest jsdom @testing-library/react @testing-library/dom @testing-library/user-event @testing-library/jest-dom

# API mock
npm i -D msw

# E2E（會引導建立設定檔並下載瀏覽器）
npm init playwright@latest

# 若要在開發時於瀏覽器使用 MSW，需產生 Service Worker 檔案
npx msw init public/ --save
```

---

## 4. 專案結構

```
src/
  features/coupon/
    types.ts
    calculateDiscount.ts
    calculateDiscount.test.ts   ← 單元測試：Vitest
    CouponForm.tsx
    CouponForm.test.tsx         ← 元件測試：Vitest + jsdom + RTL + user-event + jest-dom + MSW
  api/coupon.ts
  mocks/
    data.ts                     ← 共用的假資料
    handlers.ts                 ← MSW handlers
    node.ts                     ← 給 Vitest 使用
    browser.ts                  ← 給開發時使用（選用）
  test/setup.ts                 ← 測試的共用設定
e2e/
  checkout.spec.ts              ← E2E：Playwright
.env.test
vite.config.ts
playwright.config.ts
```

**命名慣例**：Vitest 的測試用 `*.test.ts(x)`，放在 `src/` 中、與被測檔案放在一起；Playwright 的測試用 `*.spec.ts`，放在 `e2e/`。兩邊的設定要各自限定範圍，避免互相執行對方的檔案。

---

## 5. 被測的程式碼

```ts
// src/features/coupon/types.ts
export type Coupon = {
  code: string;
  type: 'percent' | 'fixed';
  value: number;
  maxDiscount?: number;
  minSpend: number;
};
```

```ts
// src/features/coupon/calculateDiscount.ts
import type { Coupon } from './types';

export function calculateDiscount(subtotal: number, coupon: Coupon): number {
  if (subtotal < coupon.minSpend) return 0;
  const raw = coupon.type === 'percent' ? subtotal * (coupon.value / 100) : coupon.value;
  const capped = coupon.maxDiscount ? Math.min(raw, coupon.maxDiscount) : raw;
  return Math.round(Math.min(capped, subtotal));
}
```

```ts
// src/api/coupon.ts
import type { Coupon } from '../features/coupon/types';

export const API_URL = import.meta.env.VITE_API_URL; // 例如 https://api.example.com

export async function validateCoupon(code: string): Promise<Coupon> {
  const res = await fetch(`${API_URL}/coupons/validate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code }),
  });
  if (!res.ok) throw new Error('優惠碼無效或已過期');
  return res.json();
}
```

```tsx
// src/features/coupon/CouponForm.tsx
import { useState } from 'react';
import { validateCoupon } from '../../api/coupon';
import { calculateDiscount } from './calculateDiscount';

export function CouponForm({ subtotal }: { subtotal: number }) {
  const [code, setCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleApply() {
    setLoading(true);
    setError('');
    try {
      const coupon = await validateCoupon(code);
      setDiscount(calculateDiscount(subtotal, coupon));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <label htmlFor="coupon">優惠碼</label>
      <input id="coupon" value={code} onChange={e => setCode(e.target.value)} />
      <button onClick={handleApply} disabled={loading}>套用</button>
      {error && <p role="alert">{error}</p>}
      {discount > 0 && <p>折扣 -NT${discount}</p>}
      <p>總額 NT${(subtotal - discount).toLocaleString('zh-TW')}</p>
    </div>
  );
}
```

設計重點：**把計算邏輯（`calculateDiscount`）從元件中抽出來**。純邏輯用單元測試，畫面與互動用元件測試，各自好寫也好維護。

> 【修正 2026-12-16】`toLocaleString()` 要指定語系（`'zh-TW'`）。不指定時用的是那台機器的語系：實測德文系統印 `1.350`、法文印 `1 350`，
> 第 9 節寫死的 `總額 NT$1,350` 就會紅（第 13 節「本地通過、CI 失敗」的「語系」就是這種）。

---

## 6. 靜態檢查：TypeScript + ESLint

不需寫任何測試，存檔時就能抓到錯誤：

```ts
coupon.maxDiscont                    // ❌ TypeScript：Coupon 上沒有 maxDiscont（打錯字）
calculateDiscount('1500', coupon)    // ❌ TypeScript：string 不能傳給 number
```

```ts
useEffect(() => {
  validateCoupon(code);
}, []);                              // ⚠️ ESLint（react-hooks）：漏了相依項目 code
```

**分工**：型別錯誤交給 TypeScript；寫法與品質（如 React hooks 規則）交給 ESLint，搭配 `typescript-eslint` 與 `eslint-plugin-react-hooks`。若有使用 Prettier，用 `eslint-config-prettier` 關掉 ESLint 的格式規則，避免兩者衝突。

---

## 7. 共用設定與假資料

### Vitest 設定

```ts
// vite.config.ts
/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',                    // 提供模擬的瀏覽器環境
    setupFiles: './src/test/setup.ts',
    include: ['src/**/*.test.{ts,tsx}'],     // 只執行 src 中的 .test 檔，不碰 e2e/
  },
});
```

```bash
# .env.test（只有 Vitest 執行時會自動讀取）
VITE_API_URL=https://api.example.com
```

> 在 Node 環境中，`fetch` 建議使用完整網址（含網域），相對路徑可能無法正確解析。
>
> 【修正 2026-12-16】`.env.test` **只有 Vitest 讀**（它用 `test` 模式啟動 Vite）。`npm run dev` 讀的是 `.env`、`.env.development`，
> Playwright 的 `webServer` 跑的就是 `npm run dev`，所以 E2E 要另外給網址（第 10 節）。

### 共用假資料

```ts
// src/mocks/data.ts：假資料只寫一份，各種測試共用
import type { Coupon } from '../features/coupon/types';

export const save10: Coupon = {
  code: 'SAVE10',
  type: 'percent',
  value: 10,
  maxDiscount: 200,
  minSpend: 1000,
};
```

### MSW handlers

```ts
// src/mocks/handlers.ts
import { http, HttpResponse } from 'msw';
import { API_URL } from '../api/coupon';
import { save10 } from './data';

export const handlers = [
  http.post(`${API_URL}/coupons/validate`, async ({ request }) => {
    const { code } = (await request.json()) as { code: string };
    if (code === 'SAVE10') return HttpResponse.json(save10);
    return HttpResponse.json({ message: 'not found' }, { status: 404 });
  }),
];
```

```ts
// src/mocks/node.ts：在 Node（Vitest）中啟用 MSW
import { setupServer } from 'msw/node';
import { handlers } from './handlers';

export const server = setupServer(...handlers);
```

### 測試共用設定

```ts
// src/test/setup.ts：每個測試檔執行前都會先執行
import '@testing-library/jest-dom/vitest';   // 提供 toBeInTheDocument() 等斷言
import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, beforeAll } from 'vitest';
import { server } from '../mocks/node';

// MSW 3 的寫法。MSW 2 叫 onUnhandledRequest，網路上的教學大多還是舊名字
beforeAll(() => server.listen({ onUnhandledFrame: 'error' })); // 沒被 mock 的請求直接報錯
afterEach(() => {
  server.resetHandlers(); // 還原個別測試做的覆寫
  cleanup();              // 清除 render 出來的元件
});
afterAll(() => server.close());
```

`onUnhandledFrame: 'error'` 是「兜底」機制：漏掉 mock 的 API 會立即報錯並指出是哪一支，而不是讓測試等到 timeout。

> 【修正 2026-12-16】原本寫 `onUnhandledRequest: 'error'`（MSW 2 的名字）。在 MSW 3 舊名字**不會報錯、會被忽略**：
> 實測漏 mock 的請求只印 `[MSW] Warning`，然後**真的送到網路上**（`getaddrinfo ENOTFOUND api.example.com`）；換成新名字才是
> `[MSW] Error ... Cannot bypass a request`。`tsc -b` 抓得到舊名字（`TS2353 ... 'onUnhandledRequest' does not exist`），
> 前提是型別檢查真的有跑（第 12 節）。

---

## 8. 單元測試：Vitest

只測計算邏輯，不需要畫面，也不需要 API。

```ts
// src/features/coupon/calculateDiscount.test.ts
import { describe, expect, test } from 'vitest';
import { calculateDiscount } from './calculateDiscount';
import { save10 } from '../../mocks/data';

describe('calculateDiscount', () => {
  test.each([
    { subtotal: 999,  expected: 0,   case: '差 1 元沒達門檻' },
    { subtotal: 1000, expected: 100, case: '剛好達門檻' },
    { subtotal: 1500, expected: 150, case: '一般情況' },
    { subtotal: 5000, expected: 200, case: '超過上限只折 200' },
  ])('$case', ({ subtotal, expected }) => {
    expect(calculateDiscount(subtotal, save10)).toBe(expected);
  });

  test('固定金額大於小計時，最多折到 0 元', () => {
    const flat500 = { code: 'FLAT500', type: 'fixed', value: 500, minSpend: 0 } as const;
    expect(calculateDiscount(300, flat500)).toBe(300);
  });
});
```

**設計測試案例的技巧**

- **邊界值分析**：bug 最常出現在邊界，測「剛好等於」與「差一點」的值（999、1000）
- **等價類劃分**：同一類的輸入挑一個代表即可（1500 與 1600 屬於同一類）

---

## 9. 元件測試：Vitest + jsdom + RTL + MSW

像使用者一樣操作元件，API 由 MSW 回應。

```tsx
// src/features/coupon/CouponForm.test.tsx
import { describe, expect, test } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse, delay } from 'msw';
import { server } from '../../mocks/node';
import { API_URL } from '../../api/coupon';
import { CouponForm } from './CouponForm';

describe('CouponForm', () => {
  test('有效的優惠碼：顯示折扣，並更新總額', async () => {
    const user = userEvent.setup();
    render(<CouponForm subtotal={1500} />);

    await user.type(screen.getByLabelText('優惠碼'), 'SAVE10');
    await user.click(screen.getByRole('button', { name: '套用' }));

    expect(await screen.findByText('折扣 -NT$150')).toBeInTheDocument();
    expect(screen.getByText('總額 NT$1,350')).toBeInTheDocument();
  });

  test('無效的優惠碼：顯示錯誤訊息', async () => {
    const user = userEvent.setup();
    render(<CouponForm subtotal={1500} />);

    await user.type(screen.getByLabelText('優惠碼'), 'WRONG');
    await user.click(screen.getByRole('button', { name: '套用' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('優惠碼無效或已過期');
  });

  test('送出中：按鈕停用，避免重複送出', async () => {
    // 只在這個測試中覆寫 handler：讓 API 永遠不回應
    server.use(
      http.post(`${API_URL}/coupons/validate`, async () => {
        await delay('infinite');
        return HttpResponse.json({});
      })
    );
    const user = userEvent.setup();
    render(<CouponForm subtotal={1500} />);

    const button = screen.getByRole('button', { name: '套用' });
    await user.type(screen.getByLabelText('優惠碼'), 'SAVE10');
    await user.click(button);

    expect(button).toBeDisabled();
  });
});
```

**重點**

- `getBy...`：元素**現在**就必須存在，找不到會立即失敗
- `findBy...`：會**等待**元素出現，用於 API 回應後才出現的內容
- `queryBy...`：找不到時回傳 `null`，用於斷言元素**不存在**
- `server.use(...)`：只在單一測試中覆寫 API 行為，測完由 `resetHandlers()` 還原
- 只驗證使用者看得到的結果，不檢查 state 或內部函式；重構時只要行為不變，測試就不必修改
- 成功、錯誤、載入中、空資料等狀態都要涵蓋

---

## 10. E2E 測試：Playwright

在真實瀏覽器中走完「套用優惠碼 → 下單」整條流程。這裡用 Playwright 內建的 `page.route` mock API，假資料沿用 `src/mocks/data.ts`。
（結帳頁、購物車、下單的程式這份沒有附，範例是示意；優惠碼那一段家教 2026-12-16 實際跑過。）

```ts
// playwright.config.ts
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',                     // 只執行 e2e/，不碰 Vitest 的檔案
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 1 : undefined,
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'retain-on-failure',         // 失敗時保留 trace，供除錯使用
    screenshot: 'only-on-failure',
    locale: 'zh-TW',
    timezoneId: 'Asia/Taipei',
  },
  webServer: {
    command: 'npm run dev',             // CI 上建議改為 build + preview，啟動較快也較接近正式環境
    url: 'http://localhost:5173',
    reuseExistingServer: !process.env.CI,
    env: { VITE_API_URL: 'https://api.example.com' }, // E2E 用的 API 網址；.env.test 只有 Vitest 讀
  },
});
```

```ts
// e2e/checkout.spec.ts
import { test, expect } from '@playwright/test';
import { save10 } from '../src/mocks/data';

const API = 'https://api.example.com'; // 和 playwright.config.ts 的 webServer.env 一致

test.beforeEach(async ({ page }) => {
  // 兜底：沒被 mock 的 API 直接中斷並印出網址
  // 必須最先註冊：多個 route 都符合時，後註冊的會先執行
  await page.route(`${API}/**`, route => {
    console.warn('[unmocked]', route.request().url());
    return route.abort();
  });

  // 寫完整網址，不寫 **/cart 這種只看結尾的寫法（理由見下面的【修正】）
  await page.route(`${API}/cart`, route =>
    route.fulfill({ json: { items: [{ name: '藍牙耳機', price: 1500 }], subtotal: 1500 } })
  );
  await page.route(`${API}/coupons/validate`, route => {
    const { code } = route.request().postDataJSON();
    return code === 'SAVE10'
      ? route.fulfill({ json: save10 })
      : route.fulfill({ status: 404, json: { message: 'not found' } });
  });
  await page.route(`${API}/orders`, route =>
    route.fulfill({ status: 201, json: { id: 'A001' } })
  );
});

test('使用優惠碼完成結帳', async ({ page }) => {
  await page.goto('/checkout');

  await page.getByLabel('優惠碼').fill('SAVE10');
  await page.getByRole('button', { name: '套用' }).click();
  await expect(page.getByText('總額 NT$1,350')).toBeVisible();

  await page.getByRole('button', { name: '確認下單' }).click();
  await expect(page).toHaveURL(/\/orders\/A001/);
  await expect(page.getByText('訂單已成立')).toBeVisible();
});
```

> 【修正 2026-12-16】原本沒給 `webServer.env`，`page.route` 寫 `**/coupons/validate`。實測：`npm run dev` 不讀 `.env.test`，
> `VITE_API_URL` 是 `undefined`，請求送到 `http://localhost:5173/undefined/coupons/validate`；`**/coupons/validate` 只看結尾照樣接住，
> 兜底的 `**/api.example.com/**` 沒用上，**測試綠了，真的 App 卻是壞的**。改成完整網址後，同樣漏設網址會讓測試正確地紅。
> 網址設對時，跨網域的請求被 `page.route` 接住也不會被 CORS 擋（實測過）。

**重點**

- **E2E 只走主要流程**。折扣算法、錯誤與載入狀態等細節，已由單元與元件測試涵蓋
- `page.route` 必須在 `page.goto` **之前**註冊，否則 app 啟動時的請求會攔截不到
- `page.route` 的網址寫完整（含網域），只寫結尾的 `**/xxx` 會把打錯網址的請求也接住
- Playwright 的 `expect(...).toBeVisible()` 會**自動重試等待**，不需區分 `getBy` / `findBy`，也不要使用 `waitForTimeout` 這類固定等待
- Locator 寫法（`getByRole`、`getByLabel`）與 React Testing Library 幾乎相同
- 範例中的 `beforeEach` 是為了簡潔。實務上，每個測試都需要的 mock（如設定檔、登入使用者）建議做成**自訂 fixture**，避免新測試漏掉：

```ts
// e2e/fixtures.ts
import { test as base, expect } from '@playwright/test';

const API = 'https://api.example.com';

export const test = base.extend({
  page: async ({ page }, use) => {
    await page.route(`${API}/**`, route => route.abort());   // 兜底
    await page.route(`${API}/me`, route => route.fulfill({ json: { id: 1, name: '測試用戶' } }));
    await use(page);
  },
});
export { expect };

// 測試檔改從這裡 import：import { test, expect } from './fixtures';
```

- 連接真實後端、不 mock API 的 E2E，通常在部署到 Staging 後才執行，只涵蓋少數最關鍵的流程

---

## 11. 開發時使用 MSW（選用）

後端尚未完成時，可讓 app 在瀏覽器中直接使用同一份 handlers：

```ts
// src/mocks/browser.ts
import { setupWorker } from 'msw/browser';
import { handlers } from './handlers';

export const worker = setupWorker(...handlers);
```

```tsx
// src/main.tsx
async function enableMocking() {
  if (import.meta.env.VITE_API_MOCKING !== 'enabled') return; // 用明確的開關，不要綁定 DEV
  const { worker } = await import('./mocks/browser');
  return worker.start({ onUnhandledFrame: 'bypass' }); // MSW 3 的名字，理由同第 7 節
}

enableMocking().then(() => {
  createRoot(document.getElementById('root')!).render(<App />);
});
```

> ⚠️ **不要與 `page.route` 混用**：MSW 在瀏覽器中透過 Service Worker 攔截請求，被它攔下的請求 Playwright 的 `page.route` 看不到。執行 E2E 時，要嘛關閉 MSW、全部使用 `page.route`，要嘛全部交給 MSW。
>
> 使用明確的環境變數開關（而非 `import.meta.env.DEV`）也是為了避免「本地跑 dev server 時 mock 自動開啟、CI 跑 build 版本時沒開」造成行為不一致。
>
> 【修正 2026-12-16】原本寫 `worker.start({ onUnhandledRequest: 'bypass' })`。MSW 3 瀏覽器端和 Node 端用同一組選項，
> 舊名字一樣不存在：`tsc -b` 報 `TS2353 ... 'onUnhandledRequest' does not exist in type 'StartOptions'`，改 `onUnhandledFrame` 就過。
> 這段只做了型別檢查，沒有在瀏覽器裡跑（本專案沒用開發時的 MSW）。

---

## 12. 執行方式與 CI

```json
// package.json
{
  "scripts": {
    "lint": "eslint .",
    "typecheck": "tsc -b",
    "test": "vitest",
    "test:run": "vitest run",
    "test:coverage": "vitest run --coverage",
    "test:e2e": "playwright test"
  }
}
```

> 【修正 2026-12-16】原本寫 `"typecheck": "tsc --noEmit"`。Vite 範本的 `tsconfig.json` 是 `"files": []` 加 `references`
> （自己不列檔案，只指向 `tsconfig.app.json`、`tsconfig.node.json`），`tsc --noEmit` 只看最上層那份，**等於什麼都沒檢查**：
> 實測故意寫 `const n: number = 'x'`，`tsc --noEmit` 照樣 exit 0；`tsc -b` 才會照 `references` 往下檢查、報 `TS2322`。

| 時機 | 執行 |
|---|---|
| 撰寫程式時 | 編輯器即時顯示 TypeScript 與 ESLint 錯誤；`npm test` 開啟 watch 模式，存檔即重跑相關測試 |
| commit 前 | 用 husky + lint-staged 執行 lint 與型別檢查（選用） |
| CI | `lint` → `typecheck` → `test:run` → `build` → `test:e2e`，由快到慢，失敗即停止 |

**CI 設定要點**

- E2E 的失敗產物（`test-results/`、`playwright-report/`）要設定為**失敗時也上傳**（例如 GitHub Actions 的 `if: always()`、Azure Pipelines 的 `condition: always()`），否則無法取得 trace 與截圖
- 安裝瀏覽器：`npx playwright install --with-deps`
- 設定分支保護：CI 未通過不得合併

**查看 trace**

```bash
npx playwright show-trace path/to/trace.zip
```

可逐步檢視每個步驟當下的畫面、DOM、Console 與 Network。

---

## 13. 重要須知

### 撰寫測試

- **測行為，不測實作細節**
- 用使用者看得到的東西找元素：角色 > label > 文字 > test id
- 成功、載入中、錯誤、空資料都要測
- 測試要**自給自足**：不依賴執行順序、本地環境或其他測試的結果
- 每修一個 bug，補一個能重現它的**回歸測試**
- 覆蓋率是用來找漏洞的工具，不是 KPI
- 同一個細節不要在元件測試與 E2E 中重複測試

### Mock

| 方式 | 攔截位置 | 用途 |
|---|---|---|
| MSW | 網路層 | **主要方式**：開發、元件測試共用 |
| `page.route` | 網路層（僅 Playwright） | E2E 的 API mock、個別測試的特殊情境 |
| `vi.mock` | 模組層 | 非 API 的依賴（日期、分析 SDK、第三方套件） |

- **mock 來源要單一**：同一類測試只用一種 mock 方式，避免本地與 CI 行為不一致
- 避免用 `vi.mock` mock 自己的 API client，會跳過請求與資料解析的程式碼
- mock 測到的是「你以為的 API」；可搭配由 OpenAPI 規格產生型別，讓前後端格式不一致時在編譯階段就報錯

### 本地通過、CI 失敗

- **整批失敗** → 通常是環境或設定問題；**零星、時好時壞** → 通常是時序問題（flaky）
- 常見原因：
  - 測試依賴本地才有的東西（dev server、後端、`.env.local`、登入狀態）
  - CI 未安裝瀏覽器，或被測網站未啟動
  - 作業系統差異：檔名大小寫、時區、語系、字型、viewport
  - CI 機器較慢或平行執行搶資源
- 除錯順序：
  1. 看**第一個錯誤**的完整訊息（含 `Received:` 與 Call log）
  2. 打開失敗時保留的 trace 與截圖
  3. 加 log：`pageerror`、`console`、`requestfailed`、當下的 URL 與頁面內容
  4. 在本地重現 CI 環境：關閉 dev server、移除本地設定、`CI=true`，或使用 Playwright 官方 Docker image

### Timeout

| 類型 | 說明 | Playwright 預設 |
|---|---|---|
| 斷言 timeout | 等待元素達到預期狀態 | 5 秒 |
| 測試 timeout | 單一測試的時間上限 | 30 秒 |
| 導航 timeout | 等待頁面載入 | 依測試 timeout |

拉長 timeout 可用來**驗證是否只是太慢**，但不是解法。拉長後仍失敗，代表元素根本不會出現，應從截圖與 trace 找原因。

### Flaky test

- 發現後先標記隔離，指定負責人限期修復
- 不要養成「重跑一次就好」的習慣，否則團隊會逐漸失去對 CI 的信任
- 隔離由人決定，並記下原因和修復期限。**AI 不可以為了讓 CI 變綠，自己跳過、隔離或改寫測試**（`AGENTS.md`「AI 在練習專案裡的規則」第 2 條）；AI 遇到 flaky 要回報，由人決定

---

## 14. 本專案不一樣的地方

套件和上面一樣（`frontend/package.json`：Vitest、jsdom、React Testing Library、user-event、jest-dom、MSW 3、Playwright、typescript-eslint、eslint-plugin-react-hooks），
不用換。差別在寫法，多半是因為本專案「前後端同站」：

| 項目 | 這份文件的寫法 | 本專案（jwt-auth-demo、pilipala） | 為什麼 |
|---|---|---|---|
| 打 API | `fetch` 加 `VITE_API_URL` 的完整網址 | axios 打**相對路徑** `/api`（`src/api/client.ts`） | 同站，refresh cookie 才會帶上；正式環境的 CSP（`default-src 'self'`）只准連自己的網站。不要讓前端直接打後端網址（`AGENTS.md`） |
| MSW handler 的網址 | `${API_URL}/coupons/validate` | `*/api/...`（`src/test/server.ts`） | axios 在 jsdom 裡用 `XMLHttpRequest`，相對路徑會被補成 `http://localhost:3000/api/...`；`*` 代表不管主機 |
| MSW 放哪 | `src/mocks/`（測試和開發共用） | `src/test/server.ts`（只給測試用） | 沒用開發時的 MSW（第 11 節），本機開發直接連本機後端 |
| 兜底 | `onUnhandledFrame: 'error'` | 一樣（`src/test/setup.ts`） | — |
| Vitest 設定 | 寫在 `vite.config.ts` 的 `test` | 獨立的 `vitest.config.ts`（用 `mergeConfig` 沿用 `vite.config.ts`），用 `exclude` 排除 `e2e/**` | 效果一樣；分開比較好找 |
| `npm test` | `vitest`（watch） | `vitest run`（跑一次就結束）；watch 是 `npm run test:watch` | `scripts/check.ps1`、CI 都直接跑 `npm test` |
| 型別檢查 | `tsc -b` | 一樣（`npm run typecheck`，`npm run build` 也會先跑） | — |
| E2E | `page.route` 假的 API | **打真的後端**（`frontend/e2e/`，在 `infra.yml` 的 e2e job 用 compose 起後端和資料庫，Vite 把 `/api` 代理過去），不用 `page.route` | 測得到前後端接不接得起來；代價是要起後端，所以只在 PR 跑 |
| e2e 的型別檢查 | Vite 範本通常不檢查 `e2e/` | `tsconfig.node.json` 用 `"module": "nodenext"` 檢查 `e2e/`：相對路徑的 import **要寫 `.ts`**（`e2e/auth.spec.ts` 的 `./helpers.ts`） | 從 `e2e/` import `src/` 的檔（例如第 10 節的 `../src/mocks/data`），那個檔自己的 import 也要寫 `.ts`，不然 `tsc -b` 報 `TS2835 Relative import paths need explicit file extensions`（2026-12-16 實測） |
| commit 前 | husky + lint-staged | 不用 git hook，推之前跑 `scripts\check.ps1`（Mac：`check.sh`），和 CI 同一套 | 學習者的 VM 每次開機都是乾淨的，手動跑一支最簡單 |
