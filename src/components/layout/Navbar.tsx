"use client";

import {
  Box,
  Flex,
  IconButton,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  Text,
  Avatar,
  useToast,
  useColorModeValue,
} from "@chakra-ui/react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import Image from "next/image";

export function Navbar() {
  const router = useRouter();
  const toast = useToast();
  const { user, logout } = useAuthStore();
  const activeColor = useColorModeValue("brand.600", "brand.200");

  const handleLogout = () => {
    logout();
    toast({
      title: "已登出",
      status: "success",
      duration: 2000,
    });
    router.push("/login");
  };

  return (
    <Box
      as="header"
      px="4"
      py="2"
      borderBottom="1px"
      borderColor="gray.200"
      shadow="sm"
      bgGradient="linear(to-r, brand.500, brand.400)"
    >
      <Flex justify="space-between" align="center" h="12">
        {/* 左側：Logo 與標題 */}
        <Flex align="center" h="100%">
          {/* Logo，與 Navbar 同高 */}
          <Box h="12" w="auto" mr={3} display="flex" alignItems="center">
            <Image
              src="/images/brand-logo.png"
              alt="WanderTour Logo"
              height={48}
              width={120}
              style={{
                height: "48px",
                width: "auto",
                objectFit: "contain",
                display: "block",
              }}
              priority
            />
          </Box>
          {/* 標題文字 */}
          <Text
            fontSize="2xl"
            fontWeight="bold"
            color="white"
            letterSpacing="wider"
            userSelect="none"
          >
            行程報價系統
          </Text>
        </Flex>

        {/* 右側：使用者選單 */}
        <Menu>
          <MenuButton
            as={IconButton}
            icon={<Avatar size="sm" name={user?.name || "使用者"} />}
            variant="ghost"
            aria-label="使用者選單"
            _hover={{ bg: "whiteAlpha.200" }}
            _active={{ bg: "whiteAlpha.300" }}
          />
          <MenuList>
            <Text px="3" py="2" fontSize="sm" color="gray.500">
              {user?.email}
            </Text>
            <MenuItem onClick={() => router.push("/profile")}>
              個人資料
            </MenuItem>
            <MenuItem onClick={() => router.push("/settings")}>設定</MenuItem>
            <MenuItem onClick={handleLogout} color="red.500">
              登出
            </MenuItem>
          </MenuList>
        </Menu>
      </Flex>
    </Box>
  );
}
