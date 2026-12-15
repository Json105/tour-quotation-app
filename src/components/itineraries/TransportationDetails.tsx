"use client";

import { useCallback } from "react";
import {
  Box,
  Card,
  CardHeader,
  CardBody,
  Heading,
  VStack,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  NumberInput,
  NumberInputField,
  NumberInputStepper,
  NumberIncrementStepper,
  NumberDecrementStepper,
  IconButton,
  useColorModeValue,
  Text,
  Tooltip,
  Button,
  HStack,
  useToast,
  SimpleGrid,
  Badge,
  Flex,
  Input,
  FormControl,
  FormLabel,
  Divider,
  Alert,
  AlertIcon,
  AlertTitle,
  AlertDescription,
  Icon,
} from "@chakra-ui/react";
import { DeleteIcon, InfoIcon, AddIcon, EditIcon } from "@chakra-ui/icons";
import { FaCarSide, FaClock, FaRoad, FaUtensils, FaBed } from "react-icons/fa";
import { Transportation } from "@/types/models/transportation";
import { TransportationDetail } from "@/types/models/itinerary";
import {
  getTransportationCostItemConfig,
  TransportationCostItemType,
  getSectionTitle,
  getSectionIconAndColor,
} from "@/styles";
import ItineraryItemsPanel from "./ItineraryItemsPanel";
import { useItinerary } from "@/hooks/useItinerary";
import { useItineraryEditorStore } from "@/store/itineraryEditorStore";

interface TransportationDetailsProps {
  transportations: Transportation[];
  transportationDetails: TransportationDetail[];
  maxDays: number;
  onAdd: (details: TransportationDetail[]) => void;
  onRemove: (itemId: string) => void;
  onDetailChange: (
    transportationId: string,
    field: keyof Omit<TransportationDetail, "id">,
    value: number,
  ) => void;
}

// 計算費用
function calculateCosts(
  detail: TransportationDetail,
  transportation: Transportation | undefined,
): {
  baseCost: number;
  overtimeCost: number;
  extraMileageCost: number;
  driverMealCost: number;
  driverAccommodationCost: number;
  totalCost: number;
} {
  if (!transportation) {
    return {
      baseCost: 0,
      overtimeCost: 0,
      extraMileageCost: 0,
      driverMealCost: 0,
      driverAccommodationCost: 0,
      totalCost: 0,
    };
  }

  // 使用安全的數值取得，避免 undefined 或 null
  const safeNumber = (value: number | undefined | null): number => value || 0;

  const baseCost =
    safeNumber(transportation.dailyRate) * safeNumber(detail.days);
  const overtimeCost =
    safeNumber(transportation.overtimeFee) * safeNumber(detail.overtimeHours);
  const extraMileageCost =
    safeNumber(transportation.extraMileageFee) *
    safeNumber(detail.overtimeKilometers);

  // 使用數量乘以單價計算司機費用
  const driverMealCost =
    safeNumber(transportation.driverLunchFee) *
      safeNumber(detail.driverLunchCount) +
    safeNumber(transportation.driverDinnerFee) *
      safeNumber(detail.driverDinnerCount);
  const driverAccommodationCost =
    safeNumber(transportation.driverAccommodationFee) *
    safeNumber(detail.driverAccommodationCount);

  const totalCost =
    baseCost +
    overtimeCost +
    extraMileageCost +
    driverMealCost +
    driverAccommodationCost;

  return {
    baseCost,
    overtimeCost,
    extraMileageCost,
    driverMealCost,
    driverAccommodationCost,
    totalCost,
  };
}

// 根據配置創建圖標映射
const iconMap = {
  FaCarSide,
  FaClock,
  FaRoad,
  FaUtensils,
  FaBed,
} as const;

// 成本項目組件
const CostItemBox = ({
  itemType,
  value,
  unitPrice,
  unit,
  subtotal,
  placeholder,
  min = 0,
  max,
  onChange,
  editingDisabled = false,
}: {
  itemType: TransportationCostItemType;
  value: number;
  unitPrice?: number;
  unit?: string;
  subtotal: number;
  placeholder?: string;
  min?: number;
  max?: number;
  onChange: (value: number) => void;
  editingDisabled?: boolean;
}) => {
  const config = getTransportationCostItemConfig(itemType);
  if (!config) return null;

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
        <NumberInput
          value={value}
          min={min}
          max={max}
          size="sm"
          onChange={(_, val) => onChange(val || 0)}
          isDisabled={editingDisabled}
        >
          <NumberInputField placeholder={placeholder} />
          <NumberInputStepper>
            <NumberIncrementStepper />
            <NumberDecrementStepper />
          </NumberInputStepper>
        </NumberInput>
        {unitPrice && unit && (
          <Text fontSize="xs" color="gray.500">
            ¥{unitPrice.toLocaleString()}/{unit}
          </Text>
        )}
        <Text fontSize="xs" color={config.textColor} fontWeight="bold" mt={1}>
          小計：¥{subtotal.toLocaleString()}
        </Text>
      </FormControl>
    </Box>
  );
};

export default function TransportationDetails({
  transportations,
  transportationDetails,
  maxDays,
  onAdd,
  onRemove,
  onDetailChange,
}: TransportationDetailsProps) {
  const toast = useToast();
  const orderStatus = useItineraryEditorStore((s) => s.data?.orderStatus);
  const { isEditingDisabled } = useItinerary();

  // 檢查是否應該禁用編輯功能
  const editingDisabled = orderStatus ? isEditingDisabled(orderStatus) : false;

  // 色彩模式值
  const cardBg = useColorModeValue("white", "gray.800");
  const borderColor = useColorModeValue("gray.200", "gray.600");

  // 獲取標題和圖標配置
  const transportationIconConfig = getSectionIconAndColor("transportation");

  // 處理數值更新
  const handleLocalChange = useCallback(
    (
      id: string,
      field: keyof Omit<TransportationDetail, "id">,
      value: number,
    ) => {
      // 直接更新到父組件
      onDetailChange(id, field, value);
    },
    [onDetailChange],
  );

  // Handler for when transportation selection changes - 修正版本
  const handleTransportationChange = (selectedTransportations: any[]) => {
    if (selectedTransportations.length === 0) {
      return; // 沒有選擇項目，直接返回
    }

    // 修正邏輯：這裡收到的 selectedTransportations 是新選擇的項目，不包含已有項目
    // 為每個新選擇的交通工具創建 TransportationDetail
    const newDetails = selectedTransportations.map((t: any, index: number) => ({
      ...t, // Spread all fields from Transportation
      id: `${t.id}-${Date.now()}-${index}`, // 生成唯一的 ID 避免重複
      days: 1,
      overtimeHours: 0,
      overtimeKilometers: 0,
      driverLunchCount: 0,
      driverDinnerCount: 0,
      driverAccommodationCount: 0,
    }));

    // Call onAdd to update details with only new items
    onAdd(newDetails);

    toast({
      title: "交通項目已新增",
      description: `已新增 ${newDetails.length} 個交通項目`,
      status: "success",
      duration: 3000,
      isClosable: true,
    });
  };

  // 處理刪除交通項目
  const handleDeleteTransportation = (id: string) => {
    const item = transportationDetails.find((d) => d.id === id);
    onRemove(id);

    toast({
      title: "交通項目已刪除",
      description: item ? `${item.name} 已從行程中移除` : "交通項目已刪除",
      status: "info",
      duration: 3000,
      isClosable: true,
    });
  };

  // 計算總費用
  const totalCost = transportationDetails.reduce(
    (sum: number, detail: TransportationDetail) => {
      const costs = calculateCosts(detail, detail as any); // TransportationDetail 包含所有 Transportation 的屬性
      return sum + costs.totalCost;
    },
    0,
  );

  // 計算總天數
  const totalDays = transportationDetails.reduce(
    (sum: number, detail: TransportationDetail) => sum + (detail.days || 0),
    0,
  );

  return (
    <Card bg={cardBg} borderColor={borderColor} shadow="lg" borderRadius="xl">
      <CardHeader>
        <Flex justify="space-between" align="center">
          <VStack align="start" spacing={1}>
            <HStack>
              {transportationIconConfig.icon && (
                <Icon
                  as={transportationIconConfig.icon}
                  color={transportationIconConfig.color}
                />
              )}
              <Heading size="md">{getSectionTitle("transportation")}</Heading>
            </HStack>
            <Text fontSize="sm" color="gray.500">
              共 {transportationDetails.length} 個項目 | 總天數：{totalDays} 天
              | 總費用：¥{totalCost.toLocaleString()}
            </Text>
          </VStack>

          {/* 新增交通項目按鈕 - 參考 FlightInfoPanel 的設計 */}
          <ItineraryItemsPanel
            type="transportations"
            selectedItems={[]} // 修正：傳入空陣列，選擇器不顯示已有項目
            onChange={handleTransportationChange}
            buttonOnly={true}
          />
        </Flex>
      </CardHeader>

      <CardBody pt={0}>
        <VStack spacing={6} align="stretch">
          {transportationDetails.length === 0 ? (
            /* 空狀態顯示 - 參考 FlightInfoPanel */
            <Box
              p={12}
              textAlign="center"
              borderWidth="2px"
              borderStyle="dashed"
              borderColor="gray.300"
              borderRadius="xl"
              bg="gray.50"
            >
              <Text fontSize="xl" color="gray.500" mb={2}>
                🚗 尚未新增任何交通項目
              </Text>
              <Text fontSize="md" color="gray.400" mb={4}>
                點擊上方按鈕開始新增您的交通安排
              </Text>
            </Box>
          ) : (
            /* 交通詳細資訊列表 - 改用卡片設計 */
            <VStack spacing={4} align="stretch">
              {transportationDetails.map(
                (detail: TransportationDetail, index: number) => {
                  const costs = calculateCosts(detail, detail as any); // TransportationDetail 包含所有 Transportation 的屬性
                  return (
                    <Card
                      key={`transportation-${detail.id}-${index}`}
                      variant="outline"
                      borderRadius="xl"
                      _hover={{ shadow: "md", transform: "translateY(-2px)" }}
                      transition="all 0.2s"
                    >
                      <CardHeader pb={2}>
                        <Flex justify="space-between" align="center">
                          <VStack align="start" spacing={1}>
                            <HStack spacing={3}>
                              <Badge
                                colorScheme="teal"
                                variant="solid"
                                borderRadius="full"
                                px={3}
                                py={1}
                              >
                                交通工具
                              </Badge>
                              <Text
                                fontWeight="bold"
                                fontSize="lg"
                                color="teal.600"
                              >
                                {detail.name}
                              </Text>
                            </HStack>
                            <Text fontSize="sm" color="gray.500">
                              基本日租：¥
                              {(detail.dailyRate || 0).toLocaleString()}/天
                            </Text>
                          </VStack>

                          <HStack spacing={2}>
                            <Text
                              fontWeight="bold"
                              fontSize="xl"
                              color="green.600"
                            >
                              ¥{costs.totalCost.toLocaleString()}
                            </Text>
                            <Tooltip
                              label={
                                editingDisabled
                                  ? "行程已下定或已結案，無法編輯"
                                  : "刪除交通項目"
                              }
                            >
                              <IconButton
                                aria-label="刪除交通項目"
                                icon={<DeleteIcon />}
                                colorScheme="red"
                                variant="ghost"
                                size="sm"
                                onClick={() =>
                                  handleDeleteTransportation(detail.id)
                                }
                                isDisabled={editingDisabled}
                                _hover={{
                                  bg: "red.100",
                                  transform: "scale(1.1)",
                                }}
                              />
                            </Tooltip>
                          </HStack>
                        </Flex>
                      </CardHeader>

                      <CardBody pt={0}>
                        <SimpleGrid
                          columns={{ base: 2, md: 3, lg: 6 }}
                          spacing={4}
                        >
                          {/* 使用天數 */}
                          <CostItemBox
                            itemType="baseCost"
                            value={detail.days}
                            min={1}
                            max={maxDays}
                            subtotal={costs.baseCost}
                            onChange={(value) =>
                              handleLocalChange(detail.id, "days", value)
                            }
                            editingDisabled={editingDisabled}
                          />

                          {/* 超時時數 */}
                          <CostItemBox
                            itemType="overtimeCost"
                            value={detail.overtimeHours}
                            unitPrice={detail.overtimeFee}
                            unit="時"
                            subtotal={costs.overtimeCost}
                            onChange={(value) =>
                              handleLocalChange(
                                detail.id,
                                "overtimeHours",
                                value,
                              )
                            }
                            editingDisabled={editingDisabled}
                          />

                          {/* 超公里數 */}
                          <CostItemBox
                            itemType="extraMileageCost"
                            value={detail.overtimeKilometers}
                            unitPrice={detail.extraMileageFee}
                            unit="公里"
                            subtotal={costs.extraMileageCost}
                            onChange={(value) =>
                              handleLocalChange(
                                detail.id,
                                "overtimeKilometers",
                                value,
                              )
                            }
                            editingDisabled={editingDisabled}
                          />

                          {/* 司機午餐 */}
                          <CostItemBox
                            itemType="driverLunchCost"
                            value={detail.driverLunchCount}
                            unitPrice={detail.driverLunchFee}
                            unit="餐"
                            subtotal={
                              (detail.driverLunchFee || 0) *
                              (detail.driverLunchCount || 0)
                            }
                            placeholder="餐數"
                            onChange={(value) =>
                              handleLocalChange(
                                detail.id,
                                "driverLunchCount",
                                value,
                              )
                            }
                            editingDisabled={editingDisabled}
                          />

                          {/* 司機晚餐 */}
                          <CostItemBox
                            itemType="driverDinnerCost"
                            value={detail.driverDinnerCount}
                            unitPrice={detail.driverDinnerFee}
                            unit="餐"
                            subtotal={
                              (detail.driverDinnerFee || 0) *
                              (detail.driverDinnerCount || 0)
                            }
                            placeholder="餐數"
                            onChange={(value) =>
                              handleLocalChange(
                                detail.id,
                                "driverDinnerCount",
                                value,
                              )
                            }
                            editingDisabled={editingDisabled}
                          />

                          {/* 司機住宿 */}
                          <CostItemBox
                            itemType="driverAccommodationCost"
                            value={detail.driverAccommodationCount}
                            unitPrice={detail.driverAccommodationFee}
                            unit="天"
                            subtotal={
                              (detail.driverAccommodationFee || 0) *
                              (detail.driverAccommodationCount || 0)
                            }
                            placeholder="天數"
                            onChange={(value) =>
                              handleLocalChange(
                                detail.id,
                                "driverAccommodationCount",
                                value,
                              )
                            }
                            editingDisabled={editingDisabled}
                          />
                        </SimpleGrid>
                      </CardBody>
                    </Card>
                  );
                },
              )}
            </VStack>
          )}

          {/* 總計資訊 */}
          {transportationDetails.length > 0 && (
            <Alert
              status="info"
              borderRadius="lg"
              bg="blue.50"
              borderColor="blue.200"
            >
              <AlertIcon color="blue.500" />
              <Box>
                <AlertTitle color="blue.700">交通費用總計</AlertTitle>
                <AlertDescription color="blue.600">
                  總共 {transportationDetails.length} 個交通項目，合計{" "}
                  {totalDays} 天， 總費用：
                  <Text as="span" fontWeight="bold" fontSize="lg">
                    ¥{totalCost.toLocaleString()}
                  </Text>
                </AlertDescription>
              </Box>
            </Alert>
          )}
        </VStack>
      </CardBody>
    </Card>
  );
}
