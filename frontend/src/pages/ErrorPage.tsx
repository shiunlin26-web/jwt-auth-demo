/**
 * 【修正 2026-12】頁面出錯時顯示（router.tsx 的 errorElement）
 *
 * 元件在 render 時丟出錯誤（例如後端少回一個欄位，畫面讀 undefined 的屬性），React 會把那一整棵樹拆掉。
 * 沒有 errorElement 時，React Router 顯示它內建的畫面：英文的 "Unexpected Application Error!"
 * 加上錯誤訊息和整段 stack，導覽列也一起不見，使用者只能自己改網址。
 *
 * 這裡只給使用者看得懂、做得到的兩件事：重新整理、回首頁。錯誤訊息只在開發時（npm run dev）顯示：
 * 正式環境給使用者看沒有幫助，還會露出程式內部的樣子；React Router 會把完整的錯誤印在 Console。
 */
import { Link, useRouteError } from "react-router";
import { Button } from "../components/ui";

export function ErrorPage() {
  const error = useRouteError();

  return (
    <section>
      <h2 className="mb-2 text-xl font-semibold">這一頁出了問題</h2>
      <p className="mb-4 text-sm text-zinc-600 dark:text-zinc-400">
        畫面發生錯誤。請重新整理再試一次；一直發生的話，回首頁重新開始。
      </p>
      {import.meta.env.DEV && error instanceof Error && (
        <pre className="mb-4 overflow-x-auto rounded-md bg-zinc-100 p-3 text-xs dark:bg-zinc-900">
          {error.message}
        </pre>
      )}
      <div className="flex items-center gap-4">
        <Button onClick={() => window.location.reload()}>重新整理</Button>
        <Link to="/" className="text-sm text-indigo-600 underline underline-offset-4">
          回首頁
        </Link>
      </div>
    </section>
  );
}
