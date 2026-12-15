"use client";

import {
  Box,
  VStack,
  HStack,
  Card,
  CardBody,
  CardHeader,
  Heading,
  Text,
  SimpleGrid,
  Skeleton,
  Icon,
  Button,
  Divider,
  Avatar,
  Badge,
  useColorModeValue,
  useToast,
} from "@chakra-ui/react";
import {
  FaPlane,
  FaClock,
  FaCheckCircle,
  FaDollarSign,
  FaArrowUp,
  FaArrowDown,
  FaEdit,
  // 移除已在 theme 中管理的圖標
  // FaClipboardList,
  // FaFlag,
  // FaUser,
  // FaBuilding,
} from "react-icons/fa";
import { useEffect, useMemo } from "react";
import { useItineraryStore } from "@/store/itineraryStore";
import { useAuthStore } from "@/store/authStore";
import { useRouter } from "next/navigation";
import DateCard from "@/components/common/DateCard";
import {
  getOrderStatusConfigWithIcon,
  getQuotationTypeConfigWithIcon,
} from "@/styles";

export default function DashboardPage(): JSX.Element {
  const router = useRouter();
  // 僅保留必要 store hooks
  const {
    itineraries,
    isLoading: itineraryLoading,
    fetchItineraries,
  } = useItineraryStore();
  const { user } = useAuthStore();

  // Chakra UI 顏色與提示
  const bgColor = useColorModeValue("gray.50", "gray.900");
  const cardBg = useColorModeValue("white", "gray.800");
  const borderColor = useColorModeValue("gray.200", "gray.700");
  const textSecondary = useColorModeValue("gray.600", "gray.400");
  const activityHoverBg = useColorModeValue("gray.50", "gray.700");
  const toast = useToast();

  // 在組件掛載時獲取數據
  useEffect(() => {
    fetchItineraries();
  }, [fetchItineraries]);

  // 計算統計數據
  const stats = useMemo(() => {
    if (!itineraries.length) {
      return {
        total: 0,
        inProgress: 0,
        completed: 0,
        published: 0,
        draft: 0,
        booked: 0,
        closed: 0,
        directQuotes: 0,
        wholesaleQuotes: 0,
        totalRevenue: 0,
        avgOrderValue: 0,
      };
    }

    const total = itineraries.length;
    const inProgress = itineraries.filter(
      (i) => i.orderStatus === "published",
    ).length;
    const completed = itineraries.filter(
      (i) => i.orderStatus === "closed",
    ).length;
    const published = itineraries.filter(
      (i) => i.orderStatus === "published",
    ).length;
    const draft = itineraries.filter((i) => i.orderStatus === "draft").length;
    const booked = itineraries.filter((i) => i.orderStatus === "booked").length;
    const closed = itineraries.filter((i) => i.orderStatus === "closed").length;
    const directQuotes = itineraries.filter(
      (i) => i.quotationType === "direct",
    ).length;
    const wholesaleQuotes = itineraries.filter(
      (i) => i.quotationType === "wholesale",
    ).length;

    const totalRevenue = itineraries
      .filter((i) => i.orderStatus === "booked" || i.orderStatus === "closed")
      .reduce((sum, i) => sum + (i.sellingPrice || 0), 0);

    const avgOrderValue =
      totalRevenue > 0 ? totalRevenue / (booked + closed) : 0;

    return {
      total,
      inProgress,
      completed,
      published,
      draft,
      booked,
      closed,
      directQuotes,
      wholesaleQuotes,
      totalRevenue,
      avgOrderValue,
    };
  }, [itineraries]);

  // 統計卡片配置
  const dashboardStats = [
    {
      label: "總行程數",
      number: stats.total.toString(),
      helpText: `草稿 ${stats.draft} 個 • 已發布 ${stats.published} 個`,
      icon: FaPlane,
      color: "blue",
      trend:
        stats.total > 0
          ? "+" + Math.round((stats.published / stats.total) * 100) + "%"
          : "0%",
      isIncrease: stats.published > stats.draft,
    },
    {
      label: "進行中行程",
      number: (stats.published + stats.booked).toString(),
      helpText: `已發布 ${stats.published} • 已下訂 ${stats.booked}`,
      icon: FaClock,
      color: "orange",
      trend:
        stats.booked > 0
          ? "+" + Math.round((stats.booked / stats.total) * 100) + "%"
          : "0%",
      isIncrease: stats.booked > 0,
    },
    {
      label: "已完成行程",
      number: stats.closed.toString(),
      helpText:
        stats.total > 0
          ? `完成率 ${Math.round((stats.closed / stats.total) * 100)}%`
          : "暫無數據",
      icon: FaCheckCircle,
      color: "green",
      trend:
        stats.total > 0
          ? Math.round((stats.closed / stats.total) * 100) + "%"
          : "0%",
      isIncrease: stats.closed > 0,
    },
    {
      label: "營業額",
      number:
        stats.totalRevenue > 0
          ? "¥" + stats.totalRevenue.toLocaleString()
          : "¥0",
      helpText:
        stats.avgOrderValue > 0
          ? `平均 ¥${Math.round(stats.avgOrderValue).toLocaleString()}`
          : "暫無收入",
      icon: FaDollarSign,
      color: "purple",
      trend:
        stats.totalRevenue > 0
          ? "+" + Math.round(stats.avgOrderValue / 1000) + "K"
          : "0",
      isIncrease: stats.totalRevenue > 0,
    },
  ];

  // 近期活動（基於真實行程數據）
  const recentActivities = useMemo(() => {
    return itineraries
      .sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      )
      .slice(0, 6)
      .map((itinerary) => ({
        id: itinerary.documentId,
        title: itinerary.name,
        action: getActionByStatus(itinerary.orderStatus),
        time: getRelativeTime(itinerary.updatedAt),
        status: itinerary.orderStatus,
        client: itinerary.contactName,
        quotationType: itinerary.quotationType,
        departureDate: itinerary.departureDate,
      }));
  }, [itineraries]);

  // 根據狀態獲取操作描述
  function getActionByStatus(status: string): string {
    const actions = {
      draft: "草稿編輯中",
      published: "已發布報價",
      booked: "客戶已下訂",
      closed: "行程已完成",
    };
    return actions[status as keyof typeof actions] || "未知狀態";
  }

  // 獲取相對時間
  function getRelativeTime(dateString: string): string {
    const now = new Date();
    const date = new Date(dateString);
    const diffInHours = Math.floor(
      (now.getTime() - date.getTime()) / (1000 * 60 * 60),
    );

    if (diffInHours < 1) return "剛剛";
    if (diffInHours < 24) return `${diffInHours} 小時前`;
    if (diffInHours < 48) return "1 天前";
    return `${Math.floor(diffInHours / 24)} 天前`;
  }

  // 處理快速操作
  const handleQuickAction = (action: string): void => {
    switch (action) {
      case "create":
        router.push("/itineraries/new");
        break;
      case "attractions":
        router.push("/items/attractions");
        break;
      case "calendar":
        toast({
          title: "功能開發中",
          description: "行事曆功能即將推出",
          status: "info",
          duration: 3000,
        });
        break;
      case "reports":
        toast({
          title: "功能開發中",
          description: "財務報告功能即將推出",
          status: "info",
          duration: 3000,
        });
        break;
      default:
        break;
    }
  };

  return (
    <Box bg={bgColor} minH="100vh" p={6}>
      <VStack spacing={8} align="stretch">
        {/* 頁面標題 */}
        <Box>
          <Heading size="xl" mb={2} color="gray.800">
            儀表板總覽
          </Heading>
          <Text color={textSecondary} fontSize="lg">
            歡迎回來，{user?.name || "用戶"}！以下是您的業務概況
          </Text>
        </Box>

        {/* 統計卡片 */}
        <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} spacing={6}>
          {dashboardStats.map((stat, index) => (
            <Card
              key={index}
              bg={cardBg}
              shadow="lg"
              borderRadius="xl"
              borderWidth="1px"
              borderColor={borderColor}
              transition="all 0.3s"
              _hover={{
                shadow: "xl",
                transform: "translateY(-2px)",
                borderColor: `${stat.color}.300`,
              }}
            >
              <CardBody p={6}>
                {itineraryLoading ? (
                  <VStack spacing={4}>
                    <Skeleton height="40px" width="40px" borderRadius="xl" />
                    <Skeleton height="20px" width="full" />
                    <Skeleton height="32px" width="60px" />
                    <Skeleton height="14px" width="full" />
                  </VStack>
                ) : (
                  <VStack spacing={4} align="stretch">
                    {/* 圖標和趨勢 */}
                    <HStack justify="space-between" align="start">
                      <Box
                        p={3}
                        bg={`${stat.color}.100`}
                        borderRadius="xl"
                        display="inline-flex"
                      >
                        <Icon
                          as={stat.icon}
                          color={`${stat.color}.500`}
                          boxSize={6}
                        />
                      </Box>
                      <HStack spacing={1} align="center">
                        <Icon
                          as={stat.isIncrease ? FaArrowUp : FaArrowDown}
                          color={stat.isIncrease ? "green.500" : "red.500"}
                          boxSize={3}
                        />
                        <Text
                          fontSize="sm"
                          fontWeight="bold"
                          color={stat.isIncrease ? "green.500" : "red.500"}
                        >
                          {stat.trend}
                        </Text>
                      </HStack>
                    </HStack>

                    {/* 統計數據 */}
                    <VStack align="start" spacing={1}>
                      <Text
                        fontSize="sm"
                        color={textSecondary}
                        fontWeight="medium"
                      >
                        {stat.label}
                      </Text>
                      <Text
                        fontSize="3xl"
                        fontWeight="bold"
                        color={`${stat.color}.500`}
                      >
                        {stat.number}
                      </Text>
                      <Text fontSize="xs" color={textSecondary}>
                        {stat.helpText}
                      </Text>
                    </VStack>
                  </VStack>
                )}
              </CardBody>
            </Card>
          ))}
        </SimpleGrid>

        {/* 主要內容區域 */}
        <SimpleGrid columns={{ base: 1, lg: 3 }} spacing={8}>
          {/* 近期活動 */}
          <Card
            bg={cardBg}
            shadow="lg"
            borderRadius="xl"
            borderWidth="1px"
            borderColor={borderColor}
            gridColumn={{ base: 1, lg: "span 2" }}
          >
            <CardHeader pb={3}>
              <HStack justify="space-between" align="center">
                <HStack spacing={3}>
                  <Icon as={FaClock} color="blue.500" boxSize={5} />
                  <Heading size="md">近期活動</Heading>
                </HStack>
                <Button
                  size="sm"
                  variant="ghost"
                  colorScheme="blue"
                  onClick={() => router.push("/itineraries")}
                >
                  查看全部
                </Button>
              </HStack>
            </CardHeader>
            <CardBody pt={0}>
              {itineraryLoading ? (
                <VStack spacing={4}>
                  {[...Array(4)].map((_, i) => (
                    <HStack key={i} spacing={4} w="full">
                      <Skeleton boxSize="40px" borderRadius="full" />
                      <VStack align="start" spacing={1} flex={1}>
                        <Skeleton height="16px" width="60%" />
                        <Skeleton height="12px" width="80%" />
                      </VStack>
                      <Skeleton
                        height="20px"
                        width="60px"
                        borderRadius="full"
                      />
                    </HStack>
                  ))}
                </VStack>
              ) : recentActivities.length > 0 ? (
                <VStack spacing={4} align="stretch">
                  {recentActivities.map((activity, index) => (
                    <Box key={activity.id}>
                      <Box
                        p={3}
                        borderRadius="lg"
                        cursor="pointer"
                        transition="all 0.2s"
                        _hover={{
                          bg: activityHoverBg,
                          transform: "translateX(4px)",
                        }}
                        onClick={() =>
                          router.push(`/itineraries/${activity.id}`)
                        }
                      >
                        <HStack spacing={4} align="start">
                          <DateCard
                            dateString={activity.departureDate}
                            size="sm"
                            colorScheme="blue"
                          />
                          <VStack align="start" spacing={1} flex={1}>
                            <HStack
                              justify="space-between"
                              w="full"
                              align="start"
                            >
                              <VStack align="start" spacing={1}>
                                <Text fontWeight="bold" fontSize="sm">
                                  {activity.title}
                                </Text>
                                <HStack spacing={2}>
                                  <Badge
                                    colorScheme={
                                      getOrderStatusConfigWithIcon(
                                        activity.status,
                                      ).color
                                    }
                                    variant="subtle"
                                    borderRadius="full"
                                    px={2}
                                    py={1}
                                  >
                                    {
                                      getOrderStatusConfigWithIcon(
                                        activity.status,
                                      ).label
                                    }
                                  </Badge>
                                  <Badge
                                    colorScheme={
                                      getQuotationTypeConfigWithIcon(
                                        activity.quotationType,
                                      ).color
                                    }
                                    variant="outline"
                                    borderRadius="full"
                                    px={2}
                                    py={1}
                                  >
                                    {
                                      getQuotationTypeConfigWithIcon(
                                        activity.quotationType,
                                      ).label
                                    }
                                  </Badge>
                                </HStack>
                              </VStack>
                              <Icon as={FaEdit} color="gray.400" boxSize={3} />
                            </HStack>
                            <Text fontSize="xs" color={textSecondary}>
                              {activity.action} • {activity.client} •{" "}
                              {activity.time}
                            </Text>
                          </VStack>
                        </HStack>
                      </Box>
                      {index < recentActivities.length - 1 && (
                        <Divider mt={4} />
                      )}
                    </Box>
                  ))}
                </VStack>
              ) : (
                <VStack spacing={4} py={8}>
                  <Icon as={FaPlane} boxSize={12} color="gray.300" />
                  <Text color={textSecondary} textAlign="center">
                    尚無行程資料
                  </Text>
                  <Button
                    colorScheme="blue"
                    size="sm"
                    onClick={() => handleQuickAction("create")}
                  >
                    建立首個行程
                  </Button>
                </VStack>
              )}
            </CardBody>
          </Card>
        </SimpleGrid>
      </VStack>
    </Box>
  );
}
