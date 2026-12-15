import { renderHook } from "@testing-library/react";
import Cookies from "js-cookie";
import { useUser } from "../useUser";

// Mock 'js-cookie'
jest.mock("js-cookie", () => ({
  get: jest.fn(),
}));

describe("useUser Hook", () => {
  afterEach(() => {
    // Clear all mocks after each test
    jest.clearAllMocks();
  });

  it("should return null user and isAdmin false when no user cookie is set", () => {
    (Cookies.get as jest.Mock).mockReturnValue(undefined);
    const { result } = renderHook(() => useUser());

    expect(result.current.user).toBeNull();
    expect(result.current.isAdmin).toBe(false);
    expect(Cookies.get).toHaveBeenCalledWith("user");
  });

  it("should return null user and isAdmin false when user cookie is invalid JSON", () => {
    (Cookies.get as jest.Mock).mockReturnValue("invalid json");
    const { result } = renderHook(() => useUser());

    expect(result.current.user).toBeNull();
    expect(result.current.isAdmin).toBe(false);
  });

  it("should return user and isAdmin false when user is not an admin", () => {
    const mockUser = { name: "Test User", group: "user" };
    (Cookies.get as jest.Mock).mockReturnValue(JSON.stringify(mockUser));
    const { result } = renderHook(() => useUser());

    expect(result.current.user).toEqual(mockUser);
    expect(result.current.isAdmin).toBe(false);
  });

  it("should return user and isAdmin true when user is an admin", () => {
    const mockUser = { name: "Admin User", group: "admins" };
    (Cookies.get as jest.Mock).mockReturnValue(JSON.stringify(mockUser));
    const { result } = renderHook(() => useUser());

    expect(result.current.user).toEqual(mockUser);
    expect(result.current.isAdmin).toBe(true);
  });
});
