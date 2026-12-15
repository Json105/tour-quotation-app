import React from "react";
import {
  Box,
  VStack,
  HStack,
  Text,
  Badge,
  Card,
  CardBody,
  IconButton,
  useColorModeValue,
  Tooltip,
  Grid,
  GridItem,
  Center,
  Button,
  Flex,
  Spacer,
  Icon,
  Divider,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  useBreakpointValue,
} from "@chakra-ui/react";
import {
  EditIcon,
  DeleteIcon,
  ChevronDownIcon,
  ExternalLinkIcon,
} from "@chakra-ui/icons";
import {
  FaCalendarAlt,
  FaClock,
  FaUsers,
  FaEllipsisV,
  FaUser,
  FaPlane,
  FaHotel,
  FaUtensils,
  FaLink,
  FaShareAlt,
} from "react-icons/fa";
import { Itinerary } from "@/types/models/itinerary";
import { StatusBadgeGroup } from "@/components/common/StatusBadge";
import DateCard from "@/components/common/DateCard";

interface ModernItineraryTableProps {
  itineraries: Itinerary[];
  search: string;
  orderStatus: string;
  onEdit: (itinerary: Itinerary) => void;
  onDelete: (itinerary: Itinerary) => void;
  canDeleteItinerary?: (orderStatus: string) => boolean;
}

// 格式化日期函數
const formatDate = (dateString: string) => {
  if (!dateString) return "N/A";
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    return date.toLocaleDateString("zh-TW", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
  } catch (error) {
    return dateString;
  }
};

// 格式化日期為簡短版本 (月/日)
const formatDateShort = (dateString: string) => {
  if (!dateString) return "N/A";
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "N/A";
    return date.toLocaleDateString("zh-TW", {
      month: "2-digit",
      day: "2-digit",
    });
  } catch (error) {
    return "N/A";
  }
};

export default function ModernItineraryTable({
  itineraries,
  search,
  orderStatus,
  onEdit,
  onDelete,
  canDeleteItinerary,
}: ModernItineraryTableProps) {
  // 主題色彩配置
  const cardBg = useColorModeValue("white", "gray.800");
  const borderColor = useColorModeValue("gray.200", "gray.600");
  const hoverBg = useColorModeValue("gray.50", "gray.700");
  const textSecondary = useColorModeValue("gray.600", "gray.400");

  // 響應式配置
  const isMobile = useBreakpointValue({ base: true, md: false });

  // 公開連結處理
  const handlePublicLink = (itinerary: Itinerary, e: React.MouseEvent) => {
    e.stopPropagation();
    // 根據行程 ID 生成公開連結
    const publicUrl = `/view-itinerary/${itinerary.documentId}`;
    window.open(publicUrl, "_blank");
  };

  // 判斷是否顯示公開連結按鈕 (只有已發布的行程才顯示)
  const shouldShowPublicLink = (itinerary: Itinerary) => {
    return (
      itinerary.orderStatus === "published" ||
      itinerary.orderStatus === "booked"
    );
  };

  // 空狀態處理
  if (itineraries.length === 0) {
    return (
      <Center py={16} flexDirection="column">
        <Box mb={4} fontSize="4xl">
          📋
        </Box>
        <Text fontSize="xl" color="gray.500" mb={2} fontWeight="bold">
          {search || orderStatus ? "沒有找到符合條件的行程" : "尚無行程資料"}
        </Text>
        <Text
          fontSize="md"
          color={textSecondary}
          textAlign="center"
          maxW="400px"
        >
          {search || orderStatus
            ? "請嘗試調整搜尋或篩選條件，或建立新的行程"
            : "開始建立您的第一個行程，管理旅遊規劃變得更簡單"}
        </Text>
        {!search && !orderStatus && (
          <Button
            colorScheme="blue"
            size="lg"
            mt={6}
            leftIcon={<Icon as={FaPlane} />}
          >
            建立首個行程
          </Button>
        )}
      </Center>
    );
  }

  // 桌面版卡片組件
  const DesktopCard = ({ itinerary }: { itinerary: Itinerary }) => {
    // 處理卡片點擊事件
    const handleCardClick = (e: React.MouseEvent) => {
      // 如果點擊的是操作按鈕區域，不觸發編輯
      const target = e.target as HTMLElement;
      if (target.closest("[data-ignore-card-click]")) {
        return;
      }
      onEdit(itinerary);
    };

    return (
      <Card
        bg={cardBg}
        shadow="md"
        borderRadius="xl"
        borderWidth="1px"
        borderColor={borderColor}
        transition="all 0.3s"
        cursor="pointer"
        _hover={{
          shadow: "xl",
          transform: "translateY(-2px)",
          borderColor: "blue.300",
        }}
        onClick={handleCardClick}
      >
        <CardBody p={6}>
          <Grid templateColumns="1fr auto" gap={4} alignItems="start">
            {/* 主要內容區域 */}
            <VStack align="start" spacing={4}>
              {/* 標題行 */}
              <HStack spacing={3} w="full" align="start">
                <DateCard
                  dateString={itinerary.departureDate}
                  size="md"
                  colorScheme="blue"
                />
                <VStack align="start" spacing={1} flex={1}>
                  <Text
                    fontSize="lg"
                    fontWeight="bold"
                    color="gray.800"
                    noOfLines={1}
                  >
                    {itinerary.name}
                  </Text>
                  {itinerary.subtitle && (
                    <Text fontSize="sm" color={textSecondary} noOfLines={1}>
                      {itinerary.subtitle}
                    </Text>
                  )}
                </VStack>

                {/* 狀態標籤 */}
                <StatusBadgeGroup
                  orderStatus={itinerary.orderStatus}
                  quotationType={itinerary.quotationType}
                  direction="vertical"
                  spacing={2}
                  size="md"
                />
              </HStack>

              {/* 詳細資訊行 */}
              <Grid
                templateColumns="repeat(auto-fit, minmax(120px, 1fr))"
                gap={4}
                w="full"
              >
                <HStack spacing={2}>
                  <Icon as={FaUser} color="orange.500" />
                  <VStack align="start" spacing={0}>
                    <Text fontSize="xs" color={textSecondary}>
                      {itinerary.customer ? "客戶" : "聯絡人"}
                    </Text>
                    <Text fontSize="sm" fontWeight="medium" noOfLines={1}>
                      {itinerary.customer?.name || itinerary.contactName}
                    </Text>
                  </VStack>
                </HStack>

                <HStack spacing={2}>
                  <Icon as={FaCalendarAlt} color="blue.500" />
                  <VStack align="start" spacing={0}>
                    <Text fontSize="xs" color={textSecondary}>
                      出發日期
                    </Text>
                    <Text fontSize="sm" fontWeight="medium">
                      {formatDate(itinerary.departureDate)}
                    </Text>
                  </VStack>
                </HStack>

                <HStack spacing={2}>
                  <Icon as={FaClock} color="green.500" />
                  <VStack align="start" spacing={0}>
                    <Text fontSize="xs" color={textSecondary}>
                      行程天數
                    </Text>
                    <Text fontSize="sm" fontWeight="medium">
                      {itinerary.duration} 天
                    </Text>
                  </VStack>
                </HStack>

                <HStack spacing={2}>
                  <Icon as={FaUsers} color="purple.500" />
                  <VStack align="start" spacing={0}>
                    <Text fontSize="xs" color={textSecondary}>
                      旅客人數
                    </Text>
                    <Text fontSize="sm" fontWeight="medium">
                      {itinerary.numberOfTravelers} 人
                    </Text>
                  </VStack>
                </HStack>
              </Grid>
            </VStack>

            {/* 操作按鈕區域 */}
            <VStack spacing={2} data-ignore-card-click>
              {/* 公開連結按鈕 */}
              {shouldShowPublicLink(itinerary) && (
                <Tooltip label="開啟公開連結" placement="left">
                  <IconButton
                    aria-label="公開連結"
                    icon={<Icon as={FaShareAlt} />}
                    colorScheme="green"
                    variant="ghost"
                    size="sm"
                    onClick={(e) => handlePublicLink(itinerary, e)}
                  />
                </Tooltip>
              )}

              <Menu>
                <MenuButton
                  as={IconButton}
                  icon={<Icon as={FaEllipsisV} />}
                  variant="ghost"
                  size="sm"
                />
                <MenuList>
                  <MenuItem
                    icon={<EditIcon />}
                    onClick={() => onEdit(itinerary)}
                  >
                    編輯行程
                  </MenuItem>
                  {canDeleteItinerary?.(itinerary.orderStatus) && (
                    <>
                      <Divider />
                      <MenuItem
                        icon={<DeleteIcon />}
                        color="red.500"
                        onClick={() => onDelete(itinerary)}
                      >
                        刪除行程
                      </MenuItem>
                    </>
                  )}
                </MenuList>
              </Menu>
            </VStack>
          </Grid>
        </CardBody>
      </Card>
    );
  };

  // 移動版卡片組件
  const MobileCard = ({ itinerary }: { itinerary: Itinerary }) => {
    // 處理卡片點擊事件
    const handleCardClick = (e: React.MouseEvent) => {
      // 如果點擊的是操作按鈕區域，不觸發編輯
      const target = e.target as HTMLElement;
      if (target.closest("[data-ignore-card-click]")) {
        return;
      }
      onEdit(itinerary);
    };

    return (
      <Card
        bg={cardBg}
        shadow="md"
        borderRadius="lg"
        borderWidth="1px"
        borderColor={borderColor}
        cursor="pointer"
        _hover={{ shadow: "lg" }}
        onClick={handleCardClick}
      >
        <CardBody p={4}>
          <VStack spacing={3} align="stretch">
            {/* 標題和狀態 */}
            <HStack justify="space-between" align="start">
              <HStack spacing={3} flex={1}>
                <DateCard
                  dateString={itinerary.departureDate}
                  size="sm"
                  colorScheme="blue"
                />
                <VStack align="start" spacing={1} flex={1}>
                  <Text fontSize="md" fontWeight="bold" noOfLines={2}>
                    {itinerary.name}
                  </Text>
                  <StatusBadgeGroup
                    orderStatus={itinerary.orderStatus}
                    quotationType={itinerary.quotationType}
                    direction="horizontal"
                    spacing={2}
                    size="sm"
                  />
                </VStack>
              </HStack>

              <HStack spacing={1} data-ignore-card-click>
                {/* 公開連結按鈕 */}
                {shouldShowPublicLink(itinerary) && (
                  <IconButton
                    aria-label="公開連結"
                    icon={<FaShareAlt />}
                    colorScheme="green"
                    variant="ghost"
                    size="sm"
                    onClick={(e) => handlePublicLink(itinerary, e)}
                  />
                )}

                <Menu>
                  <MenuButton
                    as={IconButton}
                    icon={<FaEllipsisV />}
                    variant="ghost"
                    size="sm"
                  />
                  <MenuList>
                    <MenuItem
                      icon={<EditIcon />}
                      onClick={() => onEdit(itinerary)}
                    >
                      編輯
                    </MenuItem>
                    {canDeleteItinerary?.(itinerary.orderStatus) && (
                      <MenuItem
                        icon={<DeleteIcon />}
                        color="red.500"
                        onClick={() => onDelete(itinerary)}
                      >
                        刪除
                      </MenuItem>
                    )}
                  </MenuList>
                </Menu>
              </HStack>
            </HStack>

            {/* 詳細資訊 */}
            <Grid templateColumns="repeat(2, 1fr)" gap={2}>
              <HStack spacing={2}>
                <Icon as={FaClock} color="green.500" />
                <Text fontSize="xs">{itinerary.duration} 天</Text>
              </HStack>
              <HStack spacing={2}>
                <Icon as={FaUsers} color="purple.500" />
                <Text fontSize="xs">{itinerary.numberOfTravelers} 人</Text>
              </HStack>
              <HStack spacing={2}>
                <Icon as={FaUser} color="orange.500" />
                <Text fontSize="xs" noOfLines={1}>
                  {itinerary.customer?.name || itinerary.contactName}
                </Text>
              </HStack>
            </Grid>
          </VStack>
        </CardBody>
      </Card>
    );
  };

  return (
    <VStack spacing={4} align="stretch">
      {itineraries.map((itinerary) => (
        <Box key={itinerary.id}>
          {isMobile ? (
            <MobileCard itinerary={itinerary} />
          ) : (
            <DesktopCard itinerary={itinerary} />
          )}
        </Box>
      ))}
    </VStack>
  );
}
