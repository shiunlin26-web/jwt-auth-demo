/**
 * 【關卡 6】在任何元件裡取得登入狀態：
 *   const { status, login, logout } = useAuth();
 *
 * 【關卡 8】背後是 Zustand。不需要在 main.tsx 包 Provider：Zustand 的 store 不需要。
 *
 * 【關卡 12】使用者資料不在這裡，用 useMe()（auth/useMe.ts）：
 *   const { data: me, refetch } = useMe();
 */
import { useShallow } from "zustand/react/shallow";
import * as authService from "./authService";
import { selectStatus, useAuthStore } from "./authStore";

export function useAuth() {
  // useAuthStore(選擇器)：從 store 挑出需要的資料，這些資料一變，元件就重新渲染
  // useShallow：挑出好幾個欄位組成物件時要加，不然每次都是「新物件」，會一直重新渲染
  const state = useAuthStore(
    useShallow((s) => ({
      status: selectStatus(s),
      accessToken: s.accessToken,
      notice: s.notice,
    })),
  );

  return {
    ...state,
    login: authService.login,
    logout: authService.logout,
    logoutAll: authService.logoutAll,
    changePassword: authService.changePassword,
  };
}
