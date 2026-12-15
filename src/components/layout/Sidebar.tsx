"use client";

import {
  Box,
  VStack,
  HStack,
  Link,
  Text,
  Icon,
  Collapse,
  Button,
  IconButton,
  useColorModeValue,
  Badge,
  Divider,
  Tooltip,
} from "@chakra-ui/react";
import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ChevronDownIcon, ChevronRightIcon } from "@chakra-ui/icons";
import {
  FaPlane,
  FaMapMarkerAlt,
  FaUtensils,
  FaHotel,
  FaCarSide,
  FaUsers,
  FaCog,
  FaHome,
} from "react-icons/fa";

// 側邊欄選單項目配置
const menuItems = [
  {
    name: "儀表板",
    path: "/",
    icon: FaHome,
    color: "teal.500",
    description: "總覽與統計",
  },
  {
    name: "行程管理",
    path: "/itineraries",
    icon: FaPlane,
    color: "blue.500",
    description: "管理旅遊行程",
  },
  {
    name: "項目管理",
    path: "/items",
    icon: FaCog,
    color: "purple.500",
    description: "管理系統項目",
    children: [
      {
        name: "景點管理",
        path: "/items/attractions",
        icon: FaMapMarkerAlt,
        color: "red.500",
      },
      {
        name: "餐食管理",
        path: "/items/meals",
        icon: FaUtensils,
        color: "orange.500",
      },
      {
        name: "飯店管理",
        path: "/items/hotels",
        icon: FaHotel,
        color: "green.500",
      },
      {
        name: "交通管理",
        path: "/items/transportations",
        icon: FaCarSide,
        color: "teal.500",
      },
    ],
  },
  {
    name: "客戶管理",
    path: "/customers",
    icon: FaUsers,
    color: "cyan.500",
    description: "管理客戶資料",
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const [isComponentsOpen, setIsComponentsOpen] = useState(true);

  // 顏色模式相關
  const bgColor = useColorModeValue("white", "gray.800");
  const borderColor = useColorModeValue("gray.200", "gray.700");
  const activeBg = useColorModeValue("blue.50", "blue.900");
  const activeColor = useColorModeValue("blue.600", "blue.200");
  const hoverBg = useColorModeValue("gray.50", "gray.700");
  const textColor = useColorModeValue("gray.700", "gray.300");
  const textSecondary = useColorModeValue("gray.500", "gray.400");
  const cardBg = useColorModeValue("gray.50", "gray.750");

  // 檢查是否為活動路徑
  const isActivePath = (path: string) => {
    if (path === "/") return pathname === "/";
    return pathname.startsWith(path);
  };

  // 主選單項目樣式
  const getMenuItemStyle = (isActive: boolean) => ({
    px: "5",
    py: "4",
    fontSize: "md",
    fontWeight: isActive ? "bold" : "medium",
    borderRadius: "xl",
    mx: "3",
    mb: "2",
    transition: "all 0.3s ease",
    position: "relative" as const,
    bg: isActive ? activeBg : "transparent",
    color: isActive ? activeColor : textColor,
    _hover: {
      bg: isActive ? activeBg : hoverBg,
      color: isActive ? activeColor : activeColor,
      transform: "translateX(4px)",
      shadow: "md",
    },
    _active: {
      transform: "translateX(2px)",
    },
  });

  // 子選單項目樣式
  const getSubMenuItemStyle = (isActive: boolean) => ({
    px: "4",
    py: "3",
    fontSize: "sm",
    fontWeight: isActive ? "bold" : "medium",
    borderRadius: "lg",
    mx: "3",
    ml: "6",
    mb: "1",
    transition: "all 0.2s ease",
    bg: isActive ? activeBg : "transparent",
    color: isActive ? activeColor : textSecondary,
    _hover: {
      bg: isActive ? activeBg : hoverBg,
      color: activeColor,
      transform: "translateX(3px)",
    },
  });

  return (
    <Box
      as="nav"
      bg={bgColor}
      w={{ base: "full", md: "80" }}
      h={{ base: "auto", md: "100vh" }}
      py="6"
      borderRight="1px"
      borderColor={borderColor}
      shadow="xl"
      position="relative"
      overflowY="auto"
    >
      {/* 選單項目 */}
      <VStack spacing="2" align="stretch" flex="1">
        {menuItems.map((item) => (
          <Box key={item.path}>
            {item.children ? (
              <>
                {/* 展開/收縮的父選單項目 */}
                <Button
                  variant="ghost"
                  w="full"
                  justifyContent="flex-start"
                  onClick={() => setIsComponentsOpen(!isComponentsOpen)}
                  rightIcon={
                    isComponentsOpen ? (
                      <ChevronDownIcon />
                    ) : (
                      <ChevronRightIcon />
                    )
                  }
                  leftIcon={<Icon as={item.icon} color={item.color} />}
                  {...getMenuItemStyle(pathname.startsWith(item.path))}
                >
                  <HStack spacing="3" flex="1" align="center">
                    <Text>{item.name}</Text>
                    {item.children && (
                      <Badge
                        colorScheme="gray"
                        size="sm"
                        variant="subtle"
                        borderRadius="full"
                      >
                        {item.children.length}
                      </Badge>
                    )}
                  </HStack>
                </Button>

                {/* 子選單項目 */}
                <Collapse in={isComponentsOpen} animateOpacity>
                  <VStack spacing="1" align="stretch" mt="1">
                    {item.children.map((child) => (
                      <Link
                        key={child.path}
                        as={NextLink}
                        href={child.path}
                        display="block"
                        {...getSubMenuItemStyle(isActivePath(child.path))}
                      >
                        <HStack spacing="3" align="center">
                          <Icon as={child.icon} color={child.color} />
                          <Text>{child.name}</Text>
                        </HStack>
                      </Link>
                    ))}
                  </VStack>
                </Collapse>
              </>
            ) : (
              /* 單一選單項目 */
              <Link
                as={NextLink}
                href={item.path}
                display="block"
                {...getMenuItemStyle(isActivePath(item.path))}
              >
                <HStack spacing="4" align="center">
                  <Icon as={item.icon} color={item.color} fontSize="lg" />
                  <VStack align="start" spacing="0" flex="1">
                    <Text>{item.name}</Text>
                    {item.description && (
                      <Text fontSize="xs" color={textSecondary}>
                        {item.description}
                      </Text>
                    )}
                  </VStack>
                </HStack>
              </Link>
            )}
          </Box>
        ))}
      </VStack>

      {/* 底部資訊區域 */}
      <Box mt="auto" pt="6">
        <Divider mb="4" />
        <VStack spacing="3" px="4">
          <Box
            bg={cardBg}
            p="4"
            borderRadius="xl"
            w="full"
            borderWidth="1px"
            borderColor={borderColor}
          >
            <VStack spacing="2" align="start">
              <Text fontSize="sm" fontWeight="bold" color={textSecondary}>
                系統狀態
              </Text>
              <HStack spacing="2" align="center">
                <Box w="3" h="3" bg="green.400" borderRadius="full" />
                <Text fontSize="sm" color={textColor}>
                  運行正常
                </Text>
              </HStack>
            </VStack>
          </Box>
        </VStack>
      </Box>
    </Box>
  );
}
