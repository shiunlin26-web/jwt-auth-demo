/**
 * 【關卡 8】登入相關的「動作」：初始化、登入、登出……
 *
 * 原本寫在 AuthProvider.tsx 裡（第 6 關），現在搬成一般的函式。
 * 因為 Zustand 的 store 在 React 外面也能讀寫，這些函式不需要放在元件裡。
 *
 * 分工：
 *   authStore.ts   → 存資料（token、notice）
 *   authService.ts → 做事情（呼叫 API，然後更新 store）
 *   useAuth.ts     → 給元件用的 hook，把兩者包在一起
 *
 * 【關卡 12】這裡不再呼叫 getMe()。登入成功只要把 token 放進 store，
 * useMe() 看到 status 變成 authenticated 就會自己去抓使用者資料。reloadUser 也不需要了（改用 query 的 refetch）。
 */
import * as authApi from "../api/auth";
import { refreshAccessToken } from "../api/client";
import { useAuthStore } from "./authStore";

// 取得 store 裡改資料的函式（在 React 外面用 getState()）
const store = () => useAuthStore.getState();

/**
 * App 啟動時呼叫一次（在 main.tsx）：
 * 用 cookie 裡的 refresh token 換 access token，換得到就代表之前登入過
 *
 * 第 6 關放在 useEffect 裡，還要用 didInit 擋掉 StrictMode 跑兩次的問題；
 * 現在是一般函式，在 main.tsx 呼叫一次就好，不會被 React 重複執行。
 * 【修正 2026-12】連不上時，「重試」按鈕會再呼叫一次（ServerUnreachable.tsx）
 */
export async function initializeAuth(): Promise<void> {
  store().setInitFailed(false); // 重試時先回到「載入中」
  try {
    // 後端回 401（沒有票、過期、被撤銷）時 refreshAccessToken 回 null：確定沒登入
    const token = await refreshAccessToken();
    if (token) {
      store().setAccessToken(token);
    }
    store().setInitialized();
  } catch {
    // 【修正 2026-12】網路斷線、5xx（例如 Render 冷啟動）、逾時：不知道有沒有登入，票可能還是好的。
    // 原本這裡也當成沒登入，畫面顯示登入頁，登入過的人以為被登出了。
    // 現在停在「連不上」，守門員顯示錯誤和重試按鈕（auth/ServerUnreachable.tsx），按了再跑一次這個函式
    store().setInitFailed(true);
  }
}

export async function login(email: string, password: string): Promise<void> {
  store().setNotice("");
  const { access_token } = await authApi.login(email, password); // 失敗會丟出錯誤，交給元件顯示
  store().setAccessToken(access_token);
  store().setNotice("登入成功");
}

export async function logout(): Promise<void> {
  // 【修正 2026-12】後端沒確認（逾時、斷線、5xx）：原本直接丟錯誤、不清狀態，畫面還是登入中，
  // 使用者以為登出了其實沒有。現在一樣清掉這台的登入狀態（access token 只在記憶體，清了就用不了）；
  // 但後端沒收到的話 refresh cookie 還在（httpOnly，前端刪不掉），重新整理可能又登入，所以訊息老實說。
  // try 只包請求：清狀態本身出錯不能被說成「伺服器沒確認」
  let confirmed = true;
  try {
    await authApi.logout();
  } catch {
    confirmed = false;
  }
  store().clearSession(
    confirmed
      ? "已登出"
      : "伺服器沒有確認登出，這台先登出了；如果重新整理後又是登入狀態，請再登出一次",
  );
}

export async function logoutAll(): Promise<void> {
  await authApi.logoutAll();
  store().clearSession("已登出所有裝置");
}

export async function changePassword(currentPassword: string, newPassword: string): Promise<void> {
  store().setNotice("");
  const { access_token } = await authApi.changePassword(currentPassword, newPassword);
  store().setAccessToken(access_token); // 後端撤銷了所有 refresh token，並發新的給這台裝置
  store().setNotice("密碼已更新，其他裝置都已登出");
}
