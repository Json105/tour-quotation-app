import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// 不需要認證的路由
const publicRoutes = ["/login", "/register", "/view-itinerary"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 檢查是否為公開路由（包含動態路由）
  const isPublicRoute = publicRoutes.some((route) => {
    if (route === "/view-itinerary") {
      // 檢查是否為 /view-itinerary 開頭的路由（包含動態參數）
      return pathname.startsWith("/view-itinerary");
    }
    return pathname === route;
  });

  if (isPublicRoute) {
    return NextResponse.next();
  }

  // 檢查認證狀態
  const token = request.cookies.get("auth_token");
  const user = request.cookies.get("user");

  // 如果未認證，重定向到登入頁面
  if (!token || !user) {
    const loginUrl = new URL("/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

// 設定需要執行 middleware 的路由
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!api|_next/static|_next/image|favicon.ico|images).*)",
  ],
};
