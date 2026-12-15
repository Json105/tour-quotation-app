"use client";

import { useEffect, use, useState } from "react";
// 改用 Chakra UI 的 Image
import {
  Box,
  VStack,
  Heading,
  Text,
  Divider,
  Spinner,
  Center,
  Grid,
  Button,
  Badge,
  Icon,
  useColorModeValue,
  HStack,
  Flex,
  Link,
  Image,
  UnorderedList,
  OrderedList,
  ListItem,
} from "@chakra-ui/react";
import {
  FaMapMarkerAlt,
  FaUtensils,
  FaHotel,
  FaBed,
  FaCoffee,
  FaExternalLinkAlt,
  FaInfoCircle,
  FaTag,
} from "react-icons/fa";
import ReactMarkdown from "react-markdown";
import { getPublicItinerary } from "@/services/strapi/itinerary";
import { Itinerary, DailyItinerary } from "@/types/models/itinerary";
import { useItinerary } from "@/hooks/useItinerary";
import QuotationHeroCard from "@/components/itineraries/QuotationHeroCard";
import MarkdownRenderer from "@/components/common/MarkdownRenderer";

interface PublicItineraryPageProps {
  params: Promise<{ id: string }>;
}

// 設計系統：統一的字體大小和間距
const designSystem = {
  fontSize: {
    mainTitle: "36px", // 主標題
    sectionTitle: "28px", // 區塊標題
    subTitle: "22px", // 小標題
    body: "18px", // 正文
    caption: "16px", // 輔助文字
  },
  spacing: {
    section: 12, // 區塊間距
    element: 6, // 元素間距
    content: 4, // 內容間距
  },
  colors: {
    primary: "blue.500",
    secondary: "gray.600",
    accent: "orange.400",
    link: "blue.600", // 連結顏色
    linkHover: "blue.700", // 連結懸停顏色
    background: {
      light: "gray.50",
      card: "white",
    },
  },
};

// 景點卡片組件 - 圖標移到文字旁邊
function AttractionCard({
  attraction,
  index,
}: {
  attraction: any;
  index: number;
}) {
  const { getAttractionImage } = useItinerary();
  const cardBg = useColorModeValue("white", "gray.800");
  const cardShadow = useColorModeValue("lg", "dark-lg");

  return (
    <Box
      bg={cardBg}
      borderRadius="12px"
      boxShadow={cardShadow}
      p={designSystem.spacing.element}
      transition="all 0.3s ease"
      _hover={{
        transform: "translateY(-4px)",
        boxShadow: "xl",
      }}
    >
      <Box
        borderRadius="8px"
        overflow="hidden"
        mb={designSystem.spacing.content}
      >
        <Image
          src={getAttractionImage(attraction, index)}
          alt={attraction.name}
          w="100%"
          aspectRatio="16/9"
          objectFit="cover"
          fallbackSrc="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop&crop=center"
          loading="lazy"
        />
      </Box>
      <VStack align="start" spacing={2}>
        {/* 景點名稱 - 圖標放在文字旁邊 */}
        {attraction.websiteUrl ? (
          <Link
            href={attraction.websiteUrl}
            isExternal
            textDecoration="none"
            _hover={{
              textDecoration: "none",
            }}
            w="100%"
          >
            <HStack spacing={2} w="100%">
              <Heading
                fontSize={designSystem.fontSize.subTitle}
                textAlign="left"
                color={designSystem.colors.link}
                transition="color 0.2s ease"
                _hover={{
                  color: designSystem.colors.linkHover,
                }}
                flex="1"
              >
                {attraction.name}
              </Heading>
              <Icon
                as={FaExternalLinkAlt}
                color={designSystem.colors.link}
                fontSize="14px"
                transition="all 0.2s ease"
                _hover={{
                  color: designSystem.colors.linkHover,
                  transform: "scale(1.1)",
                }}
              />
            </HStack>
          </Link>
        ) : (
          <Heading
            fontSize={designSystem.fontSize.subTitle}
            textAlign="left"
            color={designSystem.colors.primary}
          >
            {attraction.name}
          </Heading>
        )}

        <Text
          fontSize={designSystem.fontSize.body}
          color={designSystem.colors.secondary}
          textAlign="left"
        >
          {attraction.description}
        </Text>
      </VStack>
    </Box>
  );
}

// 合併的生活安排組件（餐食 + 住宿）- 住宿名稱加入連結
function LifeArrangementSection({ daily }: { daily: any }) {
  const { getMealTimeLabel } = useItinerary();

  const getMealIcon = (mealName: string, index: number) => {
    const name = mealName.toLowerCase();
    if (name.includes("早") || name.includes("breakfast")) return FaCoffee;
    if (name.includes("午") || name.includes("lunch")) return FaUtensils;
    if (name.includes("晚") || name.includes("dinner")) return FaUtensils;
    const mealIcons = [FaCoffee, FaUtensils, FaUtensils];
    return mealIcons[index % 3];
  };

  const hasMeals = daily.items?.meals && daily.items.meals.length > 0;
  const hasHotels = daily.items?.hotels && daily.items.hotels.length > 0;

  if (!hasMeals && !hasHotels) return null;

  return (
    <Box
      w="100%"
      bg={designSystem.colors.background.light}
      borderRadius="12px"
      p={designSystem.spacing.element}
      border="1px solid"
      borderColor="gray.200"
    >
      <Heading
        fontSize={designSystem.fontSize.subTitle}
        mb={designSystem.spacing.content}
        display="flex"
        alignItems="center"
        color={designSystem.colors.primary}
      >
        <Icon as={FaBed} mr={2} />
        生活安排
      </Heading>

      <VStack align="start" spacing={designSystem.spacing.content}>
        {/* 餐食區塊 */}
        {hasMeals && (
          <Box w="100%">
            <Heading
              fontSize="20px"
              mb={3}
              display="flex"
              alignItems="center"
              color={designSystem.colors.secondary}
            >
              <Icon as={FaUtensils} mr={2} size="sm" />
              餐食安排
            </Heading>
            <VStack align="start" spacing={2}>
              {daily.items.meals.map((meal: any, idx: number) => (
                <Flex key={idx} align="center" w="100%">
                  <Icon
                    as={getMealIcon(meal.name, idx)}
                    mr={3}
                    color={designSystem.colors.accent}
                  />
                  <Badge
                    colorScheme="orange"
                    mr={3}
                    fontSize="12px"
                    px={2}
                    py={1}
                    borderRadius="6px"
                  >
                    {getMealTimeLabel(meal.name, idx)}
                  </Badge>
                  <Text fontSize={designSystem.fontSize.body}>{meal.name}</Text>
                </Flex>
              ))}
            </VStack>
          </Box>
        )}

        {/* 分隔線（如果兩種資訊都存在） */}
        {hasMeals && hasHotels && <Divider borderColor="gray.300" />}

        {/* 住宿區塊 - 住宿名稱添加連結功能 */}
        {hasHotels && (
          <Box w="100%">
            <Heading
              fontSize="20px"
              mb={3}
              display="flex"
              alignItems="center"
              color={designSystem.colors.secondary}
            >
              <Icon as={FaHotel} mr={2} size="sm" />
              住宿安排
            </Heading>
            <VStack align="start" spacing={2}>
              {daily.items.hotels.map((hotel: any, idx: number) => (
                <Flex key={idx} align="center" w="100%">
                  <Icon as={FaBed} mr={3} color={designSystem.colors.accent} />
                  {/* 住宿名稱 - 加入外部連結功能 */}
                  {hotel.websiteUrl ? (
                    <Link
                      href={hotel.websiteUrl}
                      isExternal
                      textDecoration="none"
                      _hover={{
                        textDecoration: "none",
                      }}
                      display="flex"
                      alignItems="center"
                      flex="1"
                    >
                      <Text
                        fontSize={designSystem.fontSize.body}
                        color={designSystem.colors.link}
                        transition="color 0.2s ease"
                        _hover={{
                          color: designSystem.colors.linkHover,
                        }}
                        mr={2}
                      >
                        {hotel.name}
                      </Text>
                      <Icon
                        as={FaExternalLinkAlt}
                        color={designSystem.colors.link}
                        fontSize="12px"
                        transition="all 0.2s ease"
                        _hover={{
                          color: designSystem.colors.linkHover,
                          transform: "scale(1.1)",
                        }}
                      />
                    </Link>
                  ) : (
                    <Text fontSize={designSystem.fontSize.body}>
                      {hotel.name}
                    </Text>
                  )}
                </Flex>
              ))}
            </VStack>
          </Box>
        )}
      </VStack>
    </Box>
  );
}

// 每日行程卡片組件 - 套用新設計系統
function DayCard({ daily, dayNumber }: { daily: any; dayNumber: number }) {
  const { formatDate } = useItinerary();

  return (
    <Box mb={designSystem.spacing.section}>
      <VStack align="start" spacing={designSystem.spacing.element}>
        {/* 日期標題 */}
        <Box w="100%">
          <Heading
            fontSize={designSystem.fontSize.sectionTitle}
            mb={designSystem.spacing.content}
            color={designSystem.colors.primary}
            borderBottom="3px solid"
            borderColor={designSystem.colors.primary}
            pb={2}
            display="inline-block"
          >
            DAY {dayNumber} • {formatDate(daily.date)}
            {daily.title && ` - ${daily.title}`}
          </Heading>
          {daily.description && (
            <Text
              fontSize={designSystem.fontSize.body}
              color={designSystem.colors.secondary}
              mt={2}
            >
              {daily.description}
            </Text>
          )}
        </Box>

        {/* 合併的生活安排區塊 */}
        <LifeArrangementSection daily={daily} />

        {/* 景點資訊 */}
        {daily.items?.attractions && daily.items.attractions.length > 0 && (
          <Box w="100%">
            <Heading
              fontSize={designSystem.fontSize.subTitle}
              mb={designSystem.spacing.content}
              display="flex"
              alignItems="center"
              color={designSystem.colors.primary}
            >
              <Icon as={FaMapMarkerAlt} mr={2} />
              景點參觀
            </Heading>
            <Grid
              templateColumns={{ base: "1fr", md: "repeat(2, 1fr)" }}
              gap={designSystem.spacing.element}
            >
              {daily.items.attractions.map((attraction: any, idx: number) => (
                <AttractionCard key={idx} attraction={attraction} index={idx} />
              ))}
            </Grid>
          </Box>
        )}
      </VStack>
    </Box>
  );
}

// 報價資訊區塊組件 - 適用於一頁式滾動版型
function QuotationSection({ itinerary }: { itinerary: any }) {
  const quotationSheet = itinerary.quotationSheet;
  const [expandedCards, setExpandedCards] = useState<{
    [key: string]: boolean;
  }>({});

  if (!quotationSheet) return null;

  const toggleExpanded = (cardKey: string) => {
    setExpandedCards((prev) => ({
      ...prev,
      [cardKey]: !prev[cardKey],
    }));
  };

  return (
    <Box mb={designSystem.spacing.section}>
      <VStack align="start" spacing={designSystem.spacing.element}>
        {/* 區塊標題 */}
        <Box w="100%">
          <Heading
            fontSize={designSystem.fontSize.sectionTitle}
            mb={designSystem.spacing.content}
            color={designSystem.colors.primary}
            borderBottom="3px solid"
            borderColor={designSystem.colors.primary}
            pb={2}
            display="inline-block"
          >
            <Icon as={FaTag} mr={2} />
            報價資訊
          </Heading>
        </Box>

        {/* QuotationHeroCard - 調整為適合一頁式佈局 */}
        <Box w="100%" borderRadius="16px" overflow="hidden" boxShadow="2xl">
          <QuotationHeroCard itinerary={itinerary} isFullScreen={false} />
        </Box>

        {/* 詳細資訊卡片 */}
        <VStack spacing={designSystem.spacing.element} w="100%">
          {/* 小團參團須知 - 當展開時使用整行寬度 */}
          {quotationSheet.miniTourInfo && (
            <Box
              bg="blue.50"
              borderRadius="12px"
              p={designSystem.spacing.element}
              border="1px solid"
              borderColor="blue.200"
              transition="all 0.3s ease"
              _hover={{
                transform: "translateY(-2px)",
                boxShadow: "lg",
              }}
              w="100%"
            >
              <VStack align="start" spacing={designSystem.spacing.content}>
                <HStack>
                  <Icon
                    as={FaInfoCircle}
                    color={designSystem.colors.primary}
                    boxSize={5}
                  />
                  <Heading fontSize="20px" color={designSystem.colors.primary}>
                    小團參團須知&報名流程
                  </Heading>
                </HStack>
                <Box
                  noOfLines={expandedCards["miniTourInfo"] ? undefined : 4}
                  w="100%"
                >
                  <MarkdownRenderer content={quotationSheet.miniTourInfo} />
                </Box>
                {quotationSheet.miniTourInfo.length > 150 && (
                  <Button
                    size="sm"
                    variant="ghost"
                    colorScheme="blue"
                    onClick={() => toggleExpanded("miniTourInfo")}
                    fontSize="14px"
                  >
                    {expandedCards["miniTourInfo"] ? "收起" : "展開查看更多"}
                  </Button>
                )}
              </VStack>
            </Box>
          )}

          {/* 費用包含和不包含 - 並排顯示 */}
          <Grid
            templateColumns={{ base: "1fr", md: "repeat(2, 1fr)" }}
            gap={designSystem.spacing.element}
            w="100%"
          >
            {/* 行程費用包含 */}
            {quotationSheet.costInclusions && (
              <Box
                bg="green.50"
                borderRadius="12px"
                p={designSystem.spacing.element}
                border="1px solid"
                borderColor="green.200"
                transition="all 0.3s ease"
                _hover={{
                  transform: "translateY(-2px)",
                  boxShadow: "lg",
                }}
              >
                <VStack align="start" spacing={designSystem.spacing.content}>
                  <HStack>
                    <Icon as={FaInfoCircle} color="green.600" boxSize={5} />
                    <Heading fontSize="20px" color="green.600">
                      行程費用包含
                    </Heading>
                  </HStack>
                  <Box
                    noOfLines={expandedCards["costInclusions"] ? undefined : 4}
                    w="100%"
                  >
                    <MarkdownRenderer content={quotationSheet.costInclusions} />
                  </Box>
                  {quotationSheet.costInclusions.length > 110 && (
                    <Button
                      size="sm"
                      variant="ghost"
                      colorScheme="green"
                      onClick={() => toggleExpanded("costInclusions")}
                      fontSize="14px"
                    >
                      {expandedCards["costInclusions"]
                        ? "收起"
                        : "展開查看更多"}
                    </Button>
                  )}
                </VStack>
              </Box>
            )}

            {/* 行程費用不包含 */}
            {quotationSheet.costExclusions && (
              <Box
                bg="orange.50"
                borderRadius="12px"
                p={designSystem.spacing.element}
                border="1px solid"
                borderColor="orange.200"
                transition="all 0.3s ease"
                _hover={{
                  transform: "translateY(-2px)",
                  boxShadow: "lg",
                }}
              >
                <VStack align="start" spacing={designSystem.spacing.content}>
                  <HStack>
                    <Icon as={FaInfoCircle} color="orange.600" boxSize={5} />
                    <Heading fontSize="20px" color="orange.600">
                      行程費用不包含
                    </Heading>
                  </HStack>
                  <Box
                    noOfLines={expandedCards["costExclusions"] ? undefined : 4}
                    w="100%"
                  >
                    <MarkdownRenderer content={quotationSheet.costExclusions} />
                  </Box>
                  {quotationSheet.costExclusions.length > 110 && (
                    <Button
                      size="sm"
                      variant="ghost"
                      colorScheme="orange"
                      onClick={() => toggleExpanded("costExclusions")}
                      fontSize="14px"
                    >
                      {expandedCards["costExclusions"]
                        ? "收起"
                        : "展開查看更多"}
                    </Button>
                  )}
                </VStack>
              </Box>
            )}
          </Grid>
        </VStack>
      </VStack>
    </Box>
  );
}

// 載入狀態組件 - 套用新設計系統
function LoadingState() {
  return (
    <Center minH="60vh">
      <VStack spacing={4}>
        <Spinner
          size="xl"
          thickness="4px"
          speed="0.65s"
          color={designSystem.colors.primary}
        />
        <Text
          fontSize={designSystem.fontSize.body}
          color={designSystem.colors.secondary}
        >
          載入行程中...
        </Text>
      </VStack>
    </Center>
  );
}

// 錯誤狀態組件 - 套用新設計系統
function ErrorState({ error }: { error: string }) {
  return (
    <Center minH="60vh">
      <VStack spacing={4}>
        <Text
          fontSize={designSystem.fontSize.subTitle}
          color="red.500"
          fontWeight="bold"
        >
          載入失敗
        </Text>
        <Text
          fontSize={designSystem.fontSize.body}
          color={designSystem.colors.secondary}
          textAlign="center"
        >
          {error || "找不到此行程，請稍後再試"}
        </Text>
        <Button
          colorScheme="blue"
          size="lg"
          onClick={() => window.location.reload()}
        >
          重新載入
        </Button>
      </VStack>
    </Center>
  );
}

// 主要組件 - 套用新設計系統
export default function PublicItineraryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [itinerary, setItinerary] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 使用 hook 取得共用的工具函數
  const { formatDepartureDate, shouldShowQuotationInfo } = useItinerary();

  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const data = await getPublicItinerary(id);
        if (!data) setError("找不到此行程");
        else setItinerary(data);
      } catch (error) {
        setError(error instanceof Error ? error.message : "載入資料失敗");
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, [id]);

  if (isLoading) return <LoadingState />;
  if (error || !itinerary) return <ErrorState error={error || ""} />;

  return (
    <Box
      maxW="container.xl"
      mx="auto"
      px={{ base: 6, md: 8 }}
      py={designSystem.spacing.section}
    >
      {/* 行程標題區 */}
      <VStack
        align="start"
        spacing={designSystem.spacing.element}
        mb={designSystem.spacing.section}
      >
        <Box w="100%">
          <Heading
            fontSize={designSystem.fontSize.mainTitle}
            mb={designSystem.spacing.content}
            lineHeight="1.2"
            color={designSystem.colors.primary}
          >
            {itinerary.name}
          </Heading>
          {itinerary.subtitle && (
            <Text
              fontSize="20px"
              color={designSystem.colors.secondary}
              mb={designSystem.spacing.element}
            >
              {itinerary.subtitle}
            </Text>
          )}
        </Box>

        <Grid
          templateColumns={{
            base: "1fr",
            md: "repeat(2, 1fr)",
            lg: "repeat(4, 1fr)",
          }}
          gap={designSystem.spacing.content}
          w="100%"
        >
          <Box
            p={designSystem.spacing.content}
            bg="blue.50"
            borderRadius="12px"
            border="1px solid"
            borderColor="blue.200"
          >
            <Text
              fontSize={designSystem.fontSize.caption}
              color={designSystem.colors.secondary}
              mb={1}
            >
              出發日期
            </Text>
            <Text fontSize={designSystem.fontSize.body} fontWeight="bold">
              {formatDepartureDate(itinerary.departureDate)}
            </Text>
          </Box>
          <Box
            p={designSystem.spacing.content}
            bg="green.50"
            borderRadius="12px"
            border="1px solid"
            borderColor="green.200"
          >
            <Text
              fontSize={designSystem.fontSize.caption}
              color={designSystem.colors.secondary}
              mb={1}
            >
              旅遊天數
            </Text>
            <Text fontSize={designSystem.fontSize.body} fontWeight="bold">
              {itinerary.duration}天
            </Text>
          </Box>
          <Box
            p={designSystem.spacing.content}
            bg="purple.50"
            borderRadius="12px"
            border="1px solid"
            borderColor="purple.200"
          >
            <Text
              fontSize={designSystem.fontSize.caption}
              color={designSystem.colors.secondary}
              mb={1}
            >
              成團人數
            </Text>
            <Text fontSize={designSystem.fontSize.body} fontWeight="bold">
              {itinerary.numberOfTravelers}人
            </Text>
          </Box>
        </Grid>
      </VStack>

      <Divider mb={designSystem.spacing.section} borderColor="gray.300" />

      {/* 每日行程 */}
      <VStack spacing={8} align="stretch">
        {itinerary.dailyItineraries?.map((daily: any, idx: number) => (
          <DayCard key={idx} daily={daily} dayNumber={idx + 1} />
        ))}
      </VStack>

      {/* 報價資訊區塊 - 只有直客報價且有設定售價才顯示 */}
      {shouldShowQuotationInfo(
        itinerary.quotationType,
        itinerary.sellingPrice,
      ) && (
        <>
          <Divider
            mt={designSystem.spacing.section}
            mb={designSystem.spacing.section}
            borderColor="gray.300"
          />
          <QuotationSection itinerary={itinerary} />
        </>
      )}

      {/* 頁尾 */}
      <Box
        mt={16}
        pt={8}
        borderTop="2px solid"
        borderColor={designSystem.colors.primary}
      >
        <Center>
          <VStack spacing={designSystem.spacing.content}>
            <Heading
              fontSize={designSystem.fontSize.sectionTitle}
              textAlign="center"
              color={designSystem.colors.primary}
            >
              感謝您的瀏覽
            </Heading>
            <Text
              fontSize={designSystem.fontSize.body}
              color={designSystem.colors.secondary}
              textAlign="center"
            >
              期待與您一同踏上這趟美好的旅程
            </Text>
            <Button
              size="lg"
              colorScheme="blue"
              borderRadius="12px"
              px={8}
              py={6}
              fontSize={designSystem.fontSize.body}
              onClick={() => {
                // 使用多種方式確保回到頂部功能正常
                try {
                  window.scrollTo({ top: 0, behavior: "smooth" });
                } catch (error) {
                  // 備用方案：直接跳到頂部
                  window.scrollTo(0, 0);
                }
                // 額外備用方案：使用 document.documentElement
                document.documentElement.scrollTop = 0;
                document.body.scrollTop = 0;
              }}
            >
              回到頂部
            </Button>
          </VStack>
        </Center>
      </Box>
    </Box>
  );
}
