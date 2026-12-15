// 在所有 import 語句之前或緊隨其後
jest.mock("next/server", () => ({
  NextResponse: {
    next: jest.fn(() => {
      const headers = new Headers();
      // 如果 middleware 的回傳值被進一步操作，可能還需要 mock 其他 Response 屬性
      return {
        status: 200, // NextResponse.next() 預設是 200
        headers: headers,
        // 其他需要的屬性，例如 ok: true
        ok: true,
        json: jest.fn(async () => ({})),
        text: jest.fn(async () => ""),
        blob: jest.fn(async () => new Blob()),
        formData: jest.fn(async () => new FormData()),
        arrayBuffer: jest.fn(async () => new ArrayBuffer(0)),
      };
    }),
    redirect: jest.fn((url: URL | string) => {
      const headers = new Headers();
      const urlString = typeof url === "string" ? url : url.toString();
      headers.set("location", urlString);
      return {
        url: urlString,
        status: 307, // middleware 中實際使用的狀態碼或 Next 預設
        headers: headers,
        // 其他需要的屬性
        ok: false, // 通常 redirect 回應的 ok 是 false
        json: jest.fn(async () => ({})),
        text: jest.fn(async () => ""),
        blob: jest.fn(async () => new Blob()),
        formData: jest.fn(async () => new FormData()),
        arrayBuffer: jest.fn(async () => new ArrayBuffer(0)),
      };
    }),
  },
  NextRequest: jest.fn((input) => ({
    url:
      input instanceof URL
        ? input.toString()
        : new URL(input, "http://localhost").toString(),
    nextUrl: input instanceof URL ? input : new URL(input, "http://localhost"),
    cookies: {
      get: jest.fn((name) => {
        // 根據測試案例返回 mock cookie
        if (name === "auth_token" && (global as any).mockAuthToken) {
          return { value: (global as any).mockAuthToken };
        }
        if (name === "user" && (global as any).mockUser) {
          return { value: JSON.stringify((global as any).mockUser) };
        }
        return undefined;
      }),
      set: jest.fn(), // Mock set if needed by tests
      // 如果需要，可以 mock 其他 cookie 方法
    },
    // 如果 middleware 中使用了 request.headers，也需要 mock
    headers: new Headers(), // Mock request headers
  })),
}));
import { NextRequest, NextResponse } from "next/server"; // NextResponse 引入是為了類型檢查，但實際使用 mock
import { middleware } from "./middleware"; // 假設 middleware.ts 與測試檔案在同一層級或已設定路徑別名

describe("Middleware", () => {
  const createMockRequest = (
    pathname: string,
    cookies: Record<string, string> = {},
  ): NextRequest => {
    const url = new URL(`http://localhost:3000${pathname}`);
    // 使用 mock 的 NextRequest
    const request = new (jest.requireMock("next/server").NextRequest)(url);

    // 手動設定 mock cookies 的 get 方法
    const cookieStore = new Map<string, { value: string }>();
    for (const [name, value] of Object.entries(cookies)) {
      cookieStore.set(name, { value });
    }
    request.cookies.get = jest.fn((name: string) => cookieStore.get(name));

    return request;
  };

  // 在每次測試前清除 mock 的呼叫歷史
  beforeEach(() => {
    const { NextResponse: MockedNextResponse } =
      jest.requireMock("next/server");
    MockedNextResponse.next.mockClear();
    MockedNextResponse.redirect.mockClear();
  });

  describe("Public Routes", () => {
    it("should allow access to /login", () => {
      const request = createMockRequest("/login");
      const response = middleware(request);
      expect(response.status).toBe(200); // NextResponse.next() 預設是 200
      // 檢查是否沒有重定向
      expect(response.headers.get("location")).toBeNull();
    });

    it("should allow access to /register", () => {
      const request = createMockRequest("/register");
      const response = middleware(request);
      expect(response.status).toBe(200);
      expect(response.headers.get("location")).toBeNull();
    });

    it("should allow access to /view-itinerary/some-id", () => {
      const request = createMockRequest("/view-itinerary/some-id");
      const response = middleware(request);
      expect(response.status).toBe(200);
      expect(response.headers.get("location")).toBeNull();
    });

    it("should allow access to /view-itinerary (exact path)", () => {
      const request = createMockRequest("/view-itinerary");
      const response = middleware(request);
      expect(response.status).toBe(200);
      expect(response.headers.get("location")).toBeNull();
    });
  });

  describe("Protected Routes", () => {
    it("should redirect to /login if not authenticated for /dashboard", () => {
      const request = createMockRequest("/dashboard");
      const response = middleware(request);
      expect(response.status).toBe(307); // NextResponse.redirect() 預設是 307
      expect(response.headers.get("location")).toBe(
        "http://localhost:3000/login",
      );
    });

    it("should redirect to /login if only auth_token is present for /profile", () => {
      const request = createMockRequest("/profile", {
        auth_token: "fake-token",
      });
      const response = middleware(request);
      expect(response.status).toBe(307);
      expect(response.headers.get("location")).toBe(
        "http://localhost:3000/login",
      );
    });

    it("should redirect to /login if only user is present for /settings", () => {
      const request = createMockRequest("/settings", { user: "fake-user" });
      const response = middleware(request);
      expect(response.status).toBe(307);
      expect(response.headers.get("location")).toBe(
        "http://localhost:3000/login",
      );
    });

    it("should allow access to /dashboard if authenticated", () => {
      const request = createMockRequest("/dashboard", {
        auth_token: "fake-token",
        user: "fake-user",
      });
      const response = middleware(request);
      expect(response.status).toBe(200);
      expect(response.headers.get("location")).toBeNull();
    });

    it("should allow access to / if authenticated", () => {
      const request = createMockRequest("/", {
        auth_token: "fake-token",
        user: "fake-user",
      });
      const response = middleware(request);
      expect(response.status).toBe(200);
      expect(response.headers.get("location")).toBeNull();
    });

    it("should redirect to /login for / if not authenticated", () => {
      const request = createMockRequest("/");
      const response = middleware(request);
      expect(response.status).toBe(307);
      expect(response.headers.get("location")).toBe(
        "http://localhost:3000/login",
      );
    });
  });
});
