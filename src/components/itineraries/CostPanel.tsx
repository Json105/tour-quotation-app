import React, { useState, useEffect, useMemo } from "react";
import {
  Card,
  CardBody,
  CardHeader,
  VStack,
  HStack,
  FormControl,
  FormLabel,
  NumberInput,
  NumberInputField,
  NumberInputStepper,
  NumberIncrementStepper,
  NumberDecrementStepper,
  Input,
  Text,
  Divider,
  Box,
  Heading,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Button,
  useToast,
  Badge,
  Flex,
  Grid,
  GridItem,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
  Icon,
  useColorModeValue,
  Progress,
  SimpleGrid,
  Accordion,
  AccordionItem,
  AccordionButton,
  AccordionPanel,
  AccordionIcon,
  Tooltip,
  Alert,
  AlertIcon,
  AlertTitle,
  AlertDescription,
  Container,
} from "@chakra-ui/react";
import {
  FaCarSide,
  FaHotel,
  FaMapMarkerAlt,
  FaUtensils,
  FaPlane,
  FaShieldAlt,
  FaYenSign,
  FaDollarSign,
  FaCalculator,
  FaMoneyBillWave,
  FaClock,
  FaRoad,
  FaBed,
  FaChartLine,
  FaSave,
  FaExclamationTriangle,
} from "react-icons/fa";

import { Itinerary, CostItem } from "@/types/models/itinerary";
import {
  getTransportationCostItemConfig,
  TransportationCostItemType,
  getItineraryItemConfig,
  ItineraryItemType,
  getSectionIconAndColor,
  getSectionTitle,
} from "@/styles";
import { useItinerary } from "@/hooks/useItinerary";

// 圖標映射（與 TransportationDetails.tsx 保持一致）
const iconMap = {
  FaCarSide,
  FaClock,
  FaRoad,
  FaUtensils,
  FaBed,
} as const;

interface CostPanelProps {
  itinerary: Itinerary;
  onUpdate: (costItem: CostItem) => Promise<void>;
  onUpdateSellingPrice: (sellingPrice: number) => void;
  onSave: () => Promise<void>;
}

function CostPanel({
  itinerary,
  onUpdate,
  onUpdateSellingPrice,
  onSave,
}: CostPanelProps) {
  const toast = useToast();
  const { getSaveButtonState } = useItinerary();

  // 檢查是否禁用編輯
  const editingDisabled =
    itinerary.orderStatus === "booked" || itinerary.orderStatus === "closed";

  // 本地狀態管理
  const [localSellingPrice, setLocalSellingPrice] = useState<number>(
    itinerary.sellingPrice || 0,
  );
  const [localInsuranceFee, setLocalInsuranceFee] = useState<number>(
    itinerary.costItem.insuranceFee || 0,
  );
  const [localOtherFees, setLocalOtherFees] = useState<number>(
    itinerary.costItem.otherFees || 0,
  );
  const [isSaving, setIsSaving] = useState(false);

  // 檢查 CostPanel 本地狀態是否有變更
  const hasLocalChanges = useMemo(() => {
    return (
      localSellingPrice !== (itinerary.sellingPrice || 0) ||
      localInsuranceFee !== (itinerary.costItem.insuranceFee || 0) ||
      localOtherFees !== (itinerary.costItem.otherFees || 0)
    );
  }, [
    localSellingPrice,
    localInsuranceFee,
    localOtherFees,
    itinerary.sellingPrice,
    itinerary.costItem.insuranceFee,
    itinerary.costItem.otherFees,
  ]);

  // 取得儲存按鈕狀態（使用 CostPanel 本地的 isDirty 狀態）
  const saveButtonState = getSaveButtonState(
    hasLocalChanges,
    isSaving,
    itinerary.orderStatus,
  );

  // 主題色彩配置
  const cardBg = useColorModeValue("white", "gray.800");
  const accentBg = useColorModeValue("gray.50", "gray.700");
  const borderColor = useColorModeValue("gray.200", "gray.600");
  const textColor = useColorModeValue("gray.600", "gray.300");
  const highlightColor = useColorModeValue("blue.500", "blue.300");

  // 當 itinerary 改變時，更新本地狀態
  useEffect(() => {
    setLocalSellingPrice(itinerary.sellingPrice || 0);
    setLocalInsuranceFee(itinerary.costItem.insuranceFee || 0);
    setLocalOtherFees(itinerary.costItem.otherFees || 0);
  }, [
    itinerary.sellingPrice,
    itinerary.costItem.insuranceFee,
    itinerary.costItem.otherFees,
  ]);

  // 計算交通相關費用
  const calculateCosts = () => {
    let baseCost = 0;
    let overtimeCost = 0;
    let extraMileageCost = 0;
    let driverLunchCost = 0;
    let driverDinnerCost = 0;
    let driverAccommodationCost = 0;

    itinerary.transportationDetails.forEach((detail) => {
      baseCost += detail.dailyRate * detail.days;
      overtimeCost += detail.overtimeFee * detail.overtimeHours;
      extraMileageCost += detail.extraMileageFee * detail.overtimeKilometers;
      driverLunchCost += detail.driverLunchFee * detail.driverLunchCount;
      driverDinnerCost += detail.driverDinnerFee * detail.driverDinnerCount;
      driverAccommodationCost +=
        detail.driverAccommodationFee * detail.driverAccommodationCount;
    });

    return {
      baseCost,
      overtimeCost,
      extraMileageCost,
      driverLunchCost,
      driverDinnerCost,
      driverAccommodationCost,
      total:
        baseCost +
        overtimeCost +
        extraMileageCost +
        driverLunchCost +
        driverDinnerCost +
        driverAccommodationCost,
    };
  };

  // 計算相關變數
  const costs = calculateCosts();
  // 計算每人攤提的交通費用（第一項）
  const perPersonTransportationCost =
    (costs.total + localOtherFees) / itinerary.numberOfTravelers;

  // 計算個人日幣費用（景點、餐食、住宿）
  const attractionCosts = itinerary.dailyItineraries.reduce(
    (total, daily) =>
      total +
      daily.items.attractions.reduce((sum, item) => sum + (item.cost || 0), 0),
    0,
  );
  const mealCosts = itinerary.dailyItineraries.reduce(
    (total, daily) =>
      total +
      daily.items.meals.reduce((sum, item) => sum + (item.cost || 0), 0),
    0,
  );
  const hotelCosts = itinerary.dailyItineraries.reduce(
    (total, daily) =>
      total +
      daily.items.hotels.reduce((sum, item) => sum + (item.cost || 0), 0),
    0,
  );
  const personalJpyCost = attractionCosts + mealCosts + hotelCosts;

  // 計算總日幣費用
  // 計算總日幣費用：每人交通攤提 + 個人項目費用
  const totalJpyCost = perPersonTransportationCost + personalJpyCost;

  // 計算台幣費用
  const flightCosts = itinerary.flights.reduce(
    (total, flight) => total + (flight.price || 0),
    0,
  );
  const totalTwdCost = flightCosts + localInsuranceFee;

  // 計算最終總成本
  const totalTwdFromJpy = Math.ceil(totalJpyCost * itinerary.exchangeRate);
  const finalTotalCost = totalTwdFromJpy + totalTwdCost;

  // 計算利潤
  const totalRevenue = localSellingPrice * itinerary.numberOfTravelers;
  const totalCost = finalTotalCost * itinerary.numberOfTravelers;
  const profit = totalRevenue - totalCost;
  const profitMargin =
    localSellingPrice > 0
      ? ((localSellingPrice - finalTotalCost) / localSellingPrice) * 100
      : 0;

  // 儲存處理函數
  const handleSave = async () => {
    setIsSaving(true);
    try {
      // 更新成本項目
      await onUpdate({
        ...itinerary.costItem,
        insuranceFee: localInsuranceFee,
        otherFees: localOtherFees,
      });

      // 更新售價
      onUpdateSellingPrice(localSellingPrice);

      // 儲存所有變更
      await onSave();

      toast({
        title: "儲存成功",
        description: "成本與售價設定已成功儲存",
        status: "success",
        duration: 3000,
        isClosable: true,
      });
    } catch (error) {
      console.error("Error saving cost panel:", error);
      toast({
        title: "儲存失敗",
        description: "儲存時發生錯誤，請稍後再試",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    } finally {
      setIsSaving(false);
    }
  };

  // 計算每人交通成本
  const calculatePerPersonCost = () => {
    return perPersonTransportationCost;
  };

  // 成本項目元件
  const ThemedCostItem = ({
    itemType,
    amount,
  }: {
    itemType: TransportationCostItemType;
    amount: number;
  }) => {
    const config = getTransportationCostItemConfig(itemType);
    if (!config) return null;

    // 圖標映射 - 與 TransportationDetails.tsx 保持一致
    const iconMap = {
      FaCarSide,
      FaClock,
      FaRoad,
      FaUtensils,
      FaBed,
    } as const;

    const IconComponent = iconMap[config.icon as keyof typeof iconMap];

    return (
      <Box
        p={4}
        bg={config.bg}
        borderRadius="lg"
        border="1px solid"
        borderColor={config.borderColor}
      >
        <FormControl>
          <FormLabel
            fontSize="xs"
            fontWeight="bold"
            color={config.textColor}
            mb={2}
          >
            <HStack spacing={2}>
              <Box p={1} bg={config.iconBg} borderRadius="full">
                <Icon as={IconComponent} color={config.iconColor} boxSize={3} />
              </Box>
              <Text>{config.label}</Text>
            </HStack>
          </FormLabel>
          <Text fontSize="lg" fontWeight="bold" color={config.textColor}>
            ¥{amount.toLocaleString()}
          </Text>
        </FormControl>
      </Box>
    );
  };

  // 統計卡片元件
  const StatCard = ({
    icon,
    label,
    value,
    helpText,
    color = "blue",
  }: {
    icon: any;
    label: string;
    value: string;
    helpText?: string;
    color?: string;
  }) => (
    <Card
      bg={cardBg}
      shadow="lg"
      borderRadius="xl"
      borderWidth="1px"
      borderColor={borderColor}
    >
      <CardBody>
        <Stat>
          <HStack spacing={3} mb={2}>
            <Box p={2} bg={`${color}.100`} borderRadius="full">
              <Icon as={icon} color={`${color}.500`} boxSize={5} />
            </Box>
            <StatLabel fontSize="sm" color={textColor}>
              {label}
            </StatLabel>
          </HStack>
          <StatNumber fontSize="2xl" color={`${color}.600`}>
            {value}
          </StatNumber>
          {helpText && (
            <StatHelpText color={textColor}>{helpText}</StatHelpText>
          )}
        </Stat>
      </CardBody>
    </Card>
  );

  return (
    <Container maxW="container.xl" p={0}>
      <VStack spacing={8} align="stretch">
        {/* 概覽統計 */}
        <SimpleGrid columns={{ base: 2, md: 4 }} spacing={6}>
          <StatCard
            icon={FaYenSign}
            label="日幣總成本"
            value={`¥${totalJpyCost.toLocaleString()}`}
            helpText={`約 NT$${totalTwdFromJpy.toLocaleString()}`}
            color="orange"
          />
          <StatCard
            icon={FaDollarSign}
            label="台幣總成本"
            value={`NT$${totalTwdCost.toLocaleString()}`}
            helpText="機票 + 保險"
            color="green"
          />
          <StatCard
            icon={FaCalculator}
            label="每人成本"
            value={`NT$${finalTotalCost.toLocaleString()}`}
            helpText="所有費用合計"
            color="purple"
          />
          <StatCard
            icon={FaChartLine}
            label="毛利率"
            value={`${profitMargin.toFixed(1)}%`}
            helpText={
              profit >= 0
                ? `獲利 NT$${profit.toLocaleString()}`
                : `虧損 NT$${Math.abs(profit).toLocaleString()}`
            }
            color={profit >= 0 ? "green" : "red"}
          />
        </SimpleGrid>

        {/* 警告提示 */}
        {profit < 0 && (
          <Alert
            status="warning"
            borderRadius="lg"
            bg="orange.50"
            borderColor="orange.200"
            borderWidth="1px"
          >
            <AlertIcon />
            <Box>
              <AlertTitle>注意！</AlertTitle>
              <AlertDescription>
                目前售價可能導致虧損，請檢查成本設定或調整售價。
              </AlertDescription>
            </Box>
          </Alert>
        )}

        {/* 詳細費用分析 */}
        <Accordion allowMultiple>
          {/* 第一項：攤提日幣費用 */}
          <AccordionItem border="none" mb={4}>
            {(() => {
              // 使用統一的交通主題配置
              const transportationConfig =
                getSectionIconAndColor("transportation");
              const TransportationIcon = transportationConfig.icon;

              return (
                <Card
                  bg={cardBg}
                  shadow="lg"
                  borderRadius="xl"
                  borderWidth="1px"
                  borderColor={borderColor}
                >
                  <AccordionButton p={0}>
                    <CardHeader w="full">
                      <HStack justify="space-between" w="full">
                        <HStack spacing={3}>
                          <Box p={3} bg="blue.100" borderRadius="full">
                            {TransportationIcon && (
                              <Icon
                                as={TransportationIcon}
                                color="blue.500"
                                boxSize={6}
                              />
                            )}
                          </Box>
                          <VStack align="start" spacing={0}>
                            <Heading size="md" color="blue.700">
                              第一項：攤提日幣費用
                            </Heading>
                            <Text fontSize="sm" color={textColor}>
                              交通及其他共同費用
                            </Text>
                          </VStack>
                        </HStack>
                        <VStack align="end" spacing={0}>
                          <Text
                            fontSize="lg"
                            fontWeight="bold"
                            color="blue.600"
                          >
                            ¥{(costs.total + localOtherFees).toLocaleString()}
                          </Text>
                          <Text fontSize="sm" color={textColor}>
                            每人 ¥{calculatePerPersonCost().toLocaleString()}
                          </Text>
                        </VStack>
                        <AccordionIcon />
                      </HStack>
                    </CardHeader>
                  </AccordionButton>
                  <AccordionPanel pb={6}>
                    <VStack spacing={4} align="stretch">
                      <Grid
                        templateColumns={{
                          base: "1fr",
                          md: "repeat(2, 1fr)",
                          lg: "repeat(3, 1fr)",
                        }}
                        gap={4}
                      >
                        <ThemedCostItem
                          itemType="baseCost"
                          amount={costs.baseCost}
                        />
                        <ThemedCostItem
                          itemType="overtimeCost"
                          amount={costs.overtimeCost}
                        />
                        <ThemedCostItem
                          itemType="extraMileageCost"
                          amount={costs.extraMileageCost}
                        />
                        <ThemedCostItem
                          itemType="driverLunchCost"
                          amount={costs.driverLunchCost}
                        />
                        <ThemedCostItem
                          itemType="driverDinnerCost"
                          amount={costs.driverDinnerCost}
                        />
                        <ThemedCostItem
                          itemType="driverAccommodationCost"
                          amount={costs.driverAccommodationCost}
                        />
                      </Grid>

                      <Divider />

                      <FormControl>
                        <FormLabel fontWeight="bold" color="gray.700">
                          <HStack spacing={2}>
                            <Icon as={FaYenSign} color="orange.500" />
                            <Text>其他費用 (日幣)</Text>
                          </HStack>
                        </FormLabel>
                        <Input
                          value={localOtherFees}
                          onChange={(e) => {
                            const value = e.target.value;
                            // 如果是空值，設為 0
                            if (value === "") {
                              setLocalOtherFees(0);
                              return;
                            }
                            // 轉換為數字
                            const numValue = Number(value);
                            // 只有是有效數字時才更新（包括負數）
                            if (!isNaN(numValue)) {
                              setLocalOtherFees(numValue);
                            }
                          }}
                          type="number"
                          placeholder="輸入金額，負數表示折扣"
                          size="lg"
                          bg={cardBg}
                          borderColor={borderColor}
                          isDisabled={editingDisabled}
                        />
                      </FormControl>
                    </VStack>
                  </AccordionPanel>
                </Card>
              );
            })()}
          </AccordionItem>

          {/* 第二項：每人日幣金額 */}
          <AccordionItem border="none" mb={4}>
            <Card
              bg={cardBg}
              shadow="lg"
              borderRadius="xl"
              borderWidth="1px"
              borderColor={borderColor}
            >
              <AccordionButton p={0}>
                <CardHeader w="full">
                  <HStack justify="space-between" w="full">
                    <HStack spacing={3}>
                      <Box p={3} bg="orange.100" borderRadius="full">
                        <Icon as={FaYenSign} color="orange.500" boxSize={6} />
                      </Box>
                      <VStack align="start" spacing={0}>
                        <Heading size="md" color="orange.700">
                          第二項：每人日幣金額
                        </Heading>
                        <Text fontSize="sm" color={textColor}>
                          住宿、景點、餐食費用
                        </Text>
                      </VStack>
                    </HStack>
                    <VStack align="end" spacing={0}>
                      <Text fontSize="lg" fontWeight="bold" color="orange.600">
                        ¥{personalJpyCost.toLocaleString()}
                      </Text>
                      <Text fontSize="sm" color={textColor}>
                        約 NT$
                        {Math.ceil(
                          personalJpyCost * itinerary.exchangeRate,
                        ).toLocaleString()}
                      </Text>
                    </VStack>
                    <AccordionIcon />
                  </HStack>
                </CardHeader>
              </AccordionButton>
              <AccordionPanel pb={6}>
                <SimpleGrid columns={{ base: 1, lg: 3 }} spacing={6}>
                  {/* 景點費用 */}
                  <Box>
                    <HStack spacing={2} mb={3}>
                      <Icon as={FaMapMarkerAlt} color="green.500" />
                      <Text fontWeight="bold" color="green.700">
                        景點費用
                      </Text>
                    </HStack>
                    <Card variant="outline" bg={accentBg}>
                      <CardBody>
                        <VStack spacing={2} align="stretch">
                          {itinerary.dailyItineraries.map((daily) =>
                            daily.items.attractions.map((attraction, index) => (
                              <HStack
                                key={`${daily.date}-${attraction.id}-${index}`}
                                justify="space-between"
                              >
                                <VStack align="start" spacing={0} flex={1}>
                                  <Text fontSize="sm" fontWeight="medium">
                                    {attraction.name}
                                  </Text>
                                  <Text fontSize="xs" color={textColor}>
                                    {daily.date}
                                  </Text>
                                </VStack>
                                <Text fontWeight="bold" color="green.600">
                                  ¥{(attraction.cost || 0).toLocaleString()}
                                </Text>
                              </HStack>
                            )),
                          )}
                          <Divider />
                          <HStack justify="space-between">
                            <Text fontWeight="bold">小計</Text>
                            <Text fontWeight="bold" color="green.600">
                              ¥{attractionCosts.toLocaleString()}
                            </Text>
                          </HStack>
                        </VStack>
                      </CardBody>
                    </Card>
                  </Box>

                  {/* 餐食費用 */}
                  <Box>
                    <HStack spacing={2} mb={3}>
                      <Icon
                        as={FaUtensils}
                        color={getItineraryItemConfig("meals").iconColor}
                      />
                      <Text
                        fontWeight="bold"
                        color={getItineraryItemConfig("meals").textColor}
                      >
                        餐食費用
                      </Text>
                    </HStack>
                    <Card variant="outline" bg={accentBg}>
                      <CardBody>
                        <VStack spacing={2} align="stretch">
                          {itinerary.dailyItineraries.map((daily) =>
                            daily.items.meals.map((meal, index) => (
                              <HStack
                                key={`${daily.date}-${meal.id}-${index}`}
                                justify="space-between"
                              >
                                <VStack align="start" spacing={0} flex={1}>
                                  <Text fontSize="sm" fontWeight="medium">
                                    {meal.name}
                                  </Text>
                                  <Text fontSize="xs" color={textColor}>
                                    {daily.date}
                                  </Text>
                                </VStack>
                                <Text
                                  fontWeight="bold"
                                  color={
                                    getItineraryItemConfig("meals").textColor
                                  }
                                >
                                  ¥{(meal.cost || 0).toLocaleString()}
                                </Text>
                              </HStack>
                            )),
                          )}
                          <Divider />
                          <HStack justify="space-between">
                            <Text fontWeight="bold">小計</Text>
                            <Text
                              fontWeight="bold"
                              color={getItineraryItemConfig("meals").textColor}
                            >
                              ¥{mealCosts.toLocaleString()}
                            </Text>
                          </HStack>
                        </VStack>
                      </CardBody>
                    </Card>
                  </Box>

                  {/* 住宿費用 */}
                  <Box>
                    <HStack spacing={2} mb={3}>
                      <Icon
                        as={FaHotel}
                        color={getItineraryItemConfig("hotels").iconColor}
                      />
                      <Text
                        fontWeight="bold"
                        color={getItineraryItemConfig("hotels").textColor}
                      >
                        住宿費用
                      </Text>
                    </HStack>
                    <Card variant="outline" bg={accentBg}>
                      <CardBody>
                        <VStack spacing={2} align="stretch">
                          {itinerary.dailyItineraries.map((daily) =>
                            daily.items.hotels.map((hotel, index) => (
                              <HStack
                                key={`${daily.date}-${hotel.id}-${index}`}
                                justify="space-between"
                              >
                                <VStack align="start" spacing={0} flex={1}>
                                  <Text fontSize="sm" fontWeight="medium">
                                    {hotel.name}
                                  </Text>
                                  <Text fontSize="xs" color={textColor}>
                                    {daily.date}
                                  </Text>
                                </VStack>
                                <Text
                                  fontWeight="bold"
                                  color={
                                    getItineraryItemConfig("hotels").textColor
                                  }
                                >
                                  ¥{(hotel.cost || 0).toLocaleString()}
                                </Text>
                              </HStack>
                            )),
                          )}
                          <Divider />
                          <HStack justify="space-between">
                            <Text fontWeight="bold">小計</Text>
                            <Text
                              fontWeight="bold"
                              color={getItineraryItemConfig("hotels").textColor}
                            >
                              ¥{hotelCosts.toLocaleString()}
                            </Text>
                          </HStack>
                        </VStack>
                      </CardBody>
                    </Card>
                  </Box>
                </SimpleGrid>
              </AccordionPanel>
            </Card>
          </AccordionItem>

          {/* 第三項：個人台幣費用 */}
          <AccordionItem border="none" mb={4}>
            <Card
              bg={cardBg}
              shadow="lg"
              borderRadius="xl"
              borderWidth="1px"
              borderColor={borderColor}
            >
              <AccordionButton p={0}>
                <CardHeader w="full">
                  <HStack justify="space-between" w="full">
                    <HStack spacing={3}>
                      <Box p={3} bg="green.100" borderRadius="full">
                        <Icon as={FaDollarSign} color="green.500" boxSize={6} />
                      </Box>
                      <VStack align="start" spacing={0}>
                        <Heading size="md" color="green.700">
                          第三項：個人台幣費用
                        </Heading>
                        <Text fontSize="sm" color={textColor}>
                          機票、保險等台幣計價
                        </Text>
                      </VStack>
                    </HStack>
                    <VStack align="end" spacing={0}>
                      <Text fontSize="lg" fontWeight="bold" color="green.600">
                        NT${totalTwdCost.toLocaleString()}
                      </Text>
                      <Text fontSize="sm" color={textColor}>
                        每人費用
                      </Text>
                    </VStack>
                    <AccordionIcon />
                  </HStack>
                </CardHeader>
              </AccordionButton>
              <AccordionPanel pb={6}>
                <Grid
                  templateColumns={{ base: "1fr", lg: "repeat(2, 1fr)" }}
                  gap={6}
                >
                  {/* 機票費用 */}
                  <Box>
                    <HStack spacing={2} mb={3}>
                      <Icon as={FaPlane} color="blue.500" />
                      <Text fontWeight="bold" color="blue.700">
                        機票費用
                      </Text>
                    </HStack>
                    <Card variant="outline" bg={accentBg}>
                      <CardBody>
                        <VStack spacing={2} align="stretch">
                          {itinerary.flights.map((flight) => (
                            <HStack key={flight.id} justify="space-between">
                              <VStack align="start" spacing={0} flex={1}>
                                <Text fontSize="sm" fontWeight="medium">
                                  {flight.flightNumber}
                                  {flight.returnFlight &&
                                    `/${flight.returnFlight.flightNumber}`}
                                </Text>
                                <Text fontSize="xs" color={textColor}>
                                  {flight.departureAirport} →{" "}
                                  {flight.arrivalAirport}
                                </Text>
                              </VStack>
                              <Text fontWeight="bold" color="blue.600">
                                NT${(flight.price || 0).toLocaleString()}
                              </Text>
                            </HStack>
                          ))}
                          <Divider />
                          <HStack justify="space-between">
                            <Text fontWeight="bold">小計</Text>
                            <Text fontWeight="bold" color="blue.600">
                              NT${flightCosts.toLocaleString()}
                            </Text>
                          </HStack>
                        </VStack>
                      </CardBody>
                    </Card>
                  </Box>

                  {/* 保險費用 */}
                  <Box>
                    <HStack spacing={2} mb={3}>
                      <Icon as={FaShieldAlt} color="orange.500" />
                      <Text fontWeight="bold" color="orange.700">
                        保險費用
                      </Text>
                    </HStack>
                    <Card variant="outline" bg={accentBg}>
                      <CardBody>
                        <FormControl>
                          <FormLabel fontSize="sm" color={textColor}>
                            每人保險費 (台幣)
                          </FormLabel>
                          <NumberInput
                            value={localInsuranceFee}
                            onChange={(value) =>
                              setLocalInsuranceFee(Number(value))
                            }
                            min={0}
                            size="lg"
                            isDisabled={editingDisabled}
                          >
                            <NumberInputField
                              bg={cardBg}
                              borderColor={borderColor}
                            />
                            <NumberInputStepper>
                              <NumberIncrementStepper />
                              <NumberDecrementStepper />
                            </NumberInputStepper>
                          </NumberInput>
                        </FormControl>
                      </CardBody>
                    </Card>
                  </Box>
                </Grid>
              </AccordionPanel>
            </Card>
          </AccordionItem>
        </Accordion>

        {/* 總成本與售價設定 */}
        <Grid templateColumns={{ base: "1fr", lg: "repeat(2, 1fr)" }} gap={6}>
          {/* 總成本計算 */}
          <Card
            bg="blue.50"
            borderColor="blue.200"
            borderWidth="2px"
            borderRadius="xl"
            shadow="lg"
          >
            <CardHeader>
              <HStack spacing={3}>
                <Box p={3} bg="blue.100" borderRadius="full">
                  <Icon as={FaCalculator} color="blue.500" boxSize={6} />
                </Box>
                <Heading size="md" color="blue.700">
                  總成本分析
                </Heading>
              </HStack>
            </CardHeader>
            <CardBody>
              <VStack spacing={4} align="stretch">
                <HStack
                  justify="space-between"
                  p={3}
                  bg="white"
                  borderRadius="md"
                  shadow="sm"
                >
                  <VStack align="start" spacing={0}>
                    <Text>日幣費用總計</Text>
                    <VStack align="start" spacing={0} mt={1}>
                      <Text fontSize="xs" color={textColor}>
                        第一項：¥{perPersonTransportationCost.toLocaleString()}
                      </Text>
                      <Text fontSize="xs" color={textColor}>
                        第二項：¥{personalJpyCost.toLocaleString()}
                      </Text>
                    </VStack>
                  </VStack>
                  <VStack align="end" spacing={0}>
                    <Text fontWeight="bold" color="blue.600">
                      ¥{totalJpyCost.toLocaleString()}
                    </Text>
                    <Text fontSize="sm" color={textColor}>
                      ≈ NT${totalTwdFromJpy.toLocaleString()}
                    </Text>
                  </VStack>
                </HStack>
                <HStack
                  justify="space-between"
                  p={3}
                  bg="white"
                  borderRadius="md"
                  shadow="sm"
                >
                  <Text>台幣費用總計</Text>
                  <Text fontWeight="bold" color="green.600">
                    NT${totalTwdCost.toLocaleString()}
                  </Text>
                </HStack>
                <Divider />
                <HStack
                  justify="space-between"
                  p={4}
                  bg="blue.100"
                  borderRadius="md"
                >
                  <Text fontWeight="bold" fontSize="lg">
                    每人總成本
                  </Text>
                  <Text fontWeight="bold" fontSize="xl" color="blue.700">
                    NT${finalTotalCost.toLocaleString()}
                  </Text>
                </HStack>
                <Text fontSize="sm" color={textColor} textAlign="center">
                  匯率：1 JPY = {itinerary.exchangeRate} TWD
                </Text>
              </VStack>
            </CardBody>
          </Card>

          {/* 售價設定 */}
          <Card
            bg="green.50"
            borderColor="green.200"
            borderWidth="2px"
            borderRadius="xl"
            shadow="lg"
          >
            <CardHeader>
              <HStack spacing={3}>
                <Box p={3} bg="green.100" borderRadius="full">
                  <Icon as={FaMoneyBillWave} color="green.500" boxSize={6} />
                </Box>
                <Heading size="md" color="green.700">
                  售價設定
                </Heading>
              </HStack>
            </CardHeader>
            <CardBody>
              <VStack spacing={4} align="stretch">
                <FormControl>
                  <FormLabel fontWeight="bold" color="green.700">
                    每人售價 (台幣)
                  </FormLabel>
                  <NumberInput
                    value={localSellingPrice}
                    onChange={(value) => setLocalSellingPrice(Number(value))}
                    min={0}
                    size="lg"
                    isDisabled={editingDisabled}
                  >
                    <NumberInputField
                      bg="white"
                      borderColor="green.300"
                      _hover={{ borderColor: "green.400" }}
                      _focus={{
                        borderColor: "green.500",
                        boxShadow: "0 0 0 1px var(--chakra-colors-green-500)",
                      }}
                      fontSize="lg"
                    />
                    <NumberInputStepper>
                      <NumberIncrementStepper borderColor="green.300" />
                      <NumberDecrementStepper borderColor="green.300" />
                    </NumberInputStepper>
                  </NumberInput>
                </FormControl>

                <Box p={4} bg="white" borderRadius="md" shadow="sm">
                  <VStack spacing={2} align="stretch">
                    <HStack justify="space-between">
                      <Text fontWeight="bold">總售價</Text>
                      <Text fontSize="xl" fontWeight="bold" color="green.600">
                        NT${totalRevenue.toLocaleString()}
                      </Text>
                    </HStack>
                    <HStack justify="space-between">
                      <Text>每人毛利</Text>
                      <Text
                        fontWeight="bold"
                        color={
                          localSellingPrice - finalTotalCost >= 0
                            ? "green.600"
                            : "red.500"
                        }
                      >
                        NT$
                        {(localSellingPrice - finalTotalCost).toLocaleString()}
                      </Text>
                    </HStack>
                    <HStack justify="space-between">
                      <Text>預估總毛利</Text>
                      <Text
                        fontWeight="bold"
                        color={profit >= 0 ? "green.600" : "red.500"}
                      >
                        NT${profit.toLocaleString()}
                      </Text>
                    </HStack>
                    <HStack justify="space-between">
                      <Text>毛利率</Text>
                      <Badge
                        colorScheme={profit >= 0 ? "green" : "red"}
                        fontSize="sm"
                        px={2}
                        py={1}
                      >
                        {profitMargin.toFixed(1)}%
                      </Badge>
                    </HStack>
                  </VStack>
                </Box>

                {saveButtonState.showButton && (
                  <Button
                    colorScheme="red"
                    onClick={handleSave}
                    size="lg"
                    leftIcon={<Icon as={FaSave} />}
                    isLoading={isSaving}
                    loadingText="儲存中..."
                    isDisabled={saveButtonState.isDisabled || editingDisabled}
                    shadow="md"
                    _hover={{ shadow: "lg", transform: "translateY(-2px)" }}
                    transition="all 0.2s"
                  >
                    儲存並更新售價和成本
                  </Button>
                )}
              </VStack>
            </CardBody>
          </Card>
        </Grid>

        {/* 利潤分析進度條 */}
        {localSellingPrice > 0 && (
          <Card
            bg={cardBg}
            shadow="lg"
            borderRadius="xl"
            borderWidth="1px"
            borderColor={borderColor}
          >
            <CardHeader>
              <HStack spacing={3}>
                <Box p={3} bg="purple.100" borderRadius="full">
                  <Icon as={FaChartLine} color="purple.500" boxSize={6} />
                </Box>
                <Heading size="md" color="purple.700">
                  獲利分析
                </Heading>
              </HStack>
            </CardHeader>
            <CardBody>
              <VStack spacing={4}>
                <HStack w="full" justify="space-between">
                  <Text>成本覆蓋率</Text>
                  <Text
                    fontWeight="bold"
                    color={profitMargin >= 0 ? "green.500" : "red.500"}
                  >
                    {((localSellingPrice / finalTotalCost) * 100).toFixed(1)}%
                  </Text>
                </HStack>
                <Progress
                  value={Math.min(
                    (localSellingPrice / finalTotalCost) * 100,
                    100,
                  )}
                  colorScheme={profitMargin >= 0 ? "green" : "red"}
                  size="lg"
                  w="full"
                  borderRadius="full"
                />
                <Text fontSize="sm" color={textColor} textAlign="center">
                  {profitMargin >= 0
                    ? `恭喜！此售價可獲得 ${profitMargin.toFixed(1)}% 的毛利率`
                    : `注意：此售價將產生 ${Math.abs(profitMargin).toFixed(1)}% 的虧損`}
                </Text>
              </VStack>
            </CardBody>
          </Card>
        )}
      </VStack>
    </Container>
  );
}

export default CostPanel;
