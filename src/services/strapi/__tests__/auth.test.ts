// 設定環境變數在所有 import 之前
process.env.NEXT_PUBLIC_STRAPI_API_URL = "http://localhost:1337/api";

import { login, logout, checkAuth } from "../auth";
import Cookies from "js-cookie";

// Mock 全域 fetch
global.fetch = jest.fn();

// Mock js-cookie
jest.mock("js-cookie", () => ({
  set: jest.fn(),
  get: jest.fn(),
  remove: jest.fn(),
}));

const strapiUrl =
  process.env.NEXT_PUBLIC_STRAPI_API_URL || "http://localhost:1337/api";

describe("Strapi Auth Service", () => {
  beforeEach(() => {
    // 確保每個測試開始前環境變數都正確設定
    process.env.NEXT_PUBLIC_STRAPI_API_URL = "http://localhost:1337/api";
    (fetch as jest.Mock).mockClear();
    (Cookies.set as jest.Mock).mockClear();
    (Cookies.get as jest.Mock).mockClear();
    (Cookies.remove as jest.Mock).mockClear();
  });

  describe("login", () => {
    const mockEmail = "test@example.com";
    const mockPassword = "password123";
    const mockUser = { id: 1, username: "testuser", email: mockEmail };
    const mockJwt = "mock-jwt-token";

    it("should login successfully and set cookies", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          jwt: mockJwt,
          user: mockUser,
        }),
      });

      const result = await login(mockEmail, mockPassword);

      expect(fetch).toHaveBeenCalledTimes(1);
      expect(fetch).toHaveBeenCalledWith(`${strapiUrl}/auth/local`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: mockEmail, password: mockPassword }),
      });

      expect(Cookies.set).toHaveBeenCalledTimes(2);
      expect(Cookies.set).toHaveBeenCalledWith("auth_token", mockJwt, {
        expires: 1,
      });
      expect(Cookies.set).toHaveBeenCalledWith(
        "user",
        JSON.stringify(mockUser),
        { expires: 1 },
      );

      expect(result).toEqual({ jwt: mockJwt, user: mockUser });
    });

    it("should throw error if login API returns not ok", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ error: { message: "Invalid credentials" } }),
      });

      await expect(login(mockEmail, mockPassword)).rejects.toThrow(
        "Invalid credentials",
      );
      expect(Cookies.set).not.toHaveBeenCalled();
    });

    it("should throw error if login API response is missing jwt", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ user: mockUser }), // jwt is missing
      });

      await expect(login(mockEmail, mockPassword)).rejects.toThrow("登入失敗");
      expect(Cookies.set).not.toHaveBeenCalled();
    });

    it("should throw error if login API response is missing user", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ jwt: mockJwt }), // user is missing
      });

      await expect(login(mockEmail, mockPassword)).rejects.toThrow("登入失敗");
      expect(Cookies.set).not.toHaveBeenCalled();
    });

    it("should use default error message if API error message is not available", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ error: {} }), // message is missing
      });
      await expect(login(mockEmail, mockPassword)).rejects.toThrow("登入失敗");
    });
  });
  describe("logout", () => {
    it("should remove auth_token and user cookies", () => {
      logout();

      expect(Cookies.remove).toHaveBeenCalledTimes(2);
      expect(Cookies.remove).toHaveBeenCalledWith("auth_token");
      expect(Cookies.remove).toHaveBeenCalledWith("user");
    });
  });
  describe("checkAuth", () => {
    const mockUser = { id: 1, username: "testuser" };
    const mockUserString = JSON.stringify(mockUser);
    const mockToken = "mock-auth-token";

    it("should return user object if token and user string exist and are valid", () => {
      (Cookies.get as jest.Mock).mockImplementation((name: string) => {
        if (name === "auth_token") return mockToken;
        if (name === "user") return mockUserString;
        return undefined;
      });

      const result = checkAuth();
      expect(result).toEqual(mockUser);
      expect(Cookies.get).toHaveBeenCalledWith("auth_token");
      expect(Cookies.get).toHaveBeenCalledWith("user");
      expect(Cookies.remove).not.toHaveBeenCalled();
    });

    it("should return null if auth_token is missing", () => {
      (Cookies.get as jest.Mock).mockImplementation((name: string) => {
        if (name === "user") return mockUserString;
        return undefined;
      });

      const result = checkAuth();
      expect(result).toBeNull();
      expect(Cookies.remove).not.toHaveBeenCalled();
    });

    it("should return null if user string is missing", () => {
      (Cookies.get as jest.Mock).mockImplementation((name: string) => {
        if (name === "auth_token") return mockToken;
        return undefined;
      });

      const result = checkAuth();
      expect(result).toBeNull();
      expect(Cookies.remove).not.toHaveBeenCalled();
    });

    it("should return null and remove cookies if user string is invalid JSON", () => {
      (Cookies.get as jest.Mock).mockImplementation((name: string) => {
        if (name === "auth_token") return mockToken;
        if (name === "user") return "invalid-json";
        return undefined;
      });

      const result = checkAuth();
      expect(result).toBeNull();
      expect(Cookies.remove).toHaveBeenCalledTimes(2);
      expect(Cookies.remove).toHaveBeenCalledWith("auth_token");
      expect(Cookies.remove).toHaveBeenCalledWith("user");
    });

    it("should return null if both cookies are missing", () => {
      (Cookies.get as jest.Mock).mockReturnValue(undefined);
      const result = checkAuth();
      expect(result).toBeNull();
      expect(Cookies.remove).not.toHaveBeenCalled();
    });
  });

  // logout 和 checkAuth 的測試將後續添加
});
