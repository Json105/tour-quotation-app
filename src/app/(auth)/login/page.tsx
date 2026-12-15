import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import LoginForm from "./LoginForm";

export default async function LoginPage() {
  // 取得 server 端 cookie（需 await）
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token");
  // 如果已登入，直接導回首頁
  if (token) {
    redirect("/");
  }
  // 未登入才顯示登入表單
  return <LoginForm />;
}
