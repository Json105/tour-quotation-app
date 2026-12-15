import type { Metadata } from "next";
import { Providers } from "./providers";
import "./global.css";

// 網站元數據
export const metadata: Metadata = {
  title: "旅遊行程報價系統",
  description: "專業的旅遊行程規劃與報價系統",
};

// 根佈局組件
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-TW">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
