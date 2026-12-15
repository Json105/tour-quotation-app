import { create } from "zustand";
import Cookies from "js-cookie";
import {
  login as strapiLogin,
  logout as strapiLogout,
  checkAuth as strapiCheckAuth,
} from "@/services/strapi/auth";

// 使用者介面
interface User {
  id: string;
  name: string;
  email: string;
  role: "admin" | "user";
}

// 認證狀態介面
interface AuthState {
  isAuthenticated: boolean;
  user: {
    id: string;
    name: string;
    email: string;
  } | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  checkAuth: () => void;
}

// 建立認證狀態儲存
export const useAuthStore = create<AuthState>((set) => ({
  isAuthenticated: false,
  user: null,

  // 登入
  login: async (email, password) => {
    try {
      // 呼叫 strapi 登入 service
      const { jwt, user } = await strapiLogin(email, password);

      // 只取需要的 user 欄位
      const userInfo = {
        id: user.id,
        name: user.username, // strapi 回傳 username
        email: user.email,
        role: user.role?.name || "", // 取 role 名稱，若無則空字串
        group: user.group,
      };

      // 設定 cookie（已由 service 處理，這裡保留 store 狀態同步）
      Cookies.set("auth_token", jwt, { expires: 1 });
      Cookies.set("user", JSON.stringify(userInfo), { expires: 1 });

      set({
        isAuthenticated: true,
        user: userInfo,
      });
    } catch (error) {
      // 登入失敗時丟出錯誤
      throw new Error("登入失敗");
    }
  },

  // 登出
  logout: () => {
    // 呼叫 strapi 登出 service
    strapiLogout();
    // 清除 store 狀態
    Cookies.remove("auth_token");
    Cookies.remove("user");

    set({
      isAuthenticated: false,
      user: null,
    });
  },

  // 檢查認證狀態
  checkAuth: () => {
    // 呼叫 strapi 檢查認證 service
    const user = strapiCheckAuth();
    if (user) {
      set({
        isAuthenticated: true,
        user,
      });
    } else {
      set({
        isAuthenticated: false,
        user: null,
      });
    }
  },
}));
