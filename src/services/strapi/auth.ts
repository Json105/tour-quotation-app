import Cookies from "js-cookie";

// 取得 Strapi base URL
const strapiUrl = process.env.NEXT_PUBLIC_STRAPI_API_URL as string;

// 登入，呼叫 strapi /auth/local 並自動存 JWT 到 cookie
export async function login(
  email: string,
  password: string,
): Promise<{ jwt: string; user: any }> {
  // 使用 fetch 呼叫 Strapi 登入 API
  const response = await fetch(`${strapiUrl}/auth/local`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      identifier: email, // strapi expects 'identifier'
      password,
    }),
  });

  const data = await response.json();

  // 若登入失敗，丟出錯誤
  if (!response.ok || !data.jwt || !data.user) {
    throw new Error(data.error?.message || "登入失敗");
  }

  // 將 JWT 存到 cookie，1 天
  Cookies.set("auth_token", data.jwt, { expires: 1 });
  // 將 user 資訊存到 cookie，1 天
  Cookies.set("user", JSON.stringify(data.user), { expires: 1 });

  // 回傳 jwt 與 user
  return {
    jwt: data.jwt,
    user: data.user,
  };
}

// 登出，只清除 cookie
export function logout() {
  Cookies.remove("auth_token");
  Cookies.remove("user");
}

// 檢查認證狀態，只檢查 cookie
export function checkAuth(): any | null {
  const token = Cookies.get("auth_token");
  const userStr = Cookies.get("user");
  if (token && userStr) {
    try {
      const user = JSON.parse(userStr);
      return user;
    } catch (error) {
      Cookies.remove("auth_token");
      Cookies.remove("user");
      return null;
    }
  }
  return null;
}
