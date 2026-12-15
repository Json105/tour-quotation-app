"use client";

import { useEffect, use, useState, useRef } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Mousewheel, EffectFade } from "swiper/modules";

// 導入 Swiper 樣式
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "swiper/css/effect-fade";

import {
  Box,
  Container,
  VStack,
  Heading,
  Text,
  HStack,
  Divider,
  Image,
  Card,
  CardBody,
  Collapse,
  IconButton,
  useDisclosure,
  Spinner,
  Center,
  Badge,
  Flex,
  AspectRatio,
  Icon,
  Button,
  Grid,
  GridItem,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  useBreakpointValue,
} from "@chakra-ui/react";
import { ChevronDownIcon, ChevronUpIcon } from "@chakra-ui/icons";
import {
  FaMapMarkerAlt,
  FaUsers,
  FaHotel,
  FaUtensils,
  FaClock,
  FaCalendarAlt,
  FaChevronDown,
  FaChevronUp,
  FaChevronLeft,
  FaChevronRight,
  FaExternalLinkAlt,
  FaInfoCircle,
  FaGlobe,
} from "react-icons/fa";
import ReactMarkdown from "react-markdown";
import { getPublicItinerary } from "@/services/strapi/itinerary";
import { Itinerary, DailyItinerary } from "@/types/models/itinerary";
import QuotationHeroCard from "@/components/itineraries/QuotationHeroCard";
import {
  ITINERARY_FONT_SIZES,
  ITINERARY_SPACING,
  ITINERARY_COMPONENTS,
  getDailyGradient,
} from "@/styles/itinerary-responsive";
import { getSlideGradient } from "@/styles";
import { useItinerary } from "@/hooks/useItinerary";
import MarkdownRenderer from "@/components/common/MarkdownRenderer";

interface PublicItineraryPageProps {
  params: Promise<{
    id: string;
  }>;
}

// 每日行程投影片元件
function DayCard({
  daily,
  dayNumber,
}: {
  daily: DailyItinerary;
  dayNumber: number;
}) {
  // 使用 hook 取得共用的工具函數
  const { getAttractionImage, formatDate } = useItinerary();

  // 景點滑動狀態
  const [currentAttractionIndex, setCurrentAttractionIndex] = useState(0);
  const attractionSwiperRef = useRef<any>(null);

  // 餐食住宿 Modal 狀態控制
  const {
    isOpen: isModalOpen,
    onOpen: onModalOpen,
    onClose: onModalClose,
  } = useDisclosure();

  // 景點詳情 Modal 狀態控制
  const {
    isOpen: isAttractionModalOpen,
    onOpen: onAttractionModalOpen,
    onClose: onAttractionModalClose,
  } = useDisclosure();
  const [selectedAttraction, setSelectedAttraction] = useState<any>(null);

  // 響應式取得景點卡片寬度（數值形式，用於計算）
  const cardWidthValue =
    useBreakpointValue({ base: 120, md: 180, lg: 200 }) || 120;

  // 景點卡片間距
  const cardSpacing = 20;

  // 計算所有景點卡片的總寬度
  const calculateTotalWidth = (attractionCount: number) => {
    return (
      attractionCount * cardWidthValue + (attractionCount - 1) * cardSpacing
    );
  };

  // 容器最大寬度（根據不同斷點）
  const containerMaxWidth =
    useBreakpointValue({ base: 350, md: 768, lg: 1200 }) || 350;

  // 判斷是否需要滑動（總寬度是否超過容器寬度）
  const needsSwiper = daily.items?.attractions
    ? calculateTotalWidth(daily.items.attractions.length) > containerMaxWidth
    : false;

  // 使用集中管理的漸層背景色
  const getGradientColors = (dayNum: number) => {
    return getSlideGradient(dayNum);
  };

  // 開啟景點詳情 Modal (所有設備)
  const handleAttractionClick = (attraction: any, event: React.MouseEvent) => {
    setSelectedAttraction(attraction);
    onAttractionModalOpen();
  };

  // 景點卡片渲染組件
  const AttractionCard = ({
    attraction,
    index,
  }: {
    attraction: any;
    index: number;
  }) => (
    <Box
      position="relative"
      w={ITINERARY_COMPONENTS.attractionCard.width}
      h={ITINERARY_COMPONENTS.attractionCard.height}
      borderRadius={ITINERARY_COMPONENTS.attractionCard.borderRadius}
      overflow="hidden"
      shadow="lg"
      bg="white"
      border={ITINERARY_COMPONENTS.attractionCard.border}
      borderColor="whiteAlpha.400"
      cursor="pointer"
      transition="all 0.3s"
      _hover={{ transform: "scale(1.05)" }}
      onClick={(e) => handleAttractionClick(attraction, e)}
      flexShrink={0} // 防止卡片被壓縮
    >
      {/* 背景圖片 */}
      <Image
        src={getAttractionImage(attraction, index)}
        alt={attraction.name}
        objectFit="cover"
        w="full"
        h="full"
        fallbackSrc="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=600&fit=crop&crop=center"
        loading="lazy"
      />

      {/* 漸層遮罩 */}
      <Box
        position="absolute"
        top="0"
        left="0"
        right="0"
        bottom="0"
        bgGradient="linear(to-b, blackAlpha.200 0%, transparent 30%, transparent 70%, blackAlpha.600 100%)"
      />

      {/* 景點編號 - 左上角 */}
      <Box
        position="absolute"
        top={{ base: 2, md: 3, lg: 4 }}
        left={{ base: 2, md: 3, lg: 4 }}
        bg="whiteAlpha.900"
        color="gray.800"
        borderRadius="full"
        w={{ base: 6, md: 8, lg: 10 }}
        h={{ base: 6, md: 8, lg: 10 }}
        display="flex"
        alignItems="center"
        justifyContent="center"
        fontWeight="bold"
        fontSize={{ base: "xs", md: "sm", lg: "sm" }}
        backdropFilter="blur(10px)"
      >
        {index + 1}
      </Box>

      {/* 景點名稱 - 底部 */}
      <Box
        position="absolute"
        bottom="0"
        left="0"
        right="0"
        p={{ base: 2, md: 3, lg: 4 }}
        color="white"
      >
        <Text
          fontSize={{ base: "sm", md: "md", lg: "md" }}
          fontWeight="bold"
          textShadow="0 2px 8px rgba(0,0,0,0.8)"
          noOfLines={2}
          lineHeight="1.3"
          textAlign="center"
        >
          {attraction.name}
        </Text>
      </Box>
    </Box>
  );

  return (
    <Box
      w="full"
      h="100vh"
      bgGradient={getGradientColors(dayNumber)}
      color="white"
      display="flex"
      flexDirection="column"
      position="relative"
      overflow="hidden"
    >
      {/* 背景裝飾 */}
      <Box
        position="absolute"
        top="-50%"
        right="-50%"
        w="200%"
        h="200%"
        bgGradient="radial(circle, whiteAlpha.100 0%, transparent 70%)"
        pointerEvents="none"
      />

      {/* 內容區域 */}
      <Box flex={1} p={0} position="relative" zIndex={1}>
        {/* 日期標題區 - 滿版風格 */}
        <Box
          mb={ITINERARY_SPACING.elementSpacing}
          p={ITINERARY_SPACING.containerPadding}
          textAlign="center"
        >
          <VStack spacing={ITINERARY_SPACING.elementSpacing}>
            <Box
              bg="whiteAlpha.200"
              borderRadius="full"
              px={ITINERARY_SPACING.cardPadding}
              py={ITINERARY_SPACING.elementSpacing}
              backdropFilter="blur(10px)"
              border="1px solid"
              borderColor="whiteAlpha.300"
            >
              {/* 手機版：合併顯示 DAY 和日期 */}
              <Text
                fontSize={ITINERARY_FONT_SIZES.dayTitle}
                fontWeight="bold"
                display={{ base: "block", md: "none" }}
              >
                DAY {dayNumber} - {formatDate(daily.date)}
              </Text>
              {/* 桌面版：分開顯示 */}
              <Text
                fontSize={ITINERARY_FONT_SIZES.dayTitle}
                fontWeight="bold"
                display={{ base: "none", md: "block" }}
              >
                DAY {dayNumber}
              </Text>
            </Box>
            <VStack spacing={ITINERARY_SPACING.elementSpacing}>
              {/* 桌面版才顯示分開的日期 */}
              <Text
                fontSize={ITINERARY_FONT_SIZES.contentText}
                opacity={0.9}
                fontWeight="medium"
                display={{ base: "none", md: "block" }}
              >
                {formatDate(daily.date)}
              </Text>
              {daily.title && (
                <Heading
                  fontSize={ITINERARY_FONT_SIZES.sectionTitle}
                  fontWeight="bold"
                  textAlign="center"
                >
                  {daily.title}
                </Heading>
              )}
              {daily.description && (
                <Text
                  fontSize={ITINERARY_FONT_SIZES.contentText}
                  opacity={0.9}
                  lineHeight="1.6"
                  textAlign="center"
                  maxW={{ base: "full", md: "3xl", lg: "4xl" }}
                >
                  {daily.description}
                </Text>
              )}
            </VStack>
          </VStack>
        </Box>

        {/* 行程內容區 - 滿版網格佈局 */}
        <Box flex={1} overflow="hidden" maxH="calc(100vh - 300px)">
          <VStack spacing={2} align="stretch" flex={2}>
            {/* 景點區塊 - 智慧顯示模式 */}
            {daily.items?.attractions && daily.items.attractions.length > 0 && (
              <Box
                px={0}
                display="flex"
                justifyContent="center"
                alignItems="center"
                flexDirection="column"
                w="full"
              >
                <HStack
                  mb={ITINERARY_SPACING.sectionSpacing}
                  align="center"
                  justify="center"
                  flexWrap="wrap"
                >
                  <Icon
                    as={FaMapMarkerAlt}
                    color="white"
                    boxSize={ITINERARY_COMPONENTS.iconSizes.medium}
                  />
                  <Heading
                    fontSize={ITINERARY_FONT_SIZES.sectionTitle}
                    color="white"
                  ></Heading>
                  <Badge
                    colorScheme="whiteAlpha"
                    fontSize={ITINERARY_FONT_SIZES.smallText}
                    px={ITINERARY_SPACING.elementSpacing}
                    py={ITINERARY_SPACING.elementSpacing}
                    borderRadius="full"
                    bg="whiteAlpha.300"
                    color="white"
                  >
                    {daily.items.attractions.length} 個景點
                  </Badge>
                </HStack>

                {/* 條件式渲染：Swiper 或 HStack */}
                <Box position="relative" w="full" maxW="1200px">
                  {needsSwiper ? (
                    // 使用 Swiper（寬度不足時）
                    <>
                      <Swiper
                        ref={attractionSwiperRef}
                        spaceBetween={cardSpacing}
                        slidesPerView="auto"
                        centeredSlides={false}
                        grabCursor={true}
                        modules={[Navigation]}
                        navigation={{
                          nextEl: ".swiper-button-next-attraction",
                          prevEl: ".swiper-button-prev-attraction",
                        }}
                        onSlideChange={(swiper) =>
                          setCurrentAttractionIndex(swiper.realIndex)
                        }
                        style={{ padding: "20px 0" }}
                      >
                        {daily.items.attractions.map((attraction, index) => (
                          <SwiperSlide
                            key={`swiper-${index}`}
                            style={{ width: "auto" }}
                          >
                            <AttractionCard
                              attraction={attraction}
                              index={index}
                            />
                          </SwiperSlide>
                        ))}
                      </Swiper>

                      {/* 自定義導航按鈕 */}
                      {daily.items.attractions.length > 1 && (
                        <>
                          <Box
                            className="swiper-button-prev-attraction"
                            position="absolute"
                            left="10px"
                            top="50%"
                            transform="translateY(-50%)"
                            zIndex={10}
                            bg="whiteAlpha.800"
                            borderRadius="full"
                            w="40px"
                            h="40px"
                            display="flex"
                            alignItems="center"
                            justifyContent="center"
                            cursor="pointer"
                            transition="all 0.2s"
                            _hover={{
                              bg: "whiteAlpha.900",
                              transform: "translateY(-50%) scale(1.1)",
                            }}
                          >
                            <Icon as={FaChevronLeft} color="gray.700" />
                          </Box>
                          <Box
                            className="swiper-button-next-attraction"
                            position="absolute"
                            right="10px"
                            top="50%"
                            transform="translateY(-50%)"
                            zIndex={10}
                            bg="whiteAlpha.800"
                            borderRadius="full"
                            w="40px"
                            h="40px"
                            display="flex"
                            alignItems="center"
                            justifyContent="center"
                            cursor="pointer"
                            transition="all 0.2s"
                            _hover={{
                              bg: "whiteAlpha.900",
                              transform: "translateY(-50%) scale(1.1)",
                            }}
                          >
                            <Icon as={FaChevronRight} color="gray.700" />
                          </Box>
                        </>
                      )}

                      {/* 景點指示器 */}
                      {daily.items.attractions.length > 1 && (
                        <HStack justify="center" mt={4} spacing={2}>
                          {daily.items.attractions.map((attraction, index) => (
                            <Box
                              key={`indicator-${index}`}
                              w="8px"
                              h="8px"
                              borderRadius="full"
                              bg={
                                currentAttractionIndex === index
                                  ? "white"
                                  : "whiteAlpha.400"
                              }
                              cursor="pointer"
                              transition="all 0.2s"
                              onClick={() =>
                                attractionSwiperRef.current?.swiper?.slideTo(
                                  index,
                                )
                              }
                            />
                          ))}
                        </HStack>
                      )}
                    </>
                  ) : (
                    // 使用 HStack（寬度足夠時，全部顯示並置中）
                    <Box
                      display="flex"
                      justifyContent="center"
                      w="full"
                      py="20px"
                    >
                      <HStack spacing={`${cardSpacing}px`} justify="center">
                        {daily.items.attractions.map((attraction, index) => (
                          <AttractionCard
                            key={`hstack-${index}`}
                            attraction={attraction}
                            index={index}
                          />
                        ))}
                      </HStack>
                    </Box>
                  )}
                </Box>

                {/* 景點路線提示 - 只在需要滑動時顯示 */}
                {needsSwiper && (
                  <Text
                    textAlign="center"
                    fontSize="sm"
                    color="whiteAlpha.700"
                    mt={4}
                    fontStyle="italic"
                  >
                    👈👉 滑動查看所有景點
                  </Text>
                )}
              </Box>
            )}
          </VStack>

          {/* 餐食住宿按鈕 - 手機版 */}
          {(daily.items?.meals?.length || daily.items?.hotels?.length) && (
            <Box
              display={{ base: "block", md: "none" }}
              textAlign="center"
              mt={4}
            >
              <Button
                onClick={onModalOpen}
                variant="ghost"
                color="white"
                size="sm"
                bg="whiteAlpha.200"
                _hover={{ bg: "whiteAlpha.300" }}
                borderRadius="full"
                px={6}
                py={2}
                backdropFilter="blur(10px)"
                border="1px solid"
                borderColor="whiteAlpha.300"
              >
                <HStack spacing={2}>
                  <Icon as={FaUtensils} boxSize={4} />
                  <Text fontSize="sm">查看餐食住宿</Text>
                </HStack>
              </Button>
            </Box>
          )}

          {/* 餐食住宿 Modal - 滿版風格 */}
          <Modal
            isOpen={isModalOpen}
            onClose={onModalClose}
            size="lg"
            isCentered
          >
            <ModalOverlay bg="blackAlpha.800" backdropFilter="blur(10px)" />
            <ModalContent
              bgGradient={getGradientColors(dayNumber)}
              borderRadius="xl"
              mx={4}
              my={8}
              color="white"
              position="relative"
              overflow="hidden"
            >
              {/* 背景裝飾 */}
              <Box
                position="absolute"
                top="-50%"
                right="-50%"
                w="200%"
                h="200%"
                bgGradient="radial(circle, whiteAlpha.100 0%, transparent 70%)"
                pointerEvents="none"
              />

              <ModalHeader
                textAlign="center"
                py={6}
                position="relative"
                zIndex={1}
              >
                <VStack spacing={4}>
                  <Box
                    bg="whiteAlpha.200"
                    borderRadius="full"
                    px={6}
                    py={3}
                    backdropFilter="blur(10px)"
                    border="1px solid"
                    borderColor="whiteAlpha.300"
                  >
                    <HStack justify="center" spacing={3}>
                      <Icon as={FaCalendarAlt} boxSize={5} />
                      <Text fontSize="lg" fontWeight="bold">
                        DAY {dayNumber} 餐食住宿
                      </Text>
                    </HStack>
                  </Box>
                </VStack>
              </ModalHeader>
              <ModalCloseButton
                color="white"
                _hover={{ bg: "whiteAlpha.200" }}
                position="absolute"
                top={4}
                right={4}
                zIndex={2}
              />

              <ModalBody py={6} position="relative" zIndex={1}>
                <VStack spacing={6} align="stretch">
                  {/* 餐食區塊 */}
                  {daily.items?.meals && daily.items.meals.length > 0 && (
                    <Box>
                      <HStack mb={4} justify="center">
                        <Box
                          bg="whiteAlpha.200"
                          borderRadius="full"
                          px={4}
                          py={2}
                          backdropFilter="blur(10px)"
                          border="1px solid"
                          borderColor="whiteAlpha.300"
                        >
                          <HStack spacing={2}>
                            <Icon as={FaUtensils} color="white" boxSize={4} />
                            <Text fontSize="md" fontWeight="bold" color="white">
                              餐食安排
                            </Text>
                          </HStack>
                        </Box>
                      </HStack>
                      <VStack spacing={3} align="stretch">
                        {daily.items.meals.map((meal, index) => {
                          // 智慧判斷餐食時間
                          const getMealTimeLabel = (
                            mealName: string,
                            index: number,
                          ) => {
                            const name = mealName.toLowerCase();
                            if (
                              name.includes("早") ||
                              name.includes("breakfast")
                            ) {
                              return "早餐";
                            } else if (
                              name.includes("午") ||
                              name.includes("lunch")
                            ) {
                              return "午餐";
                            } else if (
                              name.includes("晚") ||
                              name.includes("dinner")
                            ) {
                              return "晚餐";
                            } else {
                              const mealTypes = ["早餐", "午餐", "晚餐"];
                              return mealTypes[index % 3];
                            }
                          };

                          const mealTime = getMealTimeLabel(meal.name, index);

                          return (
                            <Box
                              key={`modal-meal-${index}`}
                              p={4}
                              bg="whiteAlpha.200"
                              borderRadius="xl"
                              border="1px solid"
                              borderColor="whiteAlpha.300"
                              backdropFilter="blur(10px)"
                            >
                              <HStack align="center" spacing={3}>
                                <Box
                                  bg="whiteAlpha.300"
                                  borderRadius="full"
                                  px={3}
                                  py={1}
                                  minW="50px"
                                  textAlign="center"
                                >
                                  <Text
                                    fontSize="sm"
                                    fontWeight="bold"
                                    color="white"
                                  >
                                    {mealTime}
                                  </Text>
                                </Box>
                                <Text
                                  fontSize="md"
                                  color="white"
                                  fontWeight="medium"
                                  lineHeight="1.5"
                                >
                                  {meal.name}
                                </Text>
                              </HStack>
                            </Box>
                          );
                        })}
                      </VStack>
                    </Box>
                  )}

                  {/* 住宿區塊 */}
                  {daily.items?.hotels && daily.items.hotels.length > 0 && (
                    <Box>
                      <HStack mb={4} justify="center">
                        <Box
                          bg="whiteAlpha.200"
                          borderRadius="full"
                          px={4}
                          py={2}
                          backdropFilter="blur(10px)"
                          border="1px solid"
                          borderColor="whiteAlpha.300"
                        >
                          <HStack spacing={2}>
                            <Icon as={FaHotel} color="white" boxSize={4} />
                            <Text fontSize="md" fontWeight="bold" color="white">
                              住宿安排
                            </Text>
                          </HStack>
                        </Box>
                      </HStack>
                      <VStack spacing={3} align="stretch">
                        {daily.items.hotels.map((hotel, index) => (
                          <Box
                            key={`modal-hotel-${index}`}
                            p={4}
                            bg="whiteAlpha.200"
                            borderRadius="xl"
                            border="1px solid"
                            borderColor="whiteAlpha.300"
                            backdropFilter="blur(10px)"
                          >
                            <VStack spacing={3} align="stretch">
                              <HStack align="center" spacing={3}>
                                <Box
                                  bg="whiteAlpha.300"
                                  borderRadius="full"
                                  px={3}
                                  py={1}
                                  minW="50px"
                                  textAlign="center"
                                >
                                  <Text
                                    fontSize="sm"
                                    fontWeight="bold"
                                    color="white"
                                  >
                                    住宿
                                  </Text>
                                </Box>
                                <Text
                                  fontSize="md"
                                  color="white"
                                  fontWeight="medium"
                                  lineHeight="1.5"
                                  flex={1}
                                >
                                  {hotel.name}
                                </Text>
                              </HStack>

                              {/* 飯店描述 */}
                              {hotel.description && (
                                <Text
                                  fontSize="sm"
                                  color="whiteAlpha.900"
                                  lineHeight="1.5"
                                  textAlign="center"
                                >
                                  {hotel.description}
                                </Text>
                              )}

                              {/* 官方網站連結 */}
                              {hotel.websiteUrl && (
                                <Box textAlign="center">
                                  <Button
                                    as="a"
                                    href={hotel.websiteUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    size="sm"
                                    variant="outline"
                                    color="white"
                                    borderColor="whiteAlpha.500"
                                    bg="whiteAlpha.100"
                                    _hover={{
                                      bg: "whiteAlpha.300",
                                      borderColor: "white",
                                      transform: "translateY(-1px)",
                                    }}
                                    borderRadius="full"
                                    px={4}
                                    py={2}
                                    backdropFilter="blur(5px)"
                                    transition="all 0.3s"
                                  >
                                    <HStack spacing={1}>
                                      <Icon as={FaGlobe} boxSize={3} />
                                      <Text fontSize="xs" fontWeight="medium">
                                        官方網站
                                      </Text>
                                      <Icon
                                        as={FaExternalLinkAlt}
                                        boxSize={2}
                                      />
                                    </HStack>
                                  </Button>
                                </Box>
                              )}
                            </VStack>
                          </Box>
                        ))}
                      </VStack>
                    </Box>
                  )}
                </VStack>
              </ModalBody>

              <ModalFooter
                justifyContent="center"
                py={6}
                position="relative"
                zIndex={1}
              >
                <Button
                  onClick={onModalClose}
                  variant="ghost"
                  color="white"
                  bg="whiteAlpha.200"
                  _hover={{ bg: "whiteAlpha.300" }}
                  borderRadius="full"
                  px={6}
                  py={2}
                  backdropFilter="blur(10px)"
                  border="1px solid"
                  borderColor="whiteAlpha.300"
                >
                  關閉
                </Button>
              </ModalFooter>
            </ModalContent>
          </Modal>

          {/* 景點詳情 Modal - 滿版風格 */}
          <Modal
            isOpen={isAttractionModalOpen}
            onClose={onAttractionModalClose}
            size="lg"
            isCentered
          >
            <ModalOverlay bg="blackAlpha.800" backdropFilter="blur(10px)" />
            <ModalContent
              bgGradient={getGradientColors(dayNumber)}
              borderRadius="xl"
              mx={4}
              my={8}
              color="white"
              position="relative"
              overflow="hidden"
            >
              {/* 背景裝飾 */}
              <Box
                position="absolute"
                top="-50%"
                right="-50%"
                w="200%"
                h="200%"
                bgGradient="radial(circle, whiteAlpha.100 0%, transparent 70%)"
                pointerEvents="none"
              />

              <ModalHeader
                textAlign="center"
                py={6}
                position="relative"
                zIndex={1}
              >
                <VStack spacing={4}>
                  <Box
                    bg="whiteAlpha.200"
                    borderRadius="full"
                    px={6}
                    py={3}
                    backdropFilter="blur(10px)"
                    border="1px solid"
                    borderColor="whiteAlpha.300"
                  >
                    <HStack justify="center" spacing={3}>
                      <Icon as={FaMapMarkerAlt} boxSize={5} />
                      <Text fontSize="lg" fontWeight="bold">
                        {selectedAttraction?.name}
                      </Text>
                    </HStack>
                  </Box>
                </VStack>
              </ModalHeader>
              <ModalCloseButton
                color="white"
                _hover={{ bg: "whiteAlpha.200" }}
                position="absolute"
                top={4}
                right={4}
                zIndex={2}
              />

              <ModalBody py={6} position="relative" zIndex={1}>
                <VStack spacing={6} align="stretch">
                  {/* 景點圖片 */}
                  <Box textAlign="center">
                    <Image
                      src={getAttractionImage(selectedAttraction || {}, 0)}
                      alt={selectedAttraction?.name}
                      borderRadius="xl"
                      maxH="200px"
                      w="auto"
                      mx="auto"
                      fallbackSrc="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop&crop=center"
                      loading="lazy"
                    />
                  </Box>

                  {/* 景點描述 */}
                  {selectedAttraction?.description && (
                    <Box>
                      <HStack mb={4} justify="center">
                        <Box
                          bg="whiteAlpha.200"
                          borderRadius="full"
                          px={4}
                          py={2}
                          backdropFilter="blur(10px)"
                          border="1px solid"
                          borderColor="whiteAlpha.300"
                        >
                          <HStack spacing={2}>
                            <Icon as={FaInfoCircle} color="white" boxSize={4} />
                            <Text fontSize="md" fontWeight="bold" color="white">
                              景點介紹
                            </Text>
                          </HStack>
                        </Box>
                      </HStack>
                      <Box
                        p={4}
                        bg="whiteAlpha.200"
                        borderRadius="xl"
                        border="1px solid"
                        borderColor="whiteAlpha.300"
                        backdropFilter="blur(10px)"
                        maxH={{ base: "200px", md: "300px" }}
                        overflowY="auto"
                      >
                        <Text
                          fontSize="md"
                          color="white"
                          lineHeight="1.6"
                          textAlign="center"
                          whiteSpace="pre-wrap"
                        >
                          {selectedAttraction.description}
                        </Text>
                      </Box>
                    </Box>
                  )}

                  {/* 官方網站連結 */}
                  {selectedAttraction?.websiteUrl && (
                    <Box textAlign="center">
                      <Button
                        as="a"
                        href={selectedAttraction.websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        variant="outline"
                        color="white"
                        borderColor="whiteAlpha.400"
                        bg="whiteAlpha.200"
                        _hover={{
                          bg: "whiteAlpha.300",
                          borderColor: "white",
                          transform: "translateY(-2px)",
                        }}
                        borderRadius="full"
                        px={6}
                        py={3}
                        backdropFilter="blur(10px)"
                        transition="all 0.3s"
                      >
                        <HStack spacing={2}>
                          <Icon as={FaGlobe} boxSize={4} />
                          <Text fontSize="md" fontWeight="medium">
                            訪問官方網站
                          </Text>
                          <Icon as={FaExternalLinkAlt} boxSize={3} />
                        </HStack>
                      </Button>
                    </Box>
                  )}
                </VStack>
              </ModalBody>

              <ModalFooter
                justifyContent="center"
                py={6}
                position="relative"
                zIndex={1}
              >
                <Button
                  onClick={onAttractionModalClose}
                  variant="ghost"
                  color="white"
                  bg="whiteAlpha.200"
                  _hover={{ bg: "whiteAlpha.300" }}
                  borderRadius="full"
                  px={6}
                  py={2}
                  backdropFilter="blur(10px)"
                  border="1px solid"
                  borderColor="whiteAlpha.300"
                >
                  關閉
                </Button>
              </ModalFooter>
            </ModalContent>
          </Modal>

          {/* 桌面版：橫向顯示餐食住宿 */}
          <Box
            display={{ base: "none", md: "block" }}
            mt={{ base: 2, md: 3, lg: 4 }}
          >
            <HStack
              spacing={{ md: 8, lg: 12 }}
              align="start"
              justify="center"
              wrap="wrap"
            >
              {/* 餐食區塊 */}
              {daily.items?.meals && daily.items.meals.length > 0 && (
                <VStack spacing={3} align="center">
                  <HStack spacing={2}>
                    <Icon
                      as={FaUtensils}
                      color="white"
                      boxSize={{ md: 5, lg: 6 }}
                    />
                    <Text
                      fontSize={{ md: "md", lg: "lg" }}
                      fontWeight="bold"
                      color="white"
                    >
                      餐食
                    </Text>
                  </HStack>
                  <HStack spacing={4} wrap="wrap" justify="center">
                    {daily.items.meals.map((meal, index) => {
                      // 智慧判斷餐食時間
                      const getMealTimeLabel = (
                        mealName: string,
                        index: number,
                      ) => {
                        const name = mealName.toLowerCase();
                        if (name.includes("早") || name.includes("breakfast")) {
                          return "早餐";
                        } else if (
                          name.includes("午") ||
                          name.includes("lunch")
                        ) {
                          return "午餐";
                        } else if (
                          name.includes("晚") ||
                          name.includes("dinner")
                        ) {
                          return "晚餐";
                        } else {
                          const mealTypes = ["早餐", "午餐", "晚餐"];
                          return mealTypes[index % 3];
                        }
                      };

                      const mealTime = getMealTimeLabel(meal.name, index);

                      return (
                        <Text
                          key={`desktop-meal-${index}`}
                          fontSize={{ md: "sm", lg: "md" }}
                          color="whiteAlpha.900"
                          lineHeight="1.5"
                          textAlign="center"
                          whiteSpace="nowrap"
                        >
                          <Text as="span" fontWeight="bold" color="white">
                            {mealTime}：
                          </Text>
                          {meal.name}
                        </Text>
                      );
                    })}
                  </HStack>
                </VStack>
              )}

              {/* 住宿區塊 */}
              {daily.items?.hotels && daily.items.hotels.length > 0 && (
                <VStack spacing={3} align="center">
                  <HStack spacing={2}>
                    <Icon
                      as={FaHotel}
                      color="white"
                      boxSize={{ md: 5, lg: 6 }}
                    />
                    <Text
                      fontSize={{ md: "md", lg: "lg" }}
                      fontWeight="bold"
                      color="white"
                    >
                      住宿
                    </Text>
                  </HStack>
                  <HStack spacing={4} wrap="wrap" justify="center">
                    {daily.items.hotels.map((hotel, index) => (
                      <Text
                        key={`desktop-hotel-${index}`}
                        fontSize={{ md: "sm", lg: "md" }}
                        color="whiteAlpha.900"
                        lineHeight="1.5"
                        textAlign="center"
                        cursor={hotel.websiteUrl ? "pointer" : "default"}
                        textDecoration={hotel.websiteUrl ? "underline" : "none"}
                        _hover={{
                          color: hotel.websiteUrl ? "white" : "whiteAlpha.900",
                          textDecoration: hotel.websiteUrl
                            ? "underline"
                            : "none",
                        }}
                        onClick={
                          hotel.websiteUrl
                            ? () =>
                                window.open(
                                  hotel.websiteUrl,
                                  "_blank",
                                  "noopener,noreferrer",
                                )
                            : undefined
                        }
                        transition="all 0.2s"
                        whiteSpace="nowrap"
                      >
                        {hotel.name}
                      </Text>
                    ))}
                  </HStack>
                </VStack>
              )}
            </HStack>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

// 報價投影片元件
function QuotationSlide({ itinerary }: { itinerary: Itinerary }) {
  // Modal 狀態控制
  const {
    isOpen: isMiniTourInfoOpen,
    onOpen: onMiniTourInfoOpen,
    onClose: onMiniTourInfoClose,
  } = useDisclosure();
  const {
    isOpen: isCostInclusionsOpen,
    onOpen: onCostInclusionsOpen,
    onClose: onCostInclusionsClose,
  } = useDisclosure();
  const {
    isOpen: isCostExclusionsOpen,
    onOpen: onCostExclusionsOpen,
    onClose: onCostExclusionsClose,
  } = useDisclosure();

  const quotationSheet = itinerary.quotationSheet;

  return (
    <Box
      w="full"
      h="100vh"
      bgGradient={getSlideGradient(0, "quotation")}
      position="relative"
      overflow="hidden"
    >
      <QuotationHeroCard itinerary={itinerary} isFullScreen={true} />

      {/* 懸浮按鈕區域 */}
      {quotationSheet && (
        <VStack
          position="absolute"
          bottom={{ base: 20, md: 8, lg: 12 }}
          left="50%"
          transform="translateX(-50%)"
          spacing={3}
          zIndex="overlay"
        >
          {/* 第一行：小團參團須知按鈕 */}
          {quotationSheet.miniTourInfo && (
            <Button
              onClick={onMiniTourInfoOpen}
              size={{ base: "sm", md: "md" }}
              bg="whiteAlpha.200"
              color="white"
              _hover={{ bg: "whiteAlpha.300", transform: "translateY(-2px)" }}
              backdropFilter="blur(10px)"
              border="1px solid"
              borderColor="whiteAlpha.300"
              borderRadius="full"
              px={{ base: 4, md: 6 }}
              py={{ base: 2, md: 3 }}
              fontSize={{ base: "xs", md: "sm" }}
              fontWeight="medium"
              transition="all 0.3s"
              maxW="280px"
            >
              <HStack spacing={2}>
                <Icon as={FaInfoCircle} boxSize={{ base: 3, md: 4 }} />
                <Text>小團參團須知&報名流程</Text>
              </HStack>
            </Button>
          )}

          {/* 第二行：費用包含和不包含按鈕 */}
          {(quotationSheet.costInclusions || quotationSheet.costExclusions) && (
            <HStack spacing={2}>
              {/* 行程費用包含按鈕 */}
              {quotationSheet.costInclusions && (
                <Button
                  onClick={onCostInclusionsOpen}
                  size={{ base: "sm", md: "md" }}
                  bg="whiteAlpha.200"
                  color="white"
                  _hover={{
                    bg: "whiteAlpha.300",
                    transform: "translateY(-2px)",
                  }}
                  backdropFilter="blur(10px)"
                  border="1px solid"
                  borderColor="whiteAlpha.300"
                  borderRadius="full"
                  px={{ base: 3, md: 6 }}
                  py={{ base: 2, md: 3 }}
                  fontSize={{ base: "xs", md: "sm" }}
                  fontWeight="medium"
                  transition="all 0.3s"
                  maxW={{ base: "130px", md: "280px" }}
                >
                  <HStack spacing={1}>
                    <Icon as={FaInfoCircle} boxSize={{ base: 3, md: 4 }} />
                    <Text>費用包含</Text>
                  </HStack>
                </Button>
              )}

              {/* 行程費用不包含按鈕 */}
              {quotationSheet.costExclusions && (
                <Button
                  onClick={onCostExclusionsOpen}
                  size={{ base: "sm", md: "md" }}
                  bg="whiteAlpha.200"
                  color="white"
                  _hover={{
                    bg: "whiteAlpha.300",
                    transform: "translateY(-2px)",
                  }}
                  backdropFilter="blur(10px)"
                  border="1px solid"
                  borderColor="whiteAlpha.300"
                  borderRadius="full"
                  px={{ base: 3, md: 6 }}
                  py={{ base: 2, md: 3 }}
                  fontSize={{ base: "xs", md: "sm" }}
                  fontWeight="medium"
                  transition="all 0.3s"
                  maxW={{ base: "130px", md: "280px" }}
                >
                  <HStack spacing={1}>
                    <Icon as={FaInfoCircle} boxSize={{ base: 3, md: 4 }} />
                    <Text>費用不包含</Text>
                  </HStack>
                </Button>
              )}
            </HStack>
          )}
        </VStack>
      )}

      {/* 小團參團須知 Modal */}
      <Modal
        isOpen={isMiniTourInfoOpen}
        onClose={onMiniTourInfoClose}
        size="lg"
        isCentered
      >
        <ModalOverlay bg="blackAlpha.800" backdropFilter="blur(10px)" />
        <ModalContent
          bgGradient={getSlideGradient(0, "quotation")}
          borderRadius="xl"
          mx={4}
          my={8}
          color="white"
          position="relative"
          overflow="hidden"
        >
          {/* 背景裝飾 */}
          <Box
            position="absolute"
            top="-50%"
            right="-50%"
            w="200%"
            h="200%"
            bgGradient="radial(circle, whiteAlpha.100 0%, transparent 70%)"
            pointerEvents="none"
          />

          <ModalHeader textAlign="center" py={6} position="relative" zIndex={1}>
            <VStack spacing={4}>
              <Box
                bg="whiteAlpha.200"
                borderRadius="full"
                px={6}
                py={3}
                backdropFilter="blur(10px)"
                border="1px solid"
                borderColor="whiteAlpha.300"
              >
                <HStack justify="center" spacing={3}>
                  <Icon as={FaInfoCircle} boxSize={5} />
                  <Text fontSize="lg" fontWeight="bold">
                    小團參團須知&報名流程
                  </Text>
                </HStack>
              </Box>
            </VStack>
          </ModalHeader>
          <ModalCloseButton
            color="white"
            _hover={{ bg: "whiteAlpha.200" }}
            position="absolute"
            top={4}
            right={4}
            zIndex={2}
          />

          <ModalBody py={6} position="relative" zIndex={1}>
            <Box
              p={4}
              bg="whiteAlpha.200"
              borderRadius="xl"
              border="1px solid"
              borderColor="whiteAlpha.300"
              backdropFilter="blur(10px)"
              maxH={{ base: "300px", md: "400px" }}
              overflowY="auto"
            >
              <Box
                color="white"
                sx={{ "& a": { textDecoration: "underline" } }}
              >
                <MarkdownRenderer
                  content={quotationSheet?.miniTourInfo || ""}
                  colors={{
                    primary: "white",
                    secondary: "whiteAlpha.900",
                    link: "whiteAlpha.800",
                    linkHover: "white",
                  }}
                />
              </Box>
            </Box>
          </ModalBody>

          <ModalFooter
            justifyContent="center"
            py={6}
            position="relative"
            zIndex={1}
          >
            <Button
              onClick={onMiniTourInfoClose}
              variant="ghost"
              color="white"
              bg="whiteAlpha.200"
              _hover={{ bg: "whiteAlpha.300" }}
              borderRadius="full"
              px={6}
              py={2}
              backdropFilter="blur(10px)"
              border="1px solid"
              borderColor="whiteAlpha.300"
            >
              關閉
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* 行程費用包含 Modal */}
      <Modal
        isOpen={isCostInclusionsOpen}
        onClose={onCostInclusionsClose}
        size="lg"
        isCentered
        scrollBehavior="inside"
      >
        <ModalOverlay bg="blackAlpha.800" backdropFilter="blur(10px)" />
        <ModalContent
          bgGradient={getSlideGradient(0, "quotation")}
          borderRadius="xl"
          mx={4}
          my={{ base: 4, md: 8 }}
          maxH={{ base: "90vh", md: "80vh" }}
          color="white"
          position="relative"
          overflow="hidden"
        >
          {/* 背景裝飾 */}
          <Box
            position="absolute"
            top="-50%"
            right="-50%"
            w="200%"
            h="200%"
            bgGradient="radial(circle, whiteAlpha.100 0%, transparent 70%)"
            pointerEvents="none"
          />

          <ModalHeader
            textAlign="center"
            py={6}
            position="relative"
            zIndex={1}
            flexShrink={0}
          >
            <VStack spacing={4}>
              <Box
                bg="whiteAlpha.200"
                borderRadius="full"
                px={6}
                py={3}
                backdropFilter="blur(10px)"
                border="1px solid"
                borderColor="whiteAlpha.300"
              >
                <HStack justify="center" spacing={3}>
                  <Icon as={FaInfoCircle} boxSize={5} />
                  <Text fontSize="lg" fontWeight="bold">
                    行程費用包含
                  </Text>
                </HStack>
              </Box>
            </VStack>
          </ModalHeader>
          <ModalCloseButton
            color="white"
            _hover={{ bg: "whiteAlpha.200" }}
            position="absolute"
            top={4}
            right={4}
            zIndex={2}
          />

          <ModalBody
            py={6}
            position="relative"
            zIndex={1}
            overflowY="auto"
            flex={1}
          >
            <Box
              p={4}
              bg="whiteAlpha.200"
              borderRadius="xl"
              border="1px solid"
              borderColor="whiteAlpha.300"
              backdropFilter="blur(10px)"
            >
              <Box
                color="white"
                sx={{ "& a": { textDecoration: "underline" } }}
              >
                <MarkdownRenderer
                  content={quotationSheet?.costInclusions || ""}
                  colors={{
                    primary: "white",
                    secondary: "whiteAlpha.900",
                    link: "whiteAlpha.800",
                    linkHover: "white",
                  }}
                />
              </Box>
            </Box>
          </ModalBody>

          <ModalFooter
            justifyContent="center"
            py={6}
            position="relative"
            zIndex={1}
            flexShrink={0}
          >
            <Button
              onClick={onCostInclusionsClose}
              variant="ghost"
              color="white"
              bg="whiteAlpha.200"
              _hover={{ bg: "whiteAlpha.300" }}
              borderRadius="full"
              px={6}
              py={2}
              backdropFilter="blur(10px)"
              border="1px solid"
              borderColor="whiteAlpha.300"
            >
              關閉
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* 行程費用不包含 Modal */}
      <Modal
        isOpen={isCostExclusionsOpen}
        onClose={onCostExclusionsClose}
        size="lg"
        isCentered
        scrollBehavior="inside"
      >
        <ModalOverlay bg="blackAlpha.800" backdropFilter="blur(10px)" />
        <ModalContent
          bgGradient={getSlideGradient(0, "quotation")}
          borderRadius="xl"
          mx={4}
          my={{ base: 4, md: 8 }}
          maxH={{ base: "90vh", md: "80vh" }}
          color="white"
          position="relative"
          overflow="hidden"
        >
          {/* 背景裝飾 */}
          <Box
            position="absolute"
            top="-50%"
            right="-50%"
            w="200%"
            h="200%"
            bgGradient="radial(circle, whiteAlpha.100 0%, transparent 70%)"
            pointerEvents="none"
          />

          <ModalHeader
            textAlign="center"
            py={6}
            position="relative"
            zIndex={1}
            flexShrink={0}
          >
            <VStack spacing={4}>
              <Box
                bg="whiteAlpha.200"
                borderRadius="full"
                px={6}
                py={3}
                backdropFilter="blur(10px)"
                border="1px solid"
                borderColor="whiteAlpha.300"
              >
                <HStack justify="center" spacing={3}>
                  <Icon as={FaInfoCircle} boxSize={5} />
                  <Text fontSize="lg" fontWeight="bold">
                    行程費用不包含
                  </Text>
                </HStack>
              </Box>
            </VStack>
          </ModalHeader>
          <ModalCloseButton
            color="white"
            _hover={{ bg: "whiteAlpha.200" }}
            position="absolute"
            top={4}
            right={4}
            zIndex={2}
          />

          <ModalBody
            py={6}
            position="relative"
            zIndex={1}
            overflowY="auto"
            flex={1}
          >
            <Box
              p={4}
              bg="whiteAlpha.200"
              borderRadius="xl"
              border="1px solid"
              borderColor="whiteAlpha.300"
              backdropFilter="blur(10px)"
            >
              <Box
                color="white"
                sx={{ "& a": { textDecoration: "underline" } }}
              >
                <MarkdownRenderer
                  content={quotationSheet?.costExclusions || ""}
                  colors={{
                    primary: "white",
                    secondary: "whiteAlpha.900",
                    link: "whiteAlpha.800",
                    linkHover: "white",
                  }}
                />
              </Box>
            </Box>
          </ModalBody>

          <ModalFooter
            justifyContent="center"
            py={6}
            position="relative"
            zIndex={1}
            flexShrink={0}
          >
            <Button
              onClick={onCostExclusionsClose}
              variant="ghost"
              color="white"
              bg="whiteAlpha.200"
              _hover={{ bg: "whiteAlpha.300" }}
              borderRadius="full"
              px={6}
              py={2}
              backdropFilter="blur(10px)"
              border="1px solid"
              borderColor="whiteAlpha.300"
            >
              關閉
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Box>
  );
}

export default function PublicItineraryPage({
  params,
}: PublicItineraryPageProps) {
  const { id } = use(params);
  const [itinerary, setItinerary] = useState<Itinerary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentSlide, setCurrentSlide] = useState(0);
  const mainSwiperRef = useRef<any>(null);

  // 使用 hook 取得共用的工具函數
  const { formatDepartureDate, shouldShowQuotationInfo } = useItinerary();

  useEffect(() => {
    const loadData = async (): Promise<void> => {
      try {
        setIsLoading(true);
        setError(null);
        const data = await getPublicItinerary(id);
        if (!data) {
          setError("找不到此行程");
        } else {
          setItinerary(data);
        }
      } catch (error) {
        console.error("載入資料失敗:", error);
        setError(error instanceof Error ? error.message : "載入資料失敗");
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, [id]);

  // 滾動到指定投影片
  const scrollToSlide = (slideIndex: number) => {
    if (mainSwiperRef.current?.swiper) {
      mainSwiperRef.current.swiper.slideTo(slideIndex);
    }
  };

  // 載入中狀態
  if (isLoading) {
    return (
      <Container maxW="container.lg" py={8}>
        <Center minH="50vh">
          <VStack spacing={4}>
            <Spinner size="xl" color="blue.500" thickness="4px" />
            <Text color="gray.600">載入行程中...</Text>
          </VStack>
        </Center>
      </Container>
    );
  }

  // 錯誤狀態
  if (error || !itinerary) {
    return (
      <Container maxW="container.lg" py={8}>
        <Center minH="50vh">
          <VStack spacing={4}>
            <Text fontSize="6xl">😔</Text>
            <Text color="gray.600" textAlign="center">
              {error || "找不到此行程"}
            </Text>
          </VStack>
        </Center>
      </Container>
    );
  }

  // 計算總投影片數：標題頁 + 每日行程 + (條件性)報價頁 + 感謝頁
  const totalSlides =
    (itinerary?.dailyItineraries?.length || 0) +
    2 +
    (shouldShowQuotationInfo(
      itinerary?.quotationType || "",
      itinerary?.sellingPrice,
    )
      ? 1
      : 0);

  return (
    <Box position="relative" h="100vh" overflow="hidden">
      {/* 主要 Swiper - 垂直滾動 */}
      <Swiper
        ref={mainSwiperRef}
        direction="vertical"
        slidesPerView={1}
        spaceBetween={0}
        mousewheel={true}
        pagination={{
          clickable: true,
          renderBullet: (index, className) => {
            return `<span class="${className}" style="
              width: 12px; 
              height: 12px; 
              background: ${index === currentSlide ? "#3182ce" : "rgba(255,255,255,0.5)"}; 
              border-radius: 50%;
              margin: 4px;
              cursor: pointer;
              transition: all 0.3s;
            "></span>`;
          },
        }}
        modules={[Mousewheel, Pagination]}
        onSlideChange={(swiper) => setCurrentSlide(swiper.activeIndex)}
        style={{ height: "100vh" }}
      >
        {/* 投影片 1: 標題頁 */}
        <SwiperSlide>
          <Box
            minH="100vh"
            display="flex"
            alignItems="center"
            justifyContent="center"
            bgGradient={getSlideGradient(0, "title")}
            color="white"
            position="relative"
          >
            <Container
              maxW={{
                base: "container.sm",
                md: "container.md",
                lg: "container.lg",
              }}
            >
              <VStack
                spacing={{ base: 6, md: 8, lg: 12 }}
                align="center"
                textAlign="center"
              >
                <VStack spacing={{ base: 2, md: 3, lg: 4 }}>
                  <Heading
                    fontSize={{
                      base: "hero-sm",
                      md: "hero-md",
                      lg: "hero-lg",
                      xl: "hero-xl",
                    }}
                    lineHeight="1.2"
                  >
                    {itinerary.name}
                  </Heading>
                  {itinerary.subtitle && (
                    <Text
                      fontSize={{
                        base: "subtitle-sm",
                        md: "subtitle-md",
                        lg: "subtitle-lg",
                      }}
                      opacity={0.9}
                      lineHeight="1.4"
                      maxW={{ base: "full", md: "xl", lg: "2xl" }}
                    >
                      {itinerary.subtitle}
                    </Text>
                  )}
                </VStack>

                {/* 基本資訊卡片 */}
                <HStack
                  spacing={{ base: 6, md: 8, lg: 12 }}
                  flexWrap="wrap"
                  justify="center"
                >
                  <VStack
                    spacing={{ base: 2, md: 3, lg: 4 }}
                    bg="whiteAlpha.200"
                    p={{ base: 4, md: 5, lg: 6 }}
                    borderRadius="xl"
                    minW={{ base: "140px", md: "180px", lg: "200px" }}
                  >
                    <Icon
                      as={FaCalendarAlt}
                      boxSize={{ base: 8, md: 10, lg: 12 }}
                    />
                    <Text
                      fontSize={{ base: "xs", md: "sm", lg: "sm" }}
                      opacity={0.8}
                    >
                      出發日期
                    </Text>
                    <Text
                      fontSize={{ base: "sm", md: "md", lg: "md" }}
                      fontWeight="bold"
                    >
                      {formatDepartureDate(itinerary.departureDate)}
                    </Text>
                  </VStack>
                  <VStack
                    spacing={{ base: 2, md: 3, lg: 4 }}
                    bg="whiteAlpha.200"
                    p={{ base: 4, md: 5, lg: 6 }}
                    borderRadius="xl"
                    minW={{ base: "140px", md: "180px", lg: "200px" }}
                  >
                    <Icon as={FaClock} boxSize={{ base: 8, md: 10, lg: 12 }} />
                    <Text
                      fontSize={{ base: "xs", md: "sm", lg: "sm" }}
                      opacity={0.8}
                    >
                      旅遊天數
                    </Text>
                    <Text
                      fontSize={{ base: "sm", md: "md", lg: "md" }}
                      fontWeight="bold"
                    >
                      {itinerary.duration}天
                    </Text>
                  </VStack>
                  <VStack
                    spacing={{ base: 2, md: 3, lg: 4 }}
                    bg="whiteAlpha.200"
                    p={{ base: 4, md: 5, lg: 6 }}
                    borderRadius="xl"
                    minW={{ base: "140px", md: "180px", lg: "200px" }}
                  >
                    <Icon as={FaUsers} boxSize={{ base: 8, md: 10, lg: 12 }} />
                    <Text
                      fontSize={{ base: "xs", md: "sm", lg: "sm" }}
                      opacity={0.8}
                    >
                      成團人數
                    </Text>
                    <Text
                      fontSize={{ base: "sm", md: "md", lg: "md" }}
                      fontWeight="bold"
                    >
                      {itinerary.numberOfTravelers}人
                    </Text>
                  </VStack>
                </HStack>
              </VStack>
            </Container>

            {/* 向下滾動提示 */}
            <Box
              position="absolute"
              bottom={{ base: 6, md: 8, lg: 12 }}
              left="50%"
              transform="translateX(-50%)"
              cursor="pointer"
              onClick={() => scrollToSlide(1)}
              _hover={{ transform: "translateX(-50%) translateY(-5px)" }}
              transition="all 0.3s"
            >
              <VStack spacing={{ base: 2, md: 3, lg: 4 }}>
                <Text
                  fontSize={{ base: "xs", md: "sm", lg: "sm" }}
                  opacity={0.8}
                >
                  滾動滑鼠或滑動查看行程
                </Text>
                <Icon
                  as={FaChevronDown}
                  boxSize={{ base: 6, md: 8, lg: 10 }}
                  animation="bounce 2s infinite"
                />
              </VStack>
            </Box>
          </Box>
        </SwiperSlide>

        {/* 投影片 2+: 每日行程 */}
        {itinerary.dailyItineraries &&
          itinerary.dailyItineraries.map((daily, index) => (
            <SwiperSlide key={`daily-${daily.date}-${index}`}>
              <DayCard daily={daily} dayNumber={index + 1} />
            </SwiperSlide>
          ))}

        {/* 條件性報價頁：當報價類型為 direct 且有設定售價時顯示 */}
        {shouldShowQuotationInfo(
          itinerary.quotationType,
          itinerary.sellingPrice,
        ) && (
          <SwiperSlide>
            <QuotationSlide itinerary={itinerary} />
          </SwiperSlide>
        )}

        {/* 最後一頁：感謝頁 */}
        <SwiperSlide>
          <Box
            minH="100vh"
            display="flex"
            alignItems="center"
            justifyContent="center"
            bgGradient={getSlideGradient(0, "thanks")}
            color="white"
          >
            <Container
              maxW={{
                base: "container.sm",
                md: "container.md",
                lg: "container.lg",
              }}
            >
              <VStack
                spacing={{ base: 6, md: 8, lg: 12 }}
                align="center"
                textAlign="center"
              >
                <Text fontSize={{ base: "4xl", md: "5xl", lg: "6xl" }}>✨</Text>
                <Heading fontSize={{ base: "lg", md: "xl", lg: "2xl" }}>
                  感謝您的瀏覽
                </Heading>
                <Text
                  fontSize={{ base: "sm", md: "md", lg: "md" }}
                  opacity={0.9}
                >
                  期待與您一同踏上這趟美好的旅程
                </Text>
                <Button
                  size={{ base: "md", md: "lg" }}
                  colorScheme="whiteAlpha"
                  variant="outline"
                  onClick={() => scrollToSlide(0)}
                  fontSize={{ base: "sm", md: "md", lg: "md" }}
                >
                  回到頂部
                </Button>
              </VStack>
            </Container>
          </Box>
        </SwiperSlide>
      </Swiper>

      {/* 手機版底部導航 */}
      <Box
        position="fixed"
        bottom={{ base: 2, md: 3, lg: 4 }}
        left="50%"
        transform="translateX(-50%)"
        zIndex="overlay"
        bg="whiteAlpha.900"
        borderRadius="full"
        px={{ base: 4, md: 5, lg: 6 }}
        py={{ base: 2, md: 3, lg: 4 }}
        backdropFilter="blur(10px)"
        display={{ base: "block", md: "none" }}
        border="1px solid"
        borderColor="whiteAlpha.300"
      >
        <HStack spacing={{ base: 2, md: 3, lg: 4 }}>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => scrollToSlide(Math.max(0, currentSlide - 1))}
            isDisabled={currentSlide === 0}
            color="gray.600"
            fontSize={{ base: "xs", md: "sm", lg: "sm" }}
          >
            <Icon as={FaChevronLeft} />
          </Button>

          <Text
            fontSize={{ base: "xs", md: "sm", lg: "sm" }}
            color="gray.600"
            fontWeight="bold"
            minW="60px"
            textAlign="center"
          >
            {currentSlide + 1} / {totalSlides}
          </Text>

          <Button
            size="sm"
            variant="ghost"
            onClick={() =>
              scrollToSlide(Math.min(totalSlides - 1, currentSlide + 1))
            }
            isDisabled={currentSlide >= totalSlides - 1}
            color="gray.600"
            fontSize={{ base: "xs", md: "sm", lg: "sm" }}
          >
            <Icon as={FaChevronRight} />
          </Button>
        </HStack>
      </Box>

      {/* 自定義 Swiper 分頁樣式 */}
      <style jsx global>{`
        .swiper-pagination {
          right: 20px !important;
          left: auto !important;
          top: 50% !important;
          transform: translateY(-50%);
          width: auto !important;
          display: flex;
          flex-direction: column;
        }

        .swiper-pagination-vertical.swiper-pagination-bullets {
          right: 20px;
          top: 50%;
          transform: translateY(-50%);
        }

        @media (max-width: 768px) {
          .swiper-pagination {
            display: none;
          }
        }
      `}</style>
    </Box>
  );
}
