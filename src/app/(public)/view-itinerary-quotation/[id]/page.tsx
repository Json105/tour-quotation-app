"use client";

import { useEffect, use, useState } from "react";
import {
  Box,
  VStack,
  Heading,
  Text,
  Divider,
  Spinner,
  Center,
  Container,
  Card,
  CardHeader,
  CardBody,
  HStack,
  useColorModeValue,
  Alert,
  AlertIcon,
  AlertTitle,
  AlertDescription,
  Icon,
  Grid,
  GridItem,
  Link,
  UnorderedList,
  OrderedList,
  ListItem,
} from "@chakra-ui/react";
import {
  FaFileInvoiceDollar,
  FaInfoCircle,
  FaExternalLinkAlt,
  FaPlane,
} from "react-icons/fa";
import { getPublicItinerary } from "@/services/strapi/itinerary";
import { Itinerary } from "@/types/models/itinerary";
import { useItinerary } from "@/hooks/useItinerary";
import QuotationHeroCardV2 from "@/components/itineraries/QuotationHeroCardV2";
import { PDFDownloadButton } from "@/components/pdf";
import MarkdownRenderer from "@/components/common/MarkdownRenderer";

interface PublicQuotationPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default function PublicQuotationPage({
  params,
}: PublicQuotationPageProps) {
  const { id } = use(params);
  const [itinerary, setItinerary] = useState<Itinerary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const bgColor = useColorModeValue("gray.10", "gray.900");
  const {
    formatDateSimple,
    getReturnDate,
    formatFlightDate,
    formatFlightDateTime,
  } = useItinerary();

  useEffect(() => {
    async function fetchItinerary() {
      try {
        setLoading(true);
        const data = await getPublicItinerary(id);
        if (!data) {
          setError("找不到指定的行程");
          return;
        }
        if (data.orderStatus === "draft") {
          setError("此行程尚未發布，無法檢視");
          return;
        }
        setItinerary(data);
      } catch (err: any) {
        console.error("取得行程失敗:", err);
        setError(err.message || "載入失敗，請稍後再試");
      } finally {
        setLoading(false);
      }
    }

    fetchItinerary();
  }, [id]);

  if (loading) {
    return (
      <Center minH="100vh" bg={bgColor}>
        <VStack spacing={4}>
          <Spinner
            thickness="4px"
            speed="0.65s"
            emptyColor="gray.200"
            color="green.500"
            size="xl"
          />
          <Text>載入中...</Text>
        </VStack>
      </Center>
    );
  }

  if (error) {
    return (
      <Center minH="100vh" bg={bgColor}>
        <Alert
          status="error"
          variant="subtle"
          flexDirection="column"
          alignItems="center"
          justifyContent="center"
          textAlign="center"
          maxW="md"
          borderRadius="lg"
        >
          <AlertIcon boxSize="40px" mr={0} />
          <AlertTitle mt={4} mb={1} fontSize="lg">
            載入失敗
          </AlertTitle>
          <AlertDescription maxWidth="sm">{error}</AlertDescription>
        </Alert>
      </Center>
    );
  }

  if (!itinerary) {
    return null;
  }

  // 檢查是否有報價單資料
  const quotationSheet = itinerary.quotationSheet;
  if (!quotationSheet) {
    return (
      <Center minH="100vh" bg={bgColor}>
        <Alert
          status="warning"
          variant="subtle"
          flexDirection="column"
          alignItems="center"
          justifyContent="center"
          textAlign="center"
          maxW="md"
          borderRadius="lg"
        >
          <AlertIcon boxSize="40px" mr={0} />
          <AlertTitle mt={4} mb={1} fontSize="lg">
            報價單尚未準備
          </AlertTitle>
          <AlertDescription maxWidth="sm">
            此行程的報價單尚未建立，請聯繫旅行社取得最新報價資訊。
          </AlertDescription>
        </Alert>
      </Center>
    );
  }

  return (
    <Box bg={bgColor} py={8}>
      <Container maxW="4xl">
        <VStack spacing={8} align="stretch">
          {/* 全新的旅遊雜誌風格標題區域 */}
          <QuotationHeroCardV2 itinerary={itinerary} />

          {/* 航班資訊 */}
          {itinerary.flights && itinerary.flights.length > 0 && (
            <Card
              bg="gray.50"
              shadow="md"
              borderRadius="xl"
              borderWidth="1px"
              borderColor="gray.400"
            >
              <CardHeader>
                <HStack>
                  <Icon as={FaPlane} color="blue.500" />
                  <Heading size="md" color="blue.600">
                    班機時刻表
                  </Heading>
                </HStack>
              </CardHeader>
              <CardBody>
                {/* 桌面版表格顯示 */}
                <Box display={{ base: "none", md: "block" }} overflowX="auto">
                  <Box
                    borderWidth="1px"
                    borderColor="blue.200"
                    borderRadius="lg"
                    overflow="hidden"
                  >
                    <Box bg="blue.100" p={3}>
                      <Grid
                        templateColumns="repeat(7, 1fr)"
                        gap={2}
                        fontSize="sm"
                        fontWeight="bold"
                        color="blue.700"
                      >
                        <Text>航段</Text>
                        <Text>日期</Text>
                        <Text>班次</Text>
                        <Text>出發地</Text>
                        <Text>目的地</Text>
                        <Text>出發時間</Text>
                        <Text>抵達時間</Text>
                      </Grid>
                    </Box>
                    <Box>
                      {itinerary.flights.flatMap((flight) => {
                        const rows = [];

                        // 去程航班
                        rows.push(
                          <Box
                            key={`${flight.id}-outbound`}
                            borderBottomWidth="1px"
                            borderBottomColor="blue.100"
                            p={3}
                            bg="white"
                            _hover={{ bg: "blue.25" }}
                          >
                            <Grid
                              templateColumns="repeat(7, 1fr)"
                              gap={2}
                              fontSize="sm"
                              alignItems="center"
                            >
                              <Box>
                                <Text
                                  fontSize="xs"
                                  px={2}
                                  py={1}
                                  bg="blue.500"
                                  color="white"
                                  borderRadius="full"
                                  textAlign="center"
                                  fontWeight="bold"
                                >
                                  去程
                                </Text>
                              </Box>
                              <Text fontWeight="medium">
                                {formatFlightDate(flight.departureTime)}
                              </Text>
                              <Text fontWeight="bold" color="blue.600">
                                {flight.flightNumber}
                              </Text>
                              <Text>{flight.departureAirport}</Text>
                              <Text>{flight.arrivalAirport}</Text>
                              <Text fontSize="xs" color="gray.600">
                                {formatFlightDateTime(flight.departureTime)}
                              </Text>
                              <Text fontSize="xs" color="gray.600">
                                {formatFlightDateTime(flight.arrivalTime)}
                              </Text>
                            </Grid>
                          </Box>,
                        );

                        // 如果是來回航班，加入回程航班
                        if (flight.type === "來回" && flight.returnFlight) {
                          rows.push(
                            <Box
                              key={`${flight.id}-return`}
                              borderBottomWidth="1px"
                              borderBottomColor="blue.100"
                              p={3}
                              bg="white"
                              _hover={{ bg: "blue.25" }}
                            >
                              <Grid
                                templateColumns="repeat(7, 1fr)"
                                gap={2}
                                fontSize="sm"
                                alignItems="center"
                              >
                                <Box>
                                  <Text
                                    fontSize="xs"
                                    px={2}
                                    py={1}
                                    bg="orange.500"
                                    color="white"
                                    borderRadius="full"
                                    textAlign="center"
                                    fontWeight="bold"
                                  >
                                    回程
                                  </Text>
                                </Box>
                                <Text fontWeight="medium">
                                  {formatFlightDate(
                                    flight.returnFlight.departureTime,
                                  )}
                                </Text>
                                <Text fontWeight="bold" color="orange.600">
                                  {flight.returnFlight.flightNumber}
                                </Text>
                                <Text>
                                  {flight.returnFlight.departureAirport}
                                </Text>
                                <Text>
                                  {flight.returnFlight.arrivalAirport}
                                </Text>
                                <Text fontSize="xs" color="gray.600">
                                  {formatFlightDateTime(
                                    flight.returnFlight.departureTime,
                                  )}
                                </Text>
                                <Text fontSize="xs" color="gray.600">
                                  {formatFlightDateTime(
                                    flight.returnFlight.arrivalTime,
                                  )}
                                </Text>
                              </Grid>
                            </Box>,
                          );
                        }

                        return rows;
                      })}
                    </Box>
                  </Box>
                </Box>

                {/* 手機版卡片顯示 */}
                <VStack
                  spacing={3}
                  align="stretch"
                  display={{ base: "flex", md: "none" }}
                >
                  {itinerary.flights.flatMap((flight) => {
                    const flightCards = [];

                    // 去程航班卡片
                    flightCards.push(
                      <Box
                        key={`${flight.id}-outbound-mobile`}
                        borderWidth="1px"
                        borderColor="blue.200"
                        borderRadius="lg"
                        overflow="hidden"
                        bg="white"
                      >
                        {/* 航段標題 */}
                        <Box bg="blue.500" px={3} py={2}>
                          <HStack justify="space-between" align="center">
                            <Text color="white" fontWeight="bold" fontSize="sm">
                              ✈️ 去程航班
                            </Text>
                            <Text
                              color="white"
                              fontSize="sm"
                              fontWeight="medium"
                            >
                              {formatFlightDate(flight.departureTime)}
                            </Text>
                          </HStack>
                        </Box>

                        {/* 航班詳細資訊 */}
                        <Box p={3}>
                          <VStack spacing={3} align="stretch">
                            {/* 班次號碼 */}
                            <HStack justify="center">
                              <Text
                                fontSize="lg"
                                fontWeight="bold"
                                color="blue.600"
                              >
                                {flight.flightNumber}
                              </Text>
                            </HStack>

                            {/* 航線資訊 */}
                            <HStack justify="space-between" align="center">
                              <VStack spacing={1} align="center" flex={1}>
                                <Text fontSize="xs" color="gray.500">
                                  出發
                                </Text>
                                <Text fontWeight="bold" fontSize="lg">
                                  {flight.departureAirport}
                                </Text>
                                <Text fontSize="xs" color="gray.600">
                                  {formatFlightDateTime(flight.departureTime)}
                                </Text>
                              </VStack>

                              <Box px={4}>
                                <Text fontSize="2xl" color="blue.400">
                                  →
                                </Text>
                              </Box>

                              <VStack spacing={1} align="center" flex={1}>
                                <Text fontSize="xs" color="gray.500">
                                  抵達
                                </Text>
                                <Text fontWeight="bold" fontSize="lg">
                                  {flight.arrivalAirport}
                                </Text>
                                <Text fontSize="xs" color="gray.600">
                                  {formatFlightDateTime(flight.arrivalTime)}
                                </Text>
                              </VStack>
                            </HStack>
                          </VStack>
                        </Box>
                      </Box>,
                    );

                    // 如果是來回航班，加入回程航班卡片
                    if (flight.type === "來回" && flight.returnFlight) {
                      flightCards.push(
                        <Box
                          key={`${flight.id}-return-mobile`}
                          borderWidth="1px"
                          borderColor="orange.200"
                          borderRadius="lg"
                          overflow="hidden"
                          bg="white"
                        >
                          {/* 航段標題 */}
                          <Box bg="orange.500" px={3} py={2}>
                            <HStack justify="space-between" align="center">
                              <Text
                                color="white"
                                fontWeight="bold"
                                fontSize="sm"
                              >
                                🔄 回程航班
                              </Text>
                              <Text
                                color="white"
                                fontSize="sm"
                                fontWeight="medium"
                              >
                                {formatFlightDate(
                                  flight.returnFlight.departureTime,
                                )}
                              </Text>
                            </HStack>
                          </Box>

                          {/* 航班詳細資訊 */}
                          <Box p={3}>
                            <VStack spacing={3} align="stretch">
                              {/* 班次號碼 */}
                              <HStack justify="center">
                                <Text
                                  fontSize="lg"
                                  fontWeight="bold"
                                  color="orange.600"
                                >
                                  {flight.returnFlight.flightNumber}
                                </Text>
                              </HStack>

                              {/* 航線資訊 */}
                              <HStack justify="space-between" align="center">
                                <VStack spacing={1} align="center" flex={1}>
                                  <Text fontSize="xs" color="gray.500">
                                    出發
                                  </Text>
                                  <Text fontWeight="bold" fontSize="lg">
                                    {flight.returnFlight.departureAirport}
                                  </Text>
                                  <Text fontSize="xs" color="gray.600">
                                    {formatFlightDateTime(
                                      flight.returnFlight.departureTime,
                                    )}
                                  </Text>
                                </VStack>

                                <Box px={4}>
                                  <Text fontSize="2xl" color="orange.400">
                                    →
                                  </Text>
                                </Box>

                                <VStack spacing={1} align="center" flex={1}>
                                  <Text fontSize="xs" color="gray.500">
                                    抵達
                                  </Text>
                                  <Text fontWeight="bold" fontSize="lg">
                                    {flight.returnFlight.arrivalAirport}
                                  </Text>
                                  <Text fontSize="xs" color="gray.600">
                                    {formatFlightDateTime(
                                      flight.returnFlight.arrivalTime,
                                    )}
                                  </Text>
                                </VStack>
                              </HStack>
                            </VStack>
                          </Box>
                        </Box>,
                      );
                    }

                    return flightCards;
                  })}
                </VStack>

                {/* 底部提示 */}
                {itinerary.flights.length > 0 && (
                  <Box mt={3} p={3} bg="blue.25" borderRadius="md">
                    <Text fontSize="sm" color="blue.700" textAlign="center">
                      📝
                      以上班機時刻僅供參考，實際班次時間以航空公司最終確認為準
                    </Text>
                  </Box>
                )}
              </CardBody>
            </Card>
          )}

          {/* 小團參團須知 */}
          {quotationSheet.miniTourInfo && (
            <Card
              bg="blue.50"
              shadow="md"
              borderRadius="xl"
              borderWidth="1px"
              borderColor="blue.200"
            >
              <CardHeader>
                <HStack>
                  <Icon as={FaInfoCircle} color="blue.500" />
                  <Heading size="md" color="blue.600">
                    小團參團須知&報名流程
                  </Heading>
                </HStack>
              </CardHeader>
              <CardBody>
                <MarkdownRenderer content={quotationSheet.miniTourInfo} />
              </CardBody>
            </Card>
          )}

          {/* 行程費用包含 */}
          {quotationSheet.costInclusions && (
            <Card
              bg="green.50"
              shadow="md"
              borderRadius="xl"
              borderWidth="1px"
              borderColor="green.200"
            >
              <CardHeader>
                <HStack>
                  <Icon as={FaInfoCircle} color="green.500" />
                  <Heading size="md" color="green.600">
                    行程費用包含
                  </Heading>
                </HStack>
              </CardHeader>
              <CardBody>
                <MarkdownRenderer content={quotationSheet.costInclusions} />
              </CardBody>
            </Card>
          )}

          {/* 行程費用不包含 */}
          {quotationSheet.costExclusions && (
            <Card
              bg="red.50"
              shadow="md"
              borderRadius="xl"
              borderWidth="1px"
              borderColor="red.200"
            >
              <CardHeader>
                <HStack>
                  <Icon as={FaInfoCircle} color="red.500" />
                  <Heading size="md" color="red.600">
                    行程費用不包含
                  </Heading>
                </HStack>
              </CardHeader>
              <CardBody>
                <MarkdownRenderer content={quotationSheet.costExclusions} />
              </CardBody>
            </Card>
          )}

          {/* 底部資訊 */}
          <Card
            bg="cyan.50"
            shadow="md"
            borderRadius="xl"
            borderWidth="1px"
            borderColor="cyan.200"
          >
            <CardBody textAlign="center">
              <VStack spacing={3}>
                <Icon as={FaInfoCircle} color="cyan.500" boxSize={6} />
                <Text fontSize="lg" fontWeight="bold" color="cyan.600">
                  如有任何問題，請聯繫我們
                </Text>
                <Text fontSize="sm" color="gray.600">
                  此報價單僅供參考，最終價格以實際訂單為準
                </Text>
                <Text fontSize="sm" color="gray.600">
                  包車小團官方LINE：@demo_minitour
                </Text>
              </VStack>
            </CardBody>
          </Card>
        </VStack>
      </Container>

      {/* PDF 下載按鈕 */}
      <PDFDownloadButton itinerary={itinerary} type="quotation" />
    </Box>
  );
}
