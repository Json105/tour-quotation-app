"use client";

import { Box, Spinner, Center } from "@chakra-ui/react";
import { Navbar } from "@/components/layout/Navbar";
import { Sidebar } from "@/components/layout/Sidebar";
import { useAuthStore } from "@/store/authStore";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

// 主要應用程式佈局
export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, checkAuth } = useAuthStore();
  const router = useRouter();
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    // 檢查認證狀態
    checkAuth();

    // 給一個短暫的時間讓認證狀態初始化
    const timer = setTimeout(() => {
      setIsInitializing(false);
    }, 100);

    return () => clearTimeout(timer);
  }, [checkAuth]);

  useEffect(() => {
    // 只有在初始化完成後才檢查認證狀態
    if (!isInitializing && !isAuthenticated) {
      router.push("/login");
    }
  }, [isAuthenticated, isInitializing, router]);

  // 如果還在初始化或未認證，顯示載入畫面
  if (isInitializing) {
    return (
      <Center minH="80vh" bg="gray.50">
        <Spinner size="xl" color="brand.500" thickness="4px" />
      </Center>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <Box
      minH="80vh"
      bg="gray.50"
      display="flex"
      flexDirection="column"
      overflow="hidden"
    >
      <Navbar />
      <Box display="flex" flex="1" overflow="hidden">
        <Sidebar />
        <Box flex="1" p="6" overflow="auto">
          {children}
        </Box>
      </Box>
    </Box>
  );
}
