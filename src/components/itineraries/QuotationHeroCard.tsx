"use client";

import React, { useState, useEffect } from "react";
import {
  Box,
  VStack,
  HStack,
  Heading,
  Text,
  useBreakpointValue,
  useColorModeValue,
  Badge,
  Container,
  Grid,
  GridItem,
  Icon,
} from "@chakra-ui/react";
import { keyframes } from "@emotion/react";
import {
  FaCalendarAlt,
  FaUsers,
  FaMapMarkerAlt,
  FaPlane,
} from "react-icons/fa";
import { Itinerary } from "@/types/models/itinerary";
import { useItinerary } from "@/hooks/useItinerary";

interface QuotationHeroCardProps {
  itinerary: Itinerary;
  isFullScreen?: boolean; // 控制是否使用滿版設計
}

// 動畫關鍵幀定義
const fadeInUp = keyframes`
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const scaleIn = keyframes`
  from {
    transform: scale(0.8);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
`;

const shimmer = keyframes`
  0% { background-position: -200px 0; }
  100% { background-position: 200px 0; }
`;

const horizontalScroll = keyframes`
  0% { transform: translateX(0); }
  100% { transform: translateX(-50%); }
`;

const pulseGlow = keyframes`
  0%, 100% { box-shadow: 0 0 20px rgba(255,255,255,0.1); }
  50% { box-shadow: 0 0 40px rgba(255,255,255,0.3); }
`;

// 分層文字陰影系統 - 電影海報風格（柔和灰色版本）
const createTextShadow = {
  // 主要標題（價格）- 最強陰影確保絕對可讀性
  primary: `
    0 0 20px rgba(64, 64, 64, 0.8),
    0 0 40px rgba(96, 96, 96, 0.7),
    0 0 60px rgba(128, 128, 128, 0.5),
    3px 3px 12px rgba(64, 64, 64, 0.8),
    6px 6px 24px rgba(96, 96, 96, 0.6),
    0 0 80px rgba(255, 255, 255, 0.3)
  `,

  // 重要標題（日期、行程名）- 強陰影
  secondary: `
    0 0 15px rgba(80, 80, 80, 0.7),
    0 0 30px rgba(112, 112, 112, 0.6),
    2px 2px 8px rgba(64, 64, 64, 0.8),
    4px 4px 16px rgba(96, 96, 96, 0.5),
    0 0 50px rgba(255, 255, 255, 0.2)
  `,

  // 一般文字 - 中等陰影
  standard: `
    0 0 10px rgba(96, 96, 96, 0.6),
    0 0 20px rgba(128, 128, 128, 0.5),
    2px 2px 6px rgba(80, 80, 80, 0.7),
    3px 3px 12px rgba(112, 112, 112, 0.4)
  `,

  // 輔助文字 - 基礎陰影
  subtle: `
    0 0 8px rgba(112, 112, 112, 0.5),
    0 0 16px rgba(144, 144, 144, 0.4),
    1px 1px 4px rgba(96, 96, 96, 0.6),
    2px 2px 8px rgba(128, 128, 128, 0.3)
  `,

  // 卡片文字（標籤）- 增強版
  card: `
    0 0 12px rgba(80, 80, 80, 0.7),
    0 0 24px rgba(112, 112, 112, 0.5),
    2px 2px 8px rgba(64, 64, 64, 0.8),
    4px 4px 16px rgba(96, 96, 96, 0.4),
    inset 0 0 20px rgba(255, 255, 255, 0.1)
  `,
};

// 數字滾動動畫 Hook
const useCountUp = (target: number, duration: number = 2000) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const end = start + duration;

    const timer = setInterval(() => {
      const now = Date.now();
      const progress = Math.min((now - start) / duration, 1);

      // 使用 easeOutCubic 緩動函數讓動畫更自然
      const easeOutCubic = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(target * easeOutCubic));

      if (progress === 1) {
        clearInterval(timer);
        setCount(target);
      }
    }, 16); // 約 60fps

    return () => clearInterval(timer);
  }, [target, duration]);

  return count;
};

// 從行程中收集景點圖片用於相簿滾動背景（使用統一的圖片處理邏輯）
const collectAttractionImages = (
  itinerary: Itinerary,
  getAttractionImage: (attraction: any, index: number) => string,
) => {
  const images: string[] = [];
  let globalIndex = 0;

  // 遍歷每日行程的景點，收集所有景點圖片
  itinerary.dailyItineraries?.forEach((daily) => {
    daily.items?.attractions?.forEach((attraction) => {
      // 使用 useItinerary hook 的 getAttractionImage 統一處理圖片邏輯
      // 這確保了整個應用中的圖片處理方式一致（包含 Strapi 媒體 URL 處理和 Unsplash 備用圖片）
      const imageUrl = getAttractionImage(attraction, globalIndex);
      if (imageUrl) {
        images.push(imageUrl);
      }

      globalIndex++;
    });
  });

  // 為了確保滿版3*2設計，至少需要12張圖片（上排6張，下排6張）
  const finalImages = [...images];
  while (finalImages.length < 12 && images.length > 0) {
    finalImages.push(...images);
  }

  // 限制總數量以優化性能（最多 12 張圖片）
  return finalImages.slice(0, 12);
};

// 根據行程內容和景點獲取智慧主題色彩
const getSmartThemeColors = (itinerary: Itinerary) => {
  const name = itinerary.name.toLowerCase();

  // 收集景點名稱用於判斷主題
  const attractionNames =
    itinerary.dailyItineraries
      ?.flatMap(
        (daily) =>
          daily.items?.attractions?.map((attr) => attr.name.toLowerCase()) ||
          [],
      )
      .join(" ") || "";

  const combinedText = `${name} ${attractionNames}`;

  // 日本主題判斷
  if (
    combinedText.includes("日本") ||
    combinedText.includes("japan") ||
    combinedText.includes("東京") ||
    combinedText.includes("大阪") ||
    combinedText.includes("京都") ||
    combinedText.includes("富士山")
  ) {
    return {
      primary: "#E63946", // 日本紅
      secondary: "#DC2626",
      accent: "#FBBF24",
    };
  }

  // 韓國主題判斷
  if (
    combinedText.includes("韓國") ||
    combinedText.includes("korea") ||
    combinedText.includes("首爾") ||
    combinedText.includes("釜山") ||
    combinedText.includes("濟州")
  ) {
    return {
      primary: "#7C3AED", // 韓國紫
      secondary: "#6D28D9",
      accent: "#F472B6",
    };
  }

  // 泰國主題判斷
  if (
    combinedText.includes("泰國") ||
    combinedText.includes("thailand") ||
    combinedText.includes("曼谷") ||
    combinedText.includes("清邁") ||
    combinedText.includes("普吉島")
  ) {
    return {
      primary: "#F59E0B", // 泰國金
      secondary: "#D97706",
      accent: "#EF4444",
    };
  }

  // 越南主題判斷
  if (
    combinedText.includes("越南") ||
    combinedText.includes("vietnam") ||
    combinedText.includes("河內") ||
    combinedText.includes("胡志明") ||
    combinedText.includes("下龍灣")
  ) {
    return {
      primary: "#10B981", // 越南綠
      secondary: "#059669",
      accent: "#F59E0B",
    };
  }

  // 歐洲主題判斷
  if (
    combinedText.includes("歐洲") ||
    combinedText.includes("europe") ||
    combinedText.includes("法國") ||
    combinedText.includes("德國") ||
    combinedText.includes("義大利") ||
    combinedText.includes("巴黎") ||
    combinedText.includes("羅馬")
  ) {
    return {
      primary: "#3B82F6", // 歐洲藍
      secondary: "#2563EB",
      accent: "#EF4444",
    };
  }

  // 中國主題判斷
  if (
    combinedText.includes("中國") ||
    combinedText.includes("china") ||
    combinedText.includes("北京") ||
    combinedText.includes("上海") ||
    combinedText.includes("長城")
  ) {
    return {
      primary: "#DC2626", // 中國紅
      secondary: "#B91C1C",
      accent: "#FBBF24",
    };
  }

  // 預設主題（藍色系）
  return {
    primary: "#2563EB",
    secondary: "#1D4ED8",
    accent: "#10B981",
  };
};

export default function QuotationHeroCard({
  itinerary,
  isFullScreen = false,
}: QuotationHeroCardProps) {
  const isMobile = useBreakpointValue({ base: true, lg: false });
  const { getAttractionImage, formatTransportationInfo } = useItinerary();
  const themeColors = getSmartThemeColors(itinerary);
  const attractionImages = collectAttractionImages(
    itinerary,
    getAttractionImage,
  );

  // 響應式圖片分組：手機版 2x2，桌面版 3x2
  const getImageGroups = () => {
    if (isMobile) {
      return {
        topFirst: attractionImages.slice(0, 2),
        topSecond: attractionImages.slice(0, 2),
        bottomFirst:
          attractionImages.slice(2, 4).length > 0
            ? attractionImages.slice(2, 4)
            : attractionImages.slice(0, 2),
        bottomSecond:
          attractionImages.slice(2, 4).length > 0
            ? attractionImages.slice(2, 4)
            : attractionImages.slice(0, 2),
      };
    } else {
      return {
        topFirst: attractionImages.slice(0, 3),
        topSecond: attractionImages.slice(0, 3),
        bottomFirst:
          attractionImages.slice(3, 6).length > 0
            ? attractionImages.slice(3, 6)
            : attractionImages.slice(0, 3),
        bottomSecond:
          attractionImages.slice(3, 6).length > 0
            ? attractionImages.slice(3, 6)
            : attractionImages.slice(0, 3),
      };
    }
  };

  const imageGroups = getImageGroups();

  // 計算價格和動畫
  const price = itinerary.sellingPrice || 79900;
  const animatedPrice = useCountUp(price, 2500);

  // 生成出發日期資訊
  const generateDateInfo = () => {
    const departureDate = new Date(itinerary.departureDate);
    const month = departureDate.getMonth() + 1;
    const day = departureDate.getDate();
    const nights = itinerary.duration - 1;

    return {
      dateText: `${month}/${day}`,
      durationText: `${itinerary.duration}天${nights}夜`,
    };
  };

  const { dateText, durationText } = generateDateInfo();

  // 背景漸層樣式
  const bgGradient = `linear(135deg, ${themeColors.primary} 0%, ${themeColors.secondary} 50%, ${themeColors.accent} 100%)`;
  const overlayGradient =
    "linear(to-b, transparent 0%, blackAlpha.300 50%, blackAlpha.600 100%)";

  return (
    <Box
      position="relative"
      w="full"
      h={isFullScreen ? "100vh" : { base: "400px", md: "500px" }}
      borderRadius={isFullScreen ? "none" : "xl"}
      overflow="hidden"
      shadow={isFullScreen ? "none" : "2xl"}
      bg="transparent"
    >
      {/* 景點圖片滿版3*2橫向滾動背景 */}
      {attractionImages.length > 0 && (
        <Box
          position="absolute"
          top={0}
          left={0}
          right={0}
          bottom={0}
          overflow="hidden"
        >
          {/* 相簿滾動容器 */}
          <Box
            position="absolute"
            top={0}
            left={0}
            height="100%"
            width="200%" // 雙倍寬度確保無縫滾動
            display="flex"
            flexDirection="column"
            animation={`${horizontalScroll} 80s linear infinite`} // 80秒完整滾動一輪
          >
            {/* 上排圖片 */}
            <Box display="flex" height="50%" width="100%" alignItems="center">
              {/* 第一組上排圖片（響應式：手機2張，桌面3張） */}
              <Box display="flex" height="100%" width="50%">
                {imageGroups.topFirst.map((imageUrl, index) => (
                  <Box
                    key={`top-first-${index}`}
                    flex="1"
                    height="100%"
                    backgroundImage={`url(${imageUrl})`}
                    backgroundSize="cover"
                    backgroundPosition="center"
                    opacity={0.7}
                    filter="blur(0.5px)"
                  />
                ))}
              </Box>

              {/* 第二組上排圖片（重複前組） */}
              <Box display="flex" height="100%" width="50%">
                {imageGroups.topSecond.map((imageUrl, index) => (
                  <Box
                    key={`top-second-${index}`}
                    flex="1"
                    height="100%"
                    backgroundImage={`url(${imageUrl})`}
                    backgroundSize="cover"
                    backgroundPosition="center"
                    opacity={0.7}
                    filter="blur(0.5px)"
                  />
                ))}
              </Box>
            </Box>

            {/* 下排圖片 */}
            <Box display="flex" height="50%" width="100%" alignItems="center">
              {/* 第一組下排圖片（響應式：手機2張，桌面3張） */}
              <Box display="flex" height="100%" width="50%">
                {imageGroups.bottomFirst.map((imageUrl, index) => (
                  <Box
                    key={`bottom-first-${index}`}
                    flex="1"
                    height="100%"
                    backgroundImage={`url(${imageUrl})`}
                    backgroundSize="cover"
                    backgroundPosition="center"
                    opacity={0.7}
                    filter="blur(0.5px)"
                  />
                ))}
              </Box>

              {/* 第二組下排圖片（重複下排組） */}
              <Box display="flex" height="100%" width="50%">
                {imageGroups.bottomSecond.map((imageUrl, index) => (
                  <Box
                    key={`bottom-second-${index}`}
                    flex="1"
                    height="100%"
                    backgroundImage={`url(${imageUrl})`}
                    backgroundSize="cover"
                    backgroundPosition="center"
                    opacity={0.7}
                    filter="blur(0.5px)"
                  />
                ))}
              </Box>
            </Box>
          </Box>
        </Box>
      )}

      {/* 主要漸層背景（當沒有圖片時使用） */}
      {attractionImages.length === 0 && (
        <Box
          position="absolute"
          top={0}
          left={0}
          right={0}
          bottom={0}
          background={`linear-gradient(135deg, ${themeColors.primary}88, ${themeColors.secondary}88)`}
        />
      )}

      {/* 漸層覆蓋層 - 確保文字可讀性 */}
      <Box
        position="absolute"
        top={0}
        left={0}
        right={0}
        bottom={0}
        bgGradient="linear(to-b, blackAlpha.500 0%, blackAlpha.50 50%, blackAlpha.500 100%)"
      />

      {/* 主要內容 */}
      <Box position="relative" h="100%" w="100%">
        <VStack
          h="100%"
          justify="center"
          align="center"
          spacing={
            isFullScreen
              ? { base: 8, md: 10, lg: 12 }
              : { base: 6, md: 8, lg: 10 }
          }
          py={
            isFullScreen
              ? { base: 12, md: 16, lg: 20 }
              : { base: 6, md: 8, lg: 10 }
          }
          px={
            isFullScreen
              ? { base: 6, md: 8, lg: 12 }
              : { base: 4, md: 6, lg: 8 }
          }
        >
          {/* 第一區塊：價格 - 最核心，最大最清晰 */}
          <VStack
            spacing={isFullScreen ? 6 : 4}
            animation={`${scaleIn} 1s ease-out 0.5s both`}
            position="relative"
            textAlign="center"
          >
            <HStack align="baseline" spacing={isFullScreen ? 3 : 2}>
              <Text
                fontSize={
                  isFullScreen
                    ? isMobile
                      ? "xl"
                      : "2xl"
                    : isMobile
                      ? "lg"
                      : "xl"
                }
                color="white"
                fontWeight="600"
                textShadow={createTextShadow.secondary}
              >
                NT$
              </Text>
              <Heading
                fontSize={
                  isFullScreen
                    ? isMobile
                      ? "6xl"
                      : "8xl"
                    : isMobile
                      ? "5xl"
                      : "7xl"
                }
                color="white"
                fontWeight="900"
                textShadow={createTextShadow.primary}
                position="relative"
              >
                {animatedPrice.toLocaleString()}
              </Heading>
              <Text
                fontSize={
                  isFullScreen
                    ? isMobile
                      ? "xl"
                      : "2xl"
                    : isMobile
                      ? "lg"
                      : "xl"
                }
                color="white"
                fontWeight="600"
                textShadow={createTextShadow.secondary}
              >
                / 每人
              </Text>
            </HStack>
            {/* 價格備註 - 從報價單設定中抓取 */}
            {itinerary.quotationSheet?.priceNotes && (
              <Text
                fontSize={
                  isFullScreen
                    ? isMobile
                      ? "md"
                      : "lg"
                    : isMobile
                      ? "sm"
                      : "md"
                }
                color="whiteAlpha.900"
                fontWeight="600"
                textAlign="center"
                textShadow={createTextShadow.standard}
                lineHeight="1.4"
                maxW={isFullScreen ? "container.md" : "container.sm"}
                px={2}
              >
                {itinerary.quotationSheet.priceNotes}
              </Text>
            )}
          </VStack>

          {/* 第二區塊：基本資訊 - 重要但簡潔 */}
          <VStack
            spacing={isFullScreen ? 4 : 3}
            animation={`${fadeInUp} 1s ease-out 1s both`}
            textAlign="center"
          >
            <Heading
              fontSize={
                isFullScreen
                  ? isMobile
                    ? "2xl"
                    : "3xl"
                  : isMobile
                    ? "xl"
                    : "2xl"
              }
              color="white"
              fontWeight="700"
              textShadow={createTextShadow.secondary}
              lineHeight="1.3"
            >
              {dateText}出發 · {durationText}
            </Heading>
            <Text
              fontSize={
                isFullScreen ? (isMobile ? "lg" : "xl") : isMobile ? "md" : "lg"
              }
              color="whiteAlpha.900"
              fontWeight="600"
              textShadow={createTextShadow.standard}
            >
              {itinerary.numberOfTravelers}人以上成團
            </Text>
          </VStack>

          {/* 第三區塊：行程標題 - 次要但清楚 */}
          <VStack
            spacing={isFullScreen ? 4 : 3}
            animation={`${fadeInUp} 1s ease-out 1.5s both`}
            maxW={isFullScreen ? "container.lg" : "container.md"}
          >
            <Heading
              fontSize={
                isFullScreen
                  ? isMobile
                    ? "xl"
                    : "2xl"
                  : isMobile
                    ? "lg"
                    : "xl"
              }
              color="white"
              textAlign="center"
              fontWeight="600"
              textShadow={createTextShadow.secondary}
              lineHeight="1.4"
            >
              {itinerary.name}
            </Heading>

            {/* 副標題 */}
            {itinerary.subtitle && (
              <Text
                fontSize={
                  isFullScreen
                    ? isMobile
                      ? "md"
                      : "lg"
                    : isMobile
                      ? "sm"
                      : "md"
                }
                color="whiteAlpha.900"
                textAlign="center"
                textShadow={createTextShadow.subtle}
                fontWeight="500"
                lineHeight="1.5"
                maxW={isFullScreen ? "container.md" : "container.sm"}
              >
                {itinerary.subtitle}
              </Text>
            )}

            {/* 景點數量統計和住宿備註 - 同一行顯示 */}
            {(attractionImages.length > 0 ||
              itinerary.quotationSheet?.accommodationNotes) && (
              <HStack
                spacing={isFullScreen ? 4 : 3}
                justify="center"
                align="center"
                wrap="wrap"
                maxW={isFullScreen ? "container.md" : "container.sm"}
              >
                {/* 景點數量統計 */}
                {attractionImages.length > 0 && (
                  <Text
                    fontSize={
                      isFullScreen
                        ? isMobile
                          ? "md"
                          : "lg"
                        : isMobile
                          ? "sm"
                          : "md"
                    }
                    color="whiteAlpha.800"
                    textAlign="center"
                    fontWeight="500"
                    bg="whiteAlpha.200"
                    px={isFullScreen ? 6 : 4}
                    py={isFullScreen ? 3 : 2}
                    borderRadius="full"
                    backdropFilter="blur(10px)"
                    border="1px solid"
                    borderColor="whiteAlpha.300"
                    textShadow={createTextShadow.card}
                    whiteSpace="nowrap"
                  >
                    精選{" "}
                    {itinerary.dailyItineraries?.reduce(
                      (total, daily) =>
                        total + (daily.items?.attractions?.length || 0),
                      0,
                    )}{" "}
                    個景點
                  </Text>
                )}

                {/* 住宿備註 */}
                {itinerary.quotationSheet?.accommodationNotes && (
                  <Text
                    fontSize={
                      isFullScreen
                        ? isMobile
                          ? "md"
                          : "lg"
                        : isMobile
                          ? "sm"
                          : "md"
                    }
                    color="whiteAlpha.800"
                    textAlign="center"
                    fontWeight="500"
                    bg="whiteAlpha.200"
                    px={isFullScreen ? 6 : 4}
                    py={isFullScreen ? 3 : 2}
                    borderRadius="full"
                    backdropFilter="blur(10px)"
                    border="1px solid"
                    borderColor="whiteAlpha.300"
                    textShadow={createTextShadow.card}
                    maxW={isFullScreen ? "300px" : "250px"}
                  >
                    {itinerary.quotationSheet.accommodationNotes}
                  </Text>
                )}
              </HStack>
            )}

            {/* 交通資訊簡要顯示 - 直接從 transportationDetails 抓取 */}
            {itinerary.transportationDetails &&
              itinerary.transportationDetails.length > 0 && (
                <Text
                  fontSize={
                    isFullScreen
                      ? isMobile
                        ? "md"
                        : "lg"
                      : isMobile
                        ? "sm"
                        : "md"
                  }
                  color="whiteAlpha.800"
                  textAlign="center"
                  fontWeight="500"
                  bg="whiteAlpha.200"
                  px={isFullScreen ? 6 : 4}
                  py={isFullScreen ? 3 : 2}
                  borderRadius="full"
                  backdropFilter="blur(10px)"
                  border="1px solid"
                  borderColor="whiteAlpha.300"
                  textShadow={createTextShadow.card}
                  maxW={isFullScreen ? "container.sm" : "container.xs"}
                >
                  {
                    formatTransportationInfo(
                      itinerary.transportationDetails,
                    ).split("\n")[0]
                  }
                </Text>
              )}
          </VStack>
        </VStack>
      </Box>

      {/* 底部光效 */}
      <Box
        position="absolute"
        bottom={0}
        left="50%"
        transform="translateX(-50%)"
        w="200px"
        h="4px"
        borderRadius="full"
        bg="whiteAlpha.400"
        filter="blur(2px)"
      />
    </Box>
  );
}
