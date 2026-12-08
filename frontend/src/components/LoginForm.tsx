/**
 * 【關卡 6】登入表單（關卡 7：註冊拆到 RegisterForm，各自一個頁面）
 *
 * 【關卡 14】改用 React Hook Form + Zod。對照第 6 關的手寫版：
 *   useState 一個欄位一個       → useForm 一次管所有欄位
 *   onChange={(e) => setX(...)}  → {...register("x")}
 *   手算 canLogin               → formState.isValid（由 zod schema 決定）
 *   event.preventDefault()      → handleSubmit 幫你做
 *
 * 【關卡 15】後端回的錯誤（密碼錯）留在元件自己的 useState，不用 setError("root")：
 * setError 會把 isValid 設成 false，按鈕會灰掉直到使用者改了某個欄位，想用同一組帳密重試（例如剛才網路斷線）做不到。
 * 原則：表單狀態只管「欄位」，伺服器的回應是另一回事。
 *
 * 【修正 2026-12】無障礙：欄位改用 TextField（有 label、錯誤接在欄位上，ui.tsx 有說明）；
 * 按鈕不再「沒填好就灰掉」：灰掉的按鈕鍵盤跳不到、螢幕閱讀器只念「無法使用」，使用者不知道哪裡沒填。
 * 現在按了才驗證，錯的欄位標出來、游標移到第一個錯的欄位（React Hook Form 預設就會移，要有 ref，register 給了）。
 * 驗證時機改成 onTouched：離開欄位才第一次檢查，之後每打一個字更新，打到一半不會一直跳錯誤。
 */
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { getErrorMessage } from "../api/client";
import { useAuth } from "../auth/useAuth";
import { loginSchema, type LoginInput } from "../schemas/auth";
import { Alert, Button, TextField } from "./ui";

export function LoginForm({ defaultEmail = "" }: { defaultEmail?: string }) {
  const { login } = useAuth();
  const [serverError, setServerError] = useState("");
  const {
    register, // 把 input 接上表單：register("email") 回傳 name、onChange、onBlur、ref
    handleSubmit, // 先跑 zod 驗證，全部通過才呼叫你的 onSubmit
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema), // 驗證規則交給 zod
    mode: "onTouched", // 【修正 2026-12】離開欄位才第一次驗證（原本 onChange：打第一個字就驗）
    defaultValues: { email: defaultEmail, password: "" },
  });

  const onSubmit = async (data: LoginInput) => {
    setServerError("");
    try {
      // 成功後 store 更新為已登入 → GuestOnly 發現已登入，自動導到首頁（或原本想去的頁面）
      await login(data.email, data.password);
    } catch (error) {
      setServerError(`登入失敗：${getErrorMessage(error)}`);
    }
  };

  return (
    // noValidate：關掉瀏覽器自己的驗證泡泡（和下面的錯誤訊息重複，樣式也不一致）。
    // 欄位上的 required 留著：螢幕閱讀器會念「必填」
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <TextField
        label="Email"
        type="email"
        autoComplete="email"
        required
        error={errors.email?.message}
        {...register("email")}
      />
      <TextField
        label="密碼"
        type="password"
        autoComplete="current-password"
        required
        error={errors.password?.message}
        {...register("password")}
      />
      {/* isSubmitting：onSubmit 還在 await 時是 true，擋住連點兩次。【修正 2026-12】只有這時候停用 */}
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "登入中..." : "登入"}
      </Button>
      {serverError && <Alert>{serverError}</Alert>}
    </form>
  );
}
