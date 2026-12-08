/**
 * 【關卡 7】「只給未登入的人看」的頁面守門員（登入頁、註冊頁）
 *
 * 已經登入的人進到 /login，直接送回首頁（或原本想去的頁面）。
 * 登入成功時也是靠這個：登入後 status 變成 authenticated，這裡就自動把人導走，
 * 所以 LoginForm 裡不需要自己寫「登入後跳轉」。
 *
 * 【修正 2026-12】連不上伺服器時不顯示登入頁：不知道有沒有登入，登入過的人看到登入頁會以為被登出了
 */
import { Navigate, Outlet, useLocation } from "react-router";
import { ServerUnreachable } from "./ServerUnreachable";
import { useAuth } from "./useAuth";

export function GuestOnly() {
  const { status } = useAuth();
  const location = useLocation();

  if (status === "loading") {
    return <p className="text-sm text-zinc-500">載入中...</p>;
  }

  if (status === "unreachable") {
    return <ServerUnreachable />;
  }

  if (status === "authenticated") {
    // RequireAuth 導過來時有記住原本想去的頁面，有的話就回去那裡
    const from = (location.state as { from?: string } | null)?.from ?? "/";
    return <Navigate to={from} replace />;
  }

  return <Outlet />;
}
