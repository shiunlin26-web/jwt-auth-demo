/**
 * 【關卡 7】所有頁面的路由表：哪個網址顯示哪個頁面、哪些頁面要登入
 *
 * 結構是一棵樹：外層的 element 會包住裡面的 children。
 *
 *   AppLayout（導覽列）
 *   ├── GuestOnly（只給未登入的人）
 *   │   ├── /login      LoginPage
 *   │   └── /register   RegisterPage
 *   ├── RequireAuth（需要登入）
 *   │   ├── /           HomePage
 *   │   └── /settings   SettingsPage
 *   └── *（其他網址）   NotFoundPage
 *
 * 新增頁面：在 pages/ 建立元件，然後加到對應的 children 裡。
 *
 * 【修正 2026-12】errorElement：底下的元件丟出錯誤時，換成 ErrorPage（說明在 ErrorPage.tsx）。放兩層：
 *   - 包住所有頁面的那層（沒有 path、也沒有 element，只用來放 errorElement）：頁面出錯時只換掉頁面那一塊，
 *     AppLayout 的標題和導覽列還在，可以點別的頁
 *   - 最外層：AppLayout 自己出錯時（那層接不到，因為錯誤是從它的外面來的）整頁換成 ErrorPage
 */
import { createBrowserRouter } from "react-router";
import { GuestOnly } from "../auth/GuestOnly";
import { RequireAuth } from "../auth/RequireAuth";
import { ErrorPage } from "../pages/ErrorPage";
import { HomePage } from "../pages/HomePage";
import { LoginPage } from "../pages/LoginPage";
import { NotFoundPage } from "../pages/NotFoundPage";
import { RegisterPage } from "../pages/RegisterPage";
import { SettingsPage } from "../pages/SettingsPage";
import { AppLayout } from "./AppLayout";

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    errorElement: <ErrorPage />,
    children: [
      {
        errorElement: <ErrorPage />,
        children: [
          {
            element: <GuestOnly />,
            children: [
              { path: "/login", element: <LoginPage /> },
              { path: "/register", element: <RegisterPage /> },
            ],
          },
          {
            element: <RequireAuth />,
            children: [
              { path: "/", element: <HomePage /> },
              { path: "/settings", element: <SettingsPage /> },
            ],
          },
          { path: "*", element: <NotFoundPage /> },
        ],
      },
    ],
  },
]);
