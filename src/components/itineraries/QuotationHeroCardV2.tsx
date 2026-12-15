"use client";

import React from "react";
import {
  Box,
  VStack,
  HStack,
  Heading,
  Text,
  Badge,
  Icon,
  Flex,
} from "@chakra-ui/react";
import { FaMapMarkerAlt, FaBus } from "react-icons/fa";
import { Itinerary } from "@/types/models/itinerary";
import { formatDate } from "@/lib/dateFormatters";
import { useItinerary } from "@/hooks/useItinerary";

interface QuotationHeroCardV2Props {
  itinerary: Itinerary;
  isFullScreen?: boolean;
}

// QuotationHeroCard 第二版，完全參考 sample 圖片設計
const QuotationHeroCardV2: React.FC<QuotationHeroCardV2Props> = ({
  itinerary,
  isFullScreen = false,
}) => {
  // 使用 useItinerary hook 獲取 formatTransportationInfo 函數
  const { formatTransportationInfo } = useItinerary();

  // 計算景點數量
  const attractionCount =
    itinerary.dailyItineraries?.reduce(
      (total, daily) => total + (daily.items?.attractions?.length || 0),
      0,
    ) || 0;

  // 使用 dateFormatters 統一格式化出發日期
  const dateText = `${formatDate(itinerary.departureDate)}出發`;
  // 天數與夜數
  const duration = itinerary.duration;
  const nights = duration > 0 ? duration - 1 : 0;
  const durationText = `${duration}天${nights}夜`;

  // 價格
  const price = itinerary.sellingPrice || 79900;

  // 主色系
  const mainColor = "#7b72b3"; // sample 紫色
  const priceColor = "#D7263D"; // sample 紅色

  return (
    <Box
      position="relative"
      w="full"
      h={isFullScreen ? "100vh" : { base: "400px", md: "680px" }}
      borderRadius={isFullScreen ? "none" : "xl"}
      overflow="hidden"
      bg={mainColor}
      display="flex"
      alignItems="center"
      justifyContent="center"
      // 桌面/行動版背景圖用 CSS media query 控制，避免 hydration mismatch
      sx={{
        backgroundImage: [
          'url("/images/quotation_hero_600_600_bg.jpg")',
          null,
          'url("/images/quotation_hero_1000_750_bg.jpg")',
        ],
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      {/* 主要內容區塊 */}
      <VStack
        position="relative"
        zIndex={2}
        w="full"
        h="full"
        px={{ base: 4, md: 18 }}
        py={{ base: 20, md: 20 }}
        mt={{ base: 0, md: 20 }}
        align="flex-start"
        justify="flex-start"
        spacing={{ base: 2, md: 4 }}
      >
        {/* 標題與標籤列 */}
        <Flex w="full" align="center" justify="space-between">
          <Heading
            as="h1"
            fontSize={{ base: "2xl", md: "4xl", lg: "5xl" }}
            color={mainColor}
            fontWeight="extrabold"
            letterSpacing="wider"
            lineHeight={1.2}
          >
            {itinerary.name}
          </Heading>
          <HStack spacing={2} mt={1}>
            {/* 天數標籤 */}
            <Badge
              bg={mainColor}
              color="white"
              fontSize={{ base: "xs", md: "lg" }}
              px={3}
              py={1}
              borderRadius="md"
              fontWeight="bold"
            >
              {durationText}
            </Badge>
            {/* 成團人數標籤 */}
            <Badge
              bg={mainColor}
              color="white"
              fontSize={{ base: "xs", md: "lg" }}
              px={3}
              py={1}
              borderRadius="md"
              fontWeight="bold"
            >
              {itinerary.numberOfTravelers}人以上成團
            </Badge>
          </HStack>
        </Flex>
        {/* 副標題 */}
        {itinerary.subtitle && (
          <Text
            color="gray.600"
            fontSize={{ base: "sm", md: "xl" }}
            fontWeight="500"
          >
            {itinerary.subtitle}
          </Text>
        )}
        {/* 主要資訊列 */}
        <Flex
          w="full"
          align="center"
          justify="space-between"
          mt={{ base: 0, md: 6 }}
        >
          {/* 出發日期區塊（上下橫線） */}
          <Box flex={3} textAlign="center" mt={2} mb={2}>
            <Box
              w="full"
              h="2px"
              bg={mainColor}
              opacity={0.7}
              borderRadius="full"
              mb={{ base: 0, md: 1 }}
            />
            <Text
              color={mainColor}
              fontSize={{ base: "xs", md: "2xl" }}
              fontWeight="bold"
              display="inline-block"
              whiteSpace="nowrap"
              textAlign="center"
            >
              {dateText}
            </Text>
            <Box
              w="full"
              h="2px"
              bg={mainColor}
              opacity={0.7}
              borderRadius="full"
              mt={1}
            />
            {/* 住宿備註 */}
            {itinerary.quotationSheet?.accommodationNotes && (
              <Text
                color={mainColor}
                fontSize={{ base: "2xs", md: "sm" }}
                fontWeight="medium"
                mt={2}
              >
                {itinerary.quotationSheet.accommodationNotes}
              </Text>
            )}
          </Box>
          {/* 主要價格區塊 */}
          <HStack
            flex={5}
            spacing={1}
            mb={1}
            justify="space-between"
            align="flex-end"
          >
            {/* 優惠價格 */}
            <VStack
              align="center"
              spacing={0}
              mt={2}
              mb={2}
              ml={{ base: 2, md: 6 }}
            >
              {/* 四個紫色點點 */}
              <HStack spacing={{ base: 2, md: 3 }} justify="space-between">
                {[1, 2, 3, 4].map((i) => (
                  <Box
                    key={i}
                    w={{ base: "6px", md: "8px" }}
                    h={{ base: "6px", md: "8px" }}
                    borderRadius="full"
                    bg={mainColor}
                  />
                ))}
              </HStack>
              <Text
                color={mainColor}
                fontSize={{ base: "xs", md: "xl" }}
                fontWeight="bold"
                letterSpacing="widest"
                whiteSpace="nowrap"
              >
                優惠價格
              </Text>
              <Text
                color={priceColor}
                fontSize={{ base: "xl", md: "5xl" }}
                fontWeight="bold"
              >
                NT$
              </Text>
            </VStack>

            <VStack spacing={1} align="center">
              {/* 價格備註 */}
              {itinerary.quotationSheet?.priceNotes && (
                <HStack
                  spacing={2}
                  bg={mainColor}
                  color="white"
                  fontSize={{ base: "2xs", md: "sm" }}
                  fontWeight="bold"
                  px={3}
                  py={1}
                  mb={{ base: -4, md: -5 }}
                  borderRadius="full"
                  boxShadow="md"
                  whiteSpace={"nowrap"}
                  justify={"center"}
                >
                  <Text>{itinerary.quotationSheet.priceNotes}</Text>
                </HStack>
              )}
              <HStack spacing={0} align="baseline">
                {/* 優惠價格數字 */}
                <Text
                  color={priceColor}
                  fontSize={{ base: "4xl", md: "8xl" }}
                  fontWeight="extrabold"
                  letterSpacing="wider"
                  lineHeight={{ base: 1.6, md: 1.4 }}
                >
                  {price.toLocaleString()}
                </Text>
                {/* 起字 */}
                <Text
                  color={priceColor}
                  fontSize={{ base: "sm", md: "xl" }}
                  fontWeight="bold"
                  whiteSpace="nowrap"
                >
                  / 每人
                </Text>
              </HStack>
            </VStack>
          </HStack>
        </Flex>
      </VStack>
      {/* 底部標籤區 */}
      <HStack
        position="absolute"
        left="50%"
        bottom={{ base: 4, md: 8 }}
        transform="translateX(-50%)"
        zIndex={3}
        spacing={{ base: 2, md: 4 }}
      >
        {/* 交通資訊標籤 */}
        {itinerary.transportationDetails &&
          itinerary.transportationDetails.length > 0 && (
            <HStack
              spacing={2}
              bg={mainColor}
              color="white"
              fontSize={{ base: "xs", md: "md" }}
              fontWeight="bold"
              px={4}
              py={2}
              borderRadius="full"
              boxShadow="md"
              whiteSpace={"nowrap"}
            >
              <Icon as={FaBus} color="white" />
              <Text>
                {
                  formatTransportationInfo(
                    itinerary.transportationDetails,
                  ).split("\n")[0]
                }
              </Text>
            </HStack>
          )}

        {/* 精選景點數量標籤 */}
        <HStack
          spacing={2}
          bg={mainColor}
          color="white"
          fontSize={{ base: "xs", md: "md" }}
          fontWeight="bold"
          px={4}
          py={2}
          borderRadius="full"
          boxShadow="md"
          whiteSpace={"nowrap"}
        >
          <Icon as={FaMapMarkerAlt} color="white" />
          <Text>包含{attractionCount}個精選景點</Text>
        </HStack>
      </HStack>
    </Box>
  );
};

export default QuotationHeroCardV2;
