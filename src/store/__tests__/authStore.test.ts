// src/store/__tests__/authStore.test.ts
import { useAuthStore } from "../authStore";
import * as strapiAuth from "@/services/strapi/auth";
import Cookies from "js-cookie";

// Mock Cookies
jest.mock("js-cookie", () => ({
  get: jest.fn(),
  set: jest.fn(),
  remove: jest.fn(),
}));

// Mock strapiAuth services
jest.mock("@/services/strapi/auth", () => ({
  login: jest.fn(),
  logout: jest.fn(),
  checkAuth: jest.fn(),
}));

const mockStrapiLogin = strapiAuth.login as jest.Mock;
const mockStrapiLogout = strapiAuth.logout as jest.Mock;
const mockStrapiCheckAuth = strapiAuth.checkAuth as jest.Mock;
const mockCookiesSet = Cookies.set as jest.Mock;
const mockCookiesRemove = Cookies.remove as jest.Mock;

describe("useAuthStore", () => {
  beforeEach(() => {
    // Reset store state before each test
    useAuthStore.setState({
      isAuthenticated: false,
      user: null,
    });
    // Clear mocks
    jest.clearAllMocks();
  });

  it("should have correct initial state", () => {
    const { isAuthenticated, user } = useAuthStore.getState();
    expect(isAuthenticated).toBe(false);
    expect(user).toBeNull();
  });

  describe("login action", () => {
    const mockUser = {
      id: "1",
      username: "testuser",
      email: "test@example.com",
      role: { name: "user" },
    };
    const mockJwt = "mock-jwt-token";

    it("should set isAuthenticated to true and update user on successful login", async () => {
      mockStrapiLogin.mockResolvedValueOnce({ jwt: mockJwt, user: mockUser });

      await useAuthStore.getState().login("test@example.com", "password");

      const { isAuthenticated, user } = useAuthStore.getState();
      expect(isAuthenticated).toBe(true);
      expect(user).toEqual({
        id: "1",
        name: "testuser",
        email: "test@example.com",
        role: "user",
      });
      expect(mockStrapiLogin).toHaveBeenCalledWith(
        "test@example.com",
        "password",
      );
      expect(mockCookiesSet).toHaveBeenCalledWith("auth_token", mockJwt, {
        expires: 1,
      });
      expect(mockCookiesSet).toHaveBeenCalledWith(
        "user",
        JSON.stringify({
          id: "1",
          name: "testuser",
          email: "test@example.com",
          role: "user",
        }),
        { expires: 1 },
      );
    });

    it("should throw an error and not update state on failed login", async () => {
      mockStrapiLogin.mockRejectedValueOnce(new Error("Login failed"));

      await expect(
        useAuthStore.getState().login("test@example.com", "password"),
      ).rejects.toThrow("登入失敗");

      const { isAuthenticated, user } = useAuthStore.getState();
      expect(isAuthenticated).toBe(false);
      expect(user).toBeNull();
      expect(mockCookiesSet).not.toHaveBeenCalled();
    });
  });

  describe("logout action", () => {
    it("should set isAuthenticated to false and user to null", () => {
      // Simulate a logged-in state
      useAuthStore.setState({
        isAuthenticated: true,
        user: { id: "1", name: "test", email: "test@example.com" },
      });

      useAuthStore.getState().logout();

      const { isAuthenticated, user } = useAuthStore.getState();
      expect(isAuthenticated).toBe(false);
      expect(user).toBeNull();
      expect(mockStrapiLogout).toHaveBeenCalledTimes(1);
      expect(mockCookiesRemove).toHaveBeenCalledWith("auth_token");
      expect(mockCookiesRemove).toHaveBeenCalledWith("user");
    });
  });

  describe("checkAuth action", () => {
    const mockUserFromCookie = {
      id: "2",
      name: "cookieUser",
      email: "cookie@example.com",
      role: "admin",
    };

    it("should set isAuthenticated to true and update user if auth check is successful", () => {
      mockStrapiCheckAuth.mockReturnValueOnce(mockUserFromCookie);

      useAuthStore.getState().checkAuth();

      const { isAuthenticated, user } = useAuthStore.getState();
      expect(isAuthenticated).toBe(true);
      expect(user).toEqual(mockUserFromCookie);
      expect(mockStrapiCheckAuth).toHaveBeenCalledTimes(1);
    });

    it("should set isAuthenticated to false and user to null if auth check fails", () => {
      mockStrapiCheckAuth.mockReturnValueOnce(null);

      useAuthStore.getState().checkAuth();

      const { isAuthenticated, user } = useAuthStore.getState();
      expect(isAuthenticated).toBe(false);
      expect(user).toBeNull();
      expect(mockStrapiCheckAuth).toHaveBeenCalledTimes(1);
    });
  });
});
