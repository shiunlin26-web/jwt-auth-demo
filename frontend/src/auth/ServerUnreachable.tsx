/**
 * 【修正 2026-12】App 啟動時的登入檢查連不上伺服器：顯示錯誤和重試按鈕
 *
 * 「連不上」和「沒登入」是兩回事：refresh 回 401 才確定沒登入；網路斷線、5xx（例如 Render 免費方案
 * 閒置後的冷啟動，30～60 秒）時 cookie 裡的票可能還是好的。這時顯示登入頁，登入過的人會以為被登出了，
 * 真的去重新登入還會多一次密碼驗證。所以停在這裡，讓使用者等一下再按重試。
 *
 * RequireAuth、GuestOnly 都用它：兩邊在「不知道有沒有登入」時都不該決定要導去哪裡。
 */
import { Alert, Button } from "../components/ui";
import { initializeAuth } from "./authService";

export function ServerUnreachable() {
  return (
    <section>
      <Alert>
        連不上伺服器，還不知道你有沒有登入。網站閒置一陣子後，伺服器啟動要大約一分鐘，請稍等再按重試。
      </Alert>
      <Button onClick={() => void initializeAuth()}>重試</Button>
    </section>
  );
}
