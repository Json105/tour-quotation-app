import {
  Button,
  Card,
  CardBody,
  FormControl,
  FormLabel,
  HStack,
  Input,
  NumberInput,
  NumberInputField,
  Select,
  VStack,
  useToast,
  Divider,
  Text,
  Box,
  Alert,
  AlertIcon,
  AlertDescription,
  FormErrorMessage,
  Flex,
  Grid,
  GridItem,
} from "@chakra-ui/react";
import { Flight, FlightType, MealType } from "@/types/models/flight";
import { useState, useEffect } from "react";
import DateTimePicker from "@/components/common/DateTimePicker";
import {
  parseLocalDateTime,
  formatFlightDuration,
  calculateFlightDuration,
  validateFlightTiming,
  generateQuickDateTime,
} from "@/lib/dateFormatters";

interface FlightFormProps {
  flight?: Flight;
  onSubmit: (flight: Omit<Flight, "id">) => void;
  onCancel: () => void;
}

export default function FlightForm({
  flight,
  onSubmit,
  onCancel,
}: FlightFormProps) {
  const toast = useToast();
  const [formData, setFormData] = useState<Partial<Flight>>({
    type: "單程",
    mealType: "包含",
    ...flight,
  });
  const [returnFlight, setReturnFlight] = useState<Partial<Flight>>({
    type: "來回",
    mealType: "包含",
  });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  // 當 flight prop 改變時更新表單資料
  useEffect(() => {
    if (flight) {
      setFormData(flight);
      if (flight.type === "來回" && flight.returnFlight) {
        // 如果有配對的航班，載入回程航班資料
        setReturnFlight({
          type: "來回",
          mealType: flight.returnFlight.mealType || "包含",
          flightNumber: flight.returnFlight.flightNumber,
          departureAirport: flight.returnFlight.departureAirport,
          arrivalAirport: flight.returnFlight.arrivalAirport,
          departureTime: flight.returnFlight.departureTime,
          arrivalTime: flight.returnFlight.arrivalTime,
          baggageAllowance: flight.returnFlight.baggageAllowance,
        });
      }
    }
  }, [flight]);

  // 日期時間驗證函數
  const validateDateTime = () => {
    const newErrors: { [key: string]: string } = {};

    // 檢查去程航班時間
    if (formData.departureTime && formData.arrivalTime) {
      const validation = validateFlightTiming(
        formData.departureTime,
        formData.arrivalTime,
      );
      if (!validation.isValid) {
        Object.assign(newErrors, validation.errors);
      }
    }

    // 如果是來回航班，檢查回程時間
    if (
      formData.type === "來回" &&
      returnFlight.departureTime &&
      returnFlight.arrivalTime
    ) {
      const returnValidation = validateFlightTiming(
        returnFlight.departureTime,
        returnFlight.arrivalTime,
      );
      if (!returnValidation.isValid) {
        // 為回程錯誤添加前綴
        Object.keys(returnValidation.errors).forEach((key) => {
          newErrors[`return${key.charAt(0).toUpperCase()}${key.slice(1)}`] =
            returnValidation.errors[key];
        });
      }

      // 檢查回程起飛時間是否晚於去程抵達時間（至少間隔2小時）
      if (formData.arrivalTime) {
        const outboundArrival = parseLocalDateTime(formData.arrivalTime);
        const returnDeparture = parseLocalDateTime(returnFlight.departureTime);
        const minReturnTime = new Date(
          outboundArrival.getTime() + 2 * 60 * 60 * 1000,
        ); // 至少間隔2小時

        if (returnDeparture < minReturnTime) {
          newErrors.returnDepartureTime =
            "回程起飛時間至少需要在去程抵達後2小時";
        }
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // 快速設定日期時間
  const setQuickDateTime = (type: "today" | "tomorrow" | "nextWeek") => {
    const departureTime = generateQuickDateTime(type, 8); // 08:00
    const arrivalTime = generateQuickDateTime(type, 10); // 10:00 (2小時後)

    setFormData({
      ...formData,
      departureTime,
      arrivalTime,
    });
  };

  const handleSubmit = () => {
    // 檢查去程航班必填欄位
    if (
      !formData.flightNumber ||
      !formData.departureAirport ||
      !formData.arrivalAirport ||
      !formData.departureTime ||
      !formData.arrivalTime ||
      !formData.baggageAllowance
    ) {
      toast({
        title: "請填寫完整去程航班資訊",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    // 如果是來回航班，檢查回程航班必填欄位
    if (formData.type === "來回") {
      if (
        !returnFlight.flightNumber ||
        !returnFlight.departureAirport ||
        !returnFlight.arrivalAirport ||
        !returnFlight.departureTime ||
        !returnFlight.arrivalTime ||
        !returnFlight.baggageAllowance
      ) {
        toast({
          title: "請填寫完整來回程航班資訊",
          status: "error",
          duration: 3000,
          isClosable: true,
        });
        return;
      }
    }

    // 驗證日期時間
    if (!validateDateTime()) {
      toast({
        title: "請檢查航班時間設定",
        description: "時間設定不符合航班規則",
        status: "error",
        duration: 5000,
        isClosable: true,
      });
      return;
    }

    // 提交表單資料
    onSubmit({
      ...formData,
      // 如果是來回航班，加入回程航班資訊
      ...(formData.type === "來回"
        ? {
            returnFlight: {
              ...returnFlight,
              type: "來回",
              price: formData.price, // 使用相同的價格
            },
          }
        : {}),
    } as Omit<Flight, "id">);
  };

  return (
    <VStack spacing={6} align="stretch">
      {/* 航班類型選擇 */}
      <FormControl>
        <FormLabel>航班類型</FormLabel>
        <Select
          value={formData.type}
          onChange={(e) =>
            setFormData({ ...formData, type: e.target.value as FlightType })
          }
        >
          <option value="單程">單程</option>
          <option value="來回">來回</option>
        </Select>
      </FormControl>

      {/* 快速日期設定 */}
      <Box>
        <Text fontSize="sm" color="gray.600" mb={2}>
          快速設定起飛時間：
        </Text>
        <HStack spacing={2}>
          <Button
            size="xs"
            variant="outline"
            onClick={() => setQuickDateTime("today")}
          >
            今天
          </Button>
          <Button
            size="xs"
            variant="outline"
            onClick={() => setQuickDateTime("tomorrow")}
          >
            明天
          </Button>
          <Button
            size="xs"
            variant="outline"
            onClick={() => setQuickDateTime("nextWeek")}
          >
            下週
          </Button>
        </HStack>
      </Box>

      {/* 去程航班資訊 */}
      <Box
        p={6}
        borderRadius="lg"
        bg="blue.50"
        borderWidth="2px"
        borderColor="blue.200"
        shadow="sm"
      >
        <Text fontWeight="bold" mb={4} color="blue.700" fontSize="lg">
          ✈️ 去程航班
        </Text>
        <VStack spacing={4}>
          <HStack width="100%">
            <FormControl isInvalid={!!errors.flightNumber}>
              <FormLabel>航班號碼</FormLabel>
              <Input
                value={formData.flightNumber || ""}
                onChange={(e) =>
                  setFormData({ ...formData, flightNumber: e.target.value })
                }
                placeholder="例如：CI101"
              />
              <FormErrorMessage>{errors.flightNumber}</FormErrorMessage>
            </FormControl>
            <FormControl>
              <FormLabel>啟程地</FormLabel>
              <Input
                value={formData.departureAirport || ""}
                onChange={(e) =>
                  setFormData({ ...formData, departureAirport: e.target.value })
                }
                placeholder="例如：TPE"
              />
            </FormControl>
            <FormControl>
              <FormLabel>抵達地</FormLabel>
              <Input
                value={formData.arrivalAirport || ""}
                onChange={(e) =>
                  setFormData({ ...formData, arrivalAirport: e.target.value })
                }
                placeholder="例如：NRT"
              />
            </FormControl>
          </HStack>

          {/* 去程時間範圍選擇 */}
          <Grid templateColumns="1fr 1fr" gap={4} width="100%">
            <GridItem>
              <FormControl isInvalid={!!errors.departureTime}>
                <FormLabel>起飛時間</FormLabel>
                <DateTimePicker
                  value={formData.departureTime}
                  onChange={(value) => {
                    setFormData({ ...formData, departureTime: value });
                    setErrors({
                      ...errors,
                      departureTime: "",
                      arrivalTime: "",
                    });
                  }}
                  onBlur={validateDateTime}
                  isInvalid={!!errors.departureTime}
                  placeholder="選擇起飛日期時間"
                />
                <FormErrorMessage>{errors.departureTime}</FormErrorMessage>
              </FormControl>
            </GridItem>
            <GridItem>
              <FormControl isInvalid={!!errors.arrivalTime}>
                <FormLabel>抵達時間</FormLabel>
                <DateTimePicker
                  value={formData.arrivalTime}
                  onChange={(value) => {
                    setFormData({ ...formData, arrivalTime: value });
                    setErrors({ ...errors, arrivalTime: "" });
                  }}
                  onBlur={validateDateTime}
                  isInvalid={!!errors.arrivalTime}
                  placeholder="選擇抵達日期時間"
                />
                <FormErrorMessage>{errors.arrivalTime}</FormErrorMessage>
              </FormControl>
            </GridItem>
          </Grid>

          {/* 飛行時間顯示 */}
          {formData.departureTime && formData.arrivalTime && (
            <Alert status="info" borderRadius="md">
              <AlertIcon />
              <AlertDescription>
                飛行時間：
                {formatFlightDuration(
                  calculateFlightDuration(
                    formData.departureTime,
                    formData.arrivalTime,
                  ),
                )}
              </AlertDescription>
            </Alert>
          )}

          <HStack width="100%">
            <FormControl>
              <FormLabel>行李額</FormLabel>
              <Input
                value={formData.baggageAllowance || ""}
                onChange={(e) =>
                  setFormData({ ...formData, baggageAllowance: e.target.value })
                }
                placeholder="例如：20kg"
              />
            </FormControl>
            <FormControl>
              <FormLabel>機上餐</FormLabel>
              <Select
                value={formData.mealType}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    mealType: e.target.value as MealType,
                  })
                }
              >
                <option value="包含">包含</option>
                <option value="不含">不含</option>
              </Select>
            </FormControl>
          </HStack>
        </VStack>
      </Box>

      {/* 如果是來回航班，顯示回程航班資訊 */}
      {formData.type === "來回" && (
        <Box
          p={6}
          borderRadius="lg"
          bg="green.50"
          borderWidth="2px"
          borderColor="green.200"
          shadow="sm"
        >
          <Text fontWeight="bold" mb={4} color="green.700" fontSize="lg">
            🔄 回程航班
          </Text>
          <VStack spacing={4}>
            <HStack width="100%">
              <FormControl>
                <FormLabel>航班號碼</FormLabel>
                <Input
                  value={returnFlight.flightNumber || ""}
                  onChange={(e) =>
                    setReturnFlight({
                      ...returnFlight,
                      flightNumber: e.target.value,
                    })
                  }
                  placeholder="例如：CI102"
                />
              </FormControl>
              <FormControl>
                <FormLabel>啟程地</FormLabel>
                <Input
                  value={returnFlight.departureAirport || ""}
                  onChange={(e) =>
                    setReturnFlight({
                      ...returnFlight,
                      departureAirport: e.target.value,
                    })
                  }
                  placeholder="例如：NRT"
                />
              </FormControl>
              <FormControl>
                <FormLabel>抵達地</FormLabel>
                <Input
                  value={returnFlight.arrivalAirport || ""}
                  onChange={(e) =>
                    setReturnFlight({
                      ...returnFlight,
                      arrivalAirport: e.target.value,
                    })
                  }
                  placeholder="例如：TPE"
                />
              </FormControl>
            </HStack>

            {/* 回程時間範圍選擇 */}
            <Grid templateColumns="1fr 1fr" gap={4} width="100%">
              <GridItem>
                <FormControl isInvalid={!!errors.returnDepartureTime}>
                  <FormLabel>起飛時間</FormLabel>
                  <DateTimePicker
                    value={returnFlight.departureTime}
                    onChange={(value) => {
                      setReturnFlight({
                        ...returnFlight,
                        departureTime: value,
                      });
                      setErrors({
                        ...errors,
                        returnDepartureTime: "",
                        returnArrivalTime: "",
                      });
                    }}
                    onBlur={validateDateTime}
                    isInvalid={!!errors.returnDepartureTime}
                    placeholder="選擇回程起飛日期時間"
                  />
                  <FormErrorMessage>
                    {errors.returnDepartureTime}
                  </FormErrorMessage>
                </FormControl>
              </GridItem>
              <GridItem>
                <FormControl isInvalid={!!errors.returnArrivalTime}>
                  <FormLabel>抵達時間</FormLabel>
                  <DateTimePicker
                    value={returnFlight.arrivalTime}
                    onChange={(value) => {
                      setReturnFlight({ ...returnFlight, arrivalTime: value });
                      setErrors({ ...errors, returnArrivalTime: "" });
                    }}
                    onBlur={validateDateTime}
                    isInvalid={!!errors.returnArrivalTime}
                    placeholder="選擇回程抵達日期時間"
                  />
                  <FormErrorMessage>
                    {errors.returnArrivalTime}
                  </FormErrorMessage>
                </FormControl>
              </GridItem>
            </Grid>

            {/* 回程飛行時間顯示 */}
            {returnFlight.departureTime && returnFlight.arrivalTime && (
              <Alert status="info" borderRadius="md">
                <AlertIcon />
                <AlertDescription>
                  回程飛行時間：
                  {formatFlightDuration(
                    calculateFlightDuration(
                      returnFlight.departureTime,
                      returnFlight.arrivalTime,
                    ),
                  )}
                </AlertDescription>
              </Alert>
            )}

            <HStack width="100%">
              <FormControl>
                <FormLabel>行李額</FormLabel>
                <Input
                  value={returnFlight.baggageAllowance || ""}
                  onChange={(e) =>
                    setReturnFlight({
                      ...returnFlight,
                      baggageAllowance: e.target.value,
                    })
                  }
                  placeholder="例如：20kg"
                />
              </FormControl>
              <FormControl>
                <FormLabel>機上餐</FormLabel>
                <Select
                  value={returnFlight.mealType}
                  onChange={(e) =>
                    setReturnFlight({
                      ...returnFlight,
                      mealType: e.target.value as MealType,
                    })
                  }
                >
                  <option value="包含">包含</option>
                  <option value="不含">不含</option>
                </Select>
              </FormControl>
            </HStack>
          </VStack>
        </Box>
      )}

      <FormControl>
        <FormLabel>每人票款 (TWD)</FormLabel>
        <NumberInput
          value={formData.price || 0}
          onChange={(value) =>
            setFormData({ ...formData, price: Number(value) })
          }
          min={0}
        >
          <NumberInputField />
        </NumberInput>
      </FormControl>

      <HStack width="100%" justify="flex-end" spacing={3}>
        <Button onClick={onCancel} size="lg">
          取消
        </Button>
        <Button colorScheme="blue" onClick={handleSubmit} size="lg">
          {flight ? "更新航班" : "新增航班"}
        </Button>
      </HStack>
    </VStack>
  );
}
