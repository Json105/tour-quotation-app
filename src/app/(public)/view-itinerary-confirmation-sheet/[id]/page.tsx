"use client";

import { useEffect, use, useState } from "react";
import {
  Box,
  VStack,
  Stack,
  Heading,
  Text,
  Divider,
  Spinner,
  Center,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Container,
  Card,
  CardHeader,
  CardBody,
  HStack,
  useColorModeValue,
  Badge,
  Alert,
  AlertIcon,
  AlertTitle,
  AlertDescription,
  Icon,
  Grid,
  Image,
  Link,
  OrderedList,
  UnorderedList,
  ListItem,
  Code,
} from "@chakra-ui/react";
import ReactMarkdown from "react-markdown";
import {
  FaFileAlt,
  FaInfoCircle,
  FaPlane,
  FaHotel,
  FaMapMarkerAlt,
  FaUtensils,
  FaBed,
  FaCoffee,
  FaExternalLinkAlt,
} from "react-icons/fa";
import { getPublicItinerary } from "@/services/strapi/itinerary";
import { Itinerary } from "@/types/models/itinerary";
import { useItinerary } from "@/hooks/useItinerary";
import { PDFDownloadButton } from "@/components/pdf";
import MarkdownRenderer from "@/components/common/MarkdownRenderer";

interface PublicConfirmationSheetPageProps {
  params: Promise<{ id: string }>;
}

// 設計系統（8點網格，mobile-first）
const designSystem = {
  fontSize: {
    mainTitle: { base: "24px", md: "28px", lg: "32px" }, // 主標題
    sectionTitle: { base: "18px", md: "20px", lg: "24px" }, // 區塊標題
    subTitle: { base: "16px", md: "18px", lg: "20px" }, // 小標題
    body: { base: "14px", md: "16px", lg: "16px" }, // 正文
    caption: { base: "12px", md: "14px", lg: "14px" }, // 輔助文字
  },
  spacing: {
    section: { base: 4, md: 6, lg: 8 }, // 32/48/64px
    element: { base: 3, md: 4, lg: 6 }, // 24/32/48px
    content: { base: 2, md: 3, lg: 4 }, // 16/24/32px
  },
  colors: {
    primary: "blue.600",
    secondary: "gray.600",
    accent: "orange.400",
    link: "blue.600",
    linkHover: "blue.700",
    background: {
      light: "gray.50",
      card: "white",
    },
  },
};

// AttractionCard 組件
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
      {/* 序號標籤 - 放在卡片左上角 */}
      <Badge
        colorScheme="blue"
        variant="solid"
        borderRadius="full"
        mb={designSystem.spacing.content}
        fontSize="sm"
      >
        {index + 1}
      </Badge>

      {/* 圖片區域 */}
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
        {/* 景點名稱 - 條件式連結處理 */}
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
                color="blue.600"
                transition="color 0.2s ease"
                _hover={{
                  color: "blue.700",
                }}
                flex="1"
              >
                {attraction.name}
              </Heading>
              <Icon
                as={FaExternalLinkAlt}
                color="blue.600"
                fontSize="14px"
                transition="all 0.2s ease"
                _hover={{
                  color: "blue.700",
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

        {/* 景點描述 */}
        <Text
          fontSize={designSystem.fontSize.body}
          color={designSystem.colors.secondary}
          textAlign="left"
        >
          {attraction.description || "無描述資訊"}
        </Text>
      </VStack>
    </Box>
  );
}

// 載入狀態組件
function LoadingState() {
  return (
    <Center minH="100vh">
      <VStack spacing={4}>
        <Spinner size="xl" thickness="4px" speed="0.65s" color="blue.500" />
        <Text
          fontSize={designSystem.fontSize.body}
          color={designSystem.colors.secondary}
        >
          載入確認單中...
        </Text>
      </VStack>
    </Center>
  );
}

// 錯誤狀態組件
function ErrorState({ error }: { error: string }) {
  return (
    <Center minH="100vh" p={6}>
      <Alert
        status="error"
        variant="subtle"
        flexDirection="column"
        alignItems="center"
        justifyContent="center"
        textAlign="center"
        height="200px"
        borderRadius="lg"
        maxW="md"
      >
        <AlertIcon boxSize="40px" mr={0} />
        <AlertTitle mt={4} mb={1} fontSize="lg">
          無法載入確認單
        </AlertTitle>
        <AlertDescription maxWidth="sm">{error}</AlertDescription>
      </Alert>
    </Center>
  );
}

export default function PublicConfirmationSheetPage({
  params,
}: PublicConfirmationSheetPageProps) {
  const { id } = use(params);
  const [itinerary, setItinerary] = useState<Itinerary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const bgColor = useColorModeValue("gray.10", "gray.900");
  const {
    formatDateSimple,
    getReturnDate,
    getMealTimeLabel,
    getMealIcon,
    getMealColorScheme,
    formatFlightDate,
    formatFlightTime,
    formatFlightDateTime,
  } = useItinerary();

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const data = await getPublicItinerary(id);
        if (!data) {
          throw new Error("找不到指定的行程確認單");
        }
        if (!data.confirmationSheet) {
          throw new Error("此行程尚未建立確認單");
        }
        setItinerary(data);
      } catch (err: any) {
        setError(err.message || "載入失敗，請稍後再試");
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [id]);

  if (loading) return <LoadingState />;
  if (error || !itinerary) return <ErrorState error={error || "未知錯誤"} />;

  const confirmationSheet = itinerary.confirmationSheet!;

  return (
    <Box bg={bgColor} py={{ base: 4, md: 8 }}>
      <Container
        maxW={{ base: "container.sm", md: "container.lg" }}
        px={{ base: 2, md: 4, lg: 8 }}
      >
        <VStack spacing={designSystem.spacing.section} align="stretch">
          {/* 標題區域 */}
          <Box textAlign="center" mb={{ base: 4, md: 6 }}>
            <HStack
              justify="center"
              spacing={{ base: 2, md: 3 }}
              mb={{ base: 2, md: 4 }}
            >
              <Icon
                as={FaFileAlt}
                color={designSystem.colors.primary}
                boxSize={{ base: 6, md: 8 }}
              />
              <Heading
                fontSize={designSystem.fontSize.mainTitle}
                color={designSystem.colors.primary}
              >
                行程確認單
              </Heading>
            </HStack>
            <Text
              fontSize={designSystem.fontSize.sectionTitle}
              color={designSystem.colors.secondary}
              mb={2}
            >
              {itinerary.name}
            </Text>
            {itinerary.subtitle && (
              <Text
                fontSize={designSystem.fontSize.body}
                color={designSystem.colors.secondary}
              >
                {itinerary.subtitle}
              </Text>
            )}
          </Box>

          {/* 主要資訊 */}
          <Card
            bg="transparent"
            borderWidth="1px"
            borderColor="gray.300"
            borderRadius="xl"
          >
            <CardHeader>
              <Heading
                fontSize={designSystem.fontSize.sectionTitle}
                color={designSystem.colors.primary}
              >
                主要資訊
              </Heading>
            </CardHeader>
            <CardBody>
              {/* 桌面版 - 雙欄排版 */}
              <Box display={{ base: "none", md: "block" }}>
                <Stack direction="row" spacing={4}>
                  {/* 左邊資訊 */}
                  <Box flex="1">
                    <Table variant="simple" size="md">
                      <Tbody>
                        <Tr>
                          <Td fontWeight="bold" width="140px">
                            訂單編號
                          </Td>
                          <Td>{confirmationSheet.orderNumber || "-"}</Td>
                        </Tr>
                        <Tr>
                          <Td fontWeight="bold">出發日期</Td>
                          <Td>{formatDateSimple(itinerary.departureDate)}</Td>
                        </Tr>
                        <Tr>
                          <Td fontWeight="bold">報到時間</Td>
                          <Td>{confirmationSheet.reportTime || "-"}</Td>
                        </Tr>
                        <Tr>
                          <Td fontWeight="bold">台北聯絡人</Td>
                          <Td>{confirmationSheet.localContact || "-"}</Td>
                        </Tr>
                      </Tbody>
                    </Table>
                  </Box>
                  {/* 右邊資訊 */}
                  <Box flex="1">
                    <Table variant="simple" size="md">
                      <Tbody>
                        <Tr>
                          <Td fontWeight="bold" width="140px">
                            團號
                          </Td>
                          <Td>{confirmationSheet.groupNumber || "-"}</Td>
                        </Tr>
                        <Tr>
                          <Td fontWeight="bold">回程日期</Td>
                          <Td>
                            {getReturnDate(
                              itinerary.departureDate,
                              itinerary.duration,
                            )}
                          </Td>
                        </Tr>
                        <Tr>
                          <Td fontWeight="bold">報到地點</Td>
                          <Td>{confirmationSheet.reportLocation || "-"}</Td>
                        </Tr>
                        <Tr>
                          <Td fontWeight="bold">當地聯絡人</Td>
                          <Td>{confirmationSheet.destinationContact || "-"}</Td>
                        </Tr>
                      </Tbody>
                    </Table>
                  </Box>
                </Stack>
              </Box>

              {/* 手機版 - 單欄排版（按照指定順序） */}
              <Box display={{ base: "block", md: "none" }}>
                <Table variant="simple" size="sm">
                  <Tbody>
                    <Tr>
                      <Td fontWeight="bold" width="120px">
                        訂單編號
                      </Td>
                      <Td>{confirmationSheet.orderNumber || "-"}</Td>
                    </Tr>
                    <Tr>
                      <Td fontWeight="bold">團號</Td>
                      <Td>{confirmationSheet.groupNumber || "-"}</Td>
                    </Tr>
                    <Tr>
                      <Td fontWeight="bold">出發日期</Td>
                      <Td>{formatDateSimple(itinerary.departureDate)}</Td>
                    </Tr>
                    <Tr>
                      <Td fontWeight="bold">回程日期</Td>
                      <Td>
                        {getReturnDate(
                          itinerary.departureDate,
                          itinerary.duration,
                        )}
                      </Td>
                    </Tr>
                    <Tr>
                      <Td fontWeight="bold">報到時間</Td>
                      <Td>{confirmationSheet.reportTime || "-"}</Td>
                    </Tr>
                    <Tr>
                      <Td fontWeight="bold">報到地點</Td>
                      <Td>{confirmationSheet.reportLocation || "-"}</Td>
                    </Tr>
                    <Tr>
                      <Td fontWeight="bold">台北聯絡人</Td>
                      <Td>{confirmationSheet.localContact || "-"}</Td>
                    </Tr>
                    <Tr>
                      <Td fontWeight="bold">當地聯絡人</Td>
                      <Td>{confirmationSheet.destinationContact || "-"}</Td>
                    </Tr>
                  </Tbody>
                </Table>
              </Box>

              {/* 備註區塊 - 獨立放置以占用整行 */}
              {confirmationSheet.notes && (
                <Box
                  mt={4}
                  p={4}
                  bg="gray.50"
                  borderRadius="md"
                  borderWidth="1px"
                  borderColor="gray.200"
                >
                  <VStack align="start" spacing={3}>
                    <Text fontWeight="bold" fontSize="md" color="gray.700">
                      備註
                    </Text>
                    <Text
                      whiteSpace="pre-wrap"
                      fontSize="sm"
                      color="gray.600"
                      w="100%"
                    >
                      {confirmationSheet.notes}
                    </Text>
                  </VStack>
                </Box>
              )}
            </CardBody>
          </Card>

          {/* 班機時刻表 */}
          {itinerary.flights && itinerary.flights.length > 0 && (
            <Card
              bg="transparent"
              borderWidth="1px"
              borderColor="gray.300"
              borderRadius="xl"
            >
              <CardHeader>
                <HStack spacing={3}>
                  <Icon as={FaPlane} color={designSystem.colors.primary} />
                  <Heading
                    fontSize={designSystem.fontSize.sectionTitle}
                    color={designSystem.colors.primary}
                  >
                    班機時刻表
                  </Heading>
                </HStack>
              </CardHeader>
              <CardBody>
                {/* 桌面版 Table */}
                <Box display={{ base: "none", md: "block" }}>
                  <Table variant="simple" size="sm">
                    <Thead>
                      <Tr>
                        <Th>航段</Th>
                        <Th>日期</Th>
                        <Th>班次</Th>
                        <Th>出發地</Th>
                        <Th>目的地</Th>
                        <Th>出發時間</Th>
                        <Th>抵達時間</Th>
                      </Tr>
                    </Thead>
                    <Tbody>
                      {itinerary.flights.flatMap((flight, flightIndex) => {
                        const rows = [];

                        // 去程航班
                        rows.push(
                          <Tr key={`desktop-${flight.id}-outbound`}>
                            <Td>
                              <Badge colorScheme="blue" variant="solid">
                                去程
                              </Badge>
                            </Td>
                            <Td>{formatFlightDate(flight.departureTime)}</Td>
                            <Td fontWeight="bold">{flight.flightNumber}</Td>
                            <Td>{flight.departureAirport}</Td>
                            <Td>{flight.arrivalAirport}</Td>
                            <Td>
                              {formatFlightDateTime(flight.departureTime)}
                            </Td>
                            <Td>{formatFlightDateTime(flight.arrivalTime)}</Td>
                          </Tr>,
                        );

                        // 如果是來回航班，加入回程航班
                        if (flight.type === "來回" && flight.returnFlight) {
                          rows.push(
                            <Tr key={`desktop-${flight.id}-return`}>
                              <Td>
                                <Badge colorScheme="orange" variant="solid">
                                  回程
                                </Badge>
                              </Td>
                              <Td>
                                {formatFlightDate(
                                  flight.returnFlight.departureTime,
                                )}
                              </Td>
                              <Td fontWeight="bold">
                                {flight.returnFlight.flightNumber}
                              </Td>
                              <Td>{flight.returnFlight.departureAirport}</Td>
                              <Td>{flight.returnFlight.arrivalAirport}</Td>
                              <Td>
                                {formatFlightDateTime(
                                  flight.returnFlight.departureTime,
                                )}
                              </Td>
                              <Td>
                                {formatFlightDateTime(
                                  flight.returnFlight.arrivalTime,
                                )}
                              </Td>
                            </Tr>,
                          );
                        }

                        return rows;
                      })}
                    </Tbody>
                  </Table>
                </Box>
                {/* 手機版 Stack */}
                <Box display={{ base: "block", md: "none" }}>
                  <Stack spacing={4}>
                    {itinerary.flights.flatMap((flight, flightIndex) => {
                      const cards = [];

                      // 去程航班卡片
                      cards.push(
                        <Box
                          key={`mobile-${flight.id}-outbound`}
                          p={3}
                          borderWidth="1px"
                          borderRadius="md"
                          borderColor="gray.200"
                        >
                          <Badge colorScheme="blue" variant="solid" mb={3}>
                            去程
                          </Badge>
                          <Stack direction="row" justify="space-between" mb={2}>
                            <Text fontWeight="bold">日期</Text>
                            <Text>
                              {formatFlightDate(flight.departureTime)}
                            </Text>
                          </Stack>
                          <Stack direction="row" justify="space-between" mb={2}>
                            <Text fontWeight="bold">班次</Text>
                            <Text>{flight.flightNumber}</Text>
                          </Stack>
                          <Stack direction="row" justify="space-between" mb={2}>
                            <Text fontWeight="bold">出發地</Text>
                            <Text>{flight.departureAirport}</Text>
                          </Stack>
                          <Stack direction="row" justify="space-between" mb={2}>
                            <Text fontWeight="bold">目的地</Text>
                            <Text>{flight.arrivalAirport}</Text>
                          </Stack>
                          <Stack direction="row" justify="space-between" mb={2}>
                            <Text fontWeight="bold">出發時間</Text>
                            <Text>
                              {formatFlightDateTime(flight.departureTime)}
                            </Text>
                          </Stack>
                          <Stack direction="row" justify="space-between">
                            <Text fontWeight="bold">抵達時間</Text>
                            <Text>
                              {formatFlightDateTime(flight.arrivalTime)}
                            </Text>
                          </Stack>
                        </Box>,
                      );

                      // 如果是來回航班，加入回程航班卡片
                      if (flight.type === "來回" && flight.returnFlight) {
                        cards.push(
                          <Box
                            key={`mobile-${flight.id}-return`}
                            p={3}
                            borderWidth="1px"
                            borderRadius="md"
                            borderColor="gray.200"
                          >
                            <Badge colorScheme="orange" variant="solid" mb={3}>
                              回程
                            </Badge>
                            <Stack
                              direction="row"
                              justify="space-between"
                              mb={2}
                            >
                              <Text fontWeight="bold">日期</Text>
                              <Text>
                                {formatFlightDate(
                                  flight.returnFlight.departureTime,
                                )}
                              </Text>
                            </Stack>
                            <Stack
                              direction="row"
                              justify="space-between"
                              mb={2}
                            >
                              <Text fontWeight="bold">班次</Text>
                              <Text>{flight.returnFlight.flightNumber}</Text>
                            </Stack>
                            <Stack
                              direction="row"
                              justify="space-between"
                              mb={2}
                            >
                              <Text fontWeight="bold">出發地</Text>
                              <Text>
                                {flight.returnFlight.departureAirport}
                              </Text>
                            </Stack>
                            <Stack
                              direction="row"
                              justify="space-between"
                              mb={2}
                            >
                              <Text fontWeight="bold">目的地</Text>
                              <Text>{flight.returnFlight.arrivalAirport}</Text>
                            </Stack>
                            <Stack
                              direction="row"
                              justify="space-between"
                              mb={2}
                            >
                              <Text fontWeight="bold">出發時間</Text>
                              <Text>
                                {formatFlightDateTime(
                                  flight.returnFlight.departureTime,
                                )}
                              </Text>
                            </Stack>
                            <Stack direction="row" justify="space-between">
                              <Text fontWeight="bold">抵達時間</Text>
                              <Text>
                                {formatFlightDateTime(
                                  flight.returnFlight.arrivalTime,
                                )}
                              </Text>
                            </Stack>
                          </Box>,
                        );
                      }

                      return cards;
                    })}
                  </Stack>
                </Box>
              </CardBody>
            </Card>
          )}

          {/* 交通航班資訊 */}
          {confirmationSheet.transportationInfo && (
            <Card
              bg="transparent"
              borderWidth="1px"
              borderColor="gray.300"
              borderRadius="xl"
            >
              <CardHeader>
                <Heading
                  fontSize={designSystem.fontSize.sectionTitle}
                  color={designSystem.colors.primary}
                >
                  交通航班資訊
                </Heading>
              </CardHeader>
              <CardBody>
                <Text
                  whiteSpace="pre-wrap"
                  fontSize={designSystem.fontSize.body}
                >
                  {confirmationSheet.transportationInfo}
                </Text>
              </CardBody>
            </Card>
          )}

          {/* 飯店一覽表 */}
          {itinerary.dailyItineraries &&
            itinerary.dailyItineraries.some(
              (daily) => daily.items.hotels.length > 0,
            ) && (
              <Card
                bg="transparent"
                borderWidth="1px"
                borderColor="gray.300"
                borderRadius="xl"
              >
                <CardHeader>
                  <HStack spacing={3}>
                    <Icon as={FaHotel} color={designSystem.colors.primary} />
                    <Heading
                      fontSize={designSystem.fontSize.sectionTitle}
                      color={designSystem.colors.primary}
                    >
                      飯店一覽表
                    </Heading>
                  </HStack>
                </CardHeader>
                <CardBody>
                  <Table variant="simple" size="sm">
                    <Thead>
                      <Tr>
                        <Th>日期</Th>
                        <Th>飯店名稱</Th>
                        <Th>餐食</Th>
                      </Tr>
                    </Thead>
                    <Tbody>
                      {itinerary.dailyItineraries.flatMap((daily) =>
                        daily.items.hotels.map((hotel, index) => (
                          <Tr key={`hotel-overview-${daily.date}-${index}`}>
                            <Td>{formatDateSimple(daily.date)}</Td>
                            <Td>{hotel.name}</Td>
                            <Td>
                              <Badge colorScheme="blue" variant="subtle">
                                {hotel.mealType}
                              </Badge>
                            </Td>
                          </Tr>
                        )),
                      )}
                    </Tbody>
                  </Table>
                </CardBody>
              </Card>
            )}

          {/* 行程規劃 */}
          {itinerary.dailyItineraries &&
            itinerary.dailyItineraries.length > 0 && (
              <Card
                bg="transparent"
                borderWidth="1px"
                borderColor="gray.300"
                borderRadius="xl"
              >
                <CardHeader>
                  <HStack spacing={3}>
                    <Icon
                      as={FaMapMarkerAlt}
                      color={designSystem.colors.primary}
                    />
                    <Heading
                      fontSize={designSystem.fontSize.sectionTitle}
                      color={designSystem.colors.primary}
                    >
                      行程規劃
                    </Heading>
                  </HStack>
                </CardHeader>
                <CardBody>
                  <VStack
                    spacing={designSystem.spacing.section}
                    align="stretch"
                  >
                    {itinerary.dailyItineraries.map((daily, dayIndex) => (
                      <Box key={daily.date}>
                        {/* 日期標題 */}
                        <Heading
                          fontSize={designSystem.fontSize.subTitle}
                          color={designSystem.colors.primary}
                          mb={designSystem.spacing.content}
                          borderBottom="2px solid"
                          borderColor={designSystem.colors.primary}
                          pb={2}
                          display="inline-block"
                        >
                          DAY {dayIndex + 1} • {formatDateSimple(daily.date)} -{" "}
                          {daily.title}
                        </Heading>
                        {daily.description && (
                          <Text
                            fontSize={designSystem.fontSize.body}
                            color={designSystem.colors.secondary}
                            mb={designSystem.spacing.content}
                          >
                            {daily.description}
                          </Text>
                        )}

                        {/* 生活安排 (餐食 + 住宿) */}
                        {((daily.items.meals && daily.items.meals.length > 0) ||
                          (daily.items.hotels &&
                            daily.items.hotels.length > 0)) && (
                          <Box
                            w="100%"
                            mb={designSystem.spacing.content}
                            p={designSystem.spacing.content}
                          >
                            <VStack
                              align="start"
                              spacing={designSystem.spacing.content}
                            >
                              {/* 餐食區塊 */}
                              {daily.items.meals &&
                                daily.items.meals.length > 0 && (
                                  <Box w="100%">
                                    <Heading
                                      fontSize={designSystem.fontSize.body}
                                      mb={2}
                                      display="flex"
                                      alignItems="center"
                                      color={designSystem.colors.secondary}
                                    >
                                      <Icon as={FaUtensils} mr={2} size="sm" />
                                      餐食安排
                                    </Heading>
                                    <VStack align="start" spacing={2}>
                                      {daily.items.meals.map((meal, index) => {
                                        const period = getMealTimeLabel(
                                          meal.name,
                                          index,
                                        );
                                        const mealIcon = getMealIcon(period);
                                        const periodColor =
                                          getMealColorScheme(period);
                                        return (
                                          <HStack
                                            key={`daily-meal-${daily.date}-${meal.id}-${index}`}
                                            align="center"
                                            w="100%"
                                            spacing={2}
                                          >
                                            <Icon
                                              as={mealIcon}
                                              color={designSystem.colors.accent}
                                            />
                                            <Badge
                                              colorScheme={periodColor}
                                              variant="solid"
                                              borderRadius="full"
                                              fontSize="12px"
                                              px={2}
                                              py={1}
                                            >
                                              {period}
                                            </Badge>
                                            <Text
                                              fontSize={
                                                designSystem.fontSize.body
                                              }
                                              fontWeight="bold"
                                            >
                                              {meal.name}
                                            </Text>
                                          </HStack>
                                        );
                                      })}
                                    </VStack>
                                  </Box>
                                )}
                              {/* 分隔線 */}
                              {daily.items.meals &&
                                daily.items.meals.length > 0 &&
                                daily.items.hotels &&
                                daily.items.hotels.length > 0 && (
                                  <Divider borderColor="gray.300" />
                                )}
                              {/* 住宿區塊 */}
                              {daily.items.hotels &&
                                daily.items.hotels.length > 0 && (
                                  <Box w="100%">
                                    <Heading
                                      fontSize={designSystem.fontSize.body}
                                      mb={2}
                                      display="flex"
                                      alignItems="center"
                                      color={designSystem.colors.secondary}
                                    >
                                      <Icon as={FaHotel} mr={2} size="sm" />
                                      住宿安排
                                    </Heading>
                                    <VStack align="start" spacing={2}>
                                      {daily.items.hotels.map(
                                        (hotel, index) => (
                                          <HStack
                                            key={`daily-hotel-${daily.date}-${index}`}
                                            align="center"
                                            w="100%"
                                            spacing={2}
                                          >
                                            <Icon
                                              as={FaBed}
                                              color={designSystem.colors.accent}
                                            />
                                            {hotel.websiteUrl ? (
                                              <HStack spacing={1} flex="1">
                                                <Text
                                                  fontSize={
                                                    designSystem.fontSize.body
                                                  }
                                                  fontWeight="bold"
                                                  color="blue.600"
                                                  as="a"
                                                  href={hotel.websiteUrl}
                                                  target="_blank"
                                                  rel="noopener noreferrer"
                                                  _hover={{
                                                    color: "blue.700",
                                                    textDecoration: "underline",
                                                  }}
                                                >
                                                  {hotel.name}
                                                </Text>
                                                <Icon
                                                  as={FaExternalLinkAlt}
                                                  color="blue.600"
                                                  fontSize="12px"
                                                />
                                              </HStack>
                                            ) : (
                                              <Text
                                                fontSize={
                                                  designSystem.fontSize.body
                                                }
                                                fontWeight="bold"
                                              >
                                                {hotel.name}
                                              </Text>
                                            )}
                                            <Badge
                                              colorScheme="blue"
                                              variant="outline"
                                              borderRadius="full"
                                            >
                                              {hotel.mealType}
                                            </Badge>
                                          </HStack>
                                        ),
                                      )}
                                    </VStack>
                                  </Box>
                                )}
                              <Divider borderColor="gray.300" />
                            </VStack>
                          </Box>
                        )}

                        {/* 景點資訊 - 修改為卡片網格佈局 */}
                        {daily.items.attractions.length > 0 && (
                          <Box
                            w="100%"
                            bg="gray.50"
                            borderRadius="lg"
                            p={designSystem.spacing.element}
                            mb={designSystem.spacing.content}
                            borderWidth="1px"
                            borderColor="blue.200"
                            shadow="sm"
                          >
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

                            {/* 網格佈局 - 手機單欄，桌面雙欄 */}
                            <Grid
                              templateColumns={{
                                base: "1fr",
                                md: "repeat(2, 1fr)",
                              }}
                              gap={designSystem.spacing.element}
                            >
                              {daily.items.attractions.map(
                                (attraction, index) => (
                                  <AttractionCard
                                    key={`daily-attraction-${daily.date}-${attraction.id}-${index}`}
                                    attraction={attraction}
                                    index={index}
                                  />
                                ),
                              )}
                            </Grid>
                          </Box>
                        )}
                        {dayIndex < itinerary.dailyItineraries.length - 1 && (
                          <Divider mt={designSystem.spacing.section} />
                        )}
                      </Box>
                    ))}
                  </VStack>
                </CardBody>
              </Card>
            )}

          {/* 重要資訊 */}
          {confirmationSheet.importantNotes && (
            <Card
              bg="transparent"
              borderWidth="1px"
              borderColor="gray.300"
              borderRadius="xl"
            >
              <CardHeader>
                <HStack spacing={3}>
                  <Icon as={FaInfoCircle} color={designSystem.colors.accent} />
                  <Heading
                    fontSize={designSystem.fontSize.sectionTitle}
                    color={designSystem.colors.primary}
                  >
                    重要資訊
                  </Heading>
                </HStack>
              </CardHeader>
              <CardBody>
                <Box fontSize={designSystem.fontSize.body} lineHeight="1.8">
                  <MarkdownRenderer
                    content={confirmationSheet.importantNotes}
                  />
                </Box>
              </CardBody>
            </Card>
          )}

          {/* 頁尾資訊 */}
          <Box textAlign="center" pt={{ base: 4, md: 8 }} pb={4}>
            <Text
              fontSize={designSystem.fontSize.caption}
              color={designSystem.colors.secondary}
            >
              此為行程確認單，請妥善保存
            </Text>
          </Box>
        </VStack>
      </Container>

      {/* PDF 下載按鈕 */}
      <PDFDownloadButton itinerary={itinerary} type="confirmation" />
    </Box>
  );
}
