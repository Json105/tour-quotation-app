import {
  Box,
  Button,
  Card,
  CardBody,
  CardHeader,
  HStack,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  IconButton,
  useToast,
  VStack,
  Text,
  Badge,
  Tooltip,
  Divider,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  useDisclosure,
  Flex,
  Heading,
  Icon,
  useColorModeValue,
} from "@chakra-ui/react";
import { DeleteIcon, AddIcon, EditIcon } from "@chakra-ui/icons";
import { useState } from "react";
import { Flight, FlightInfoPanelProps } from "@/types/models/flight";
import { v4 as uuidv4 } from "uuid";
import FlightForm from "./FlightForm";
import {
  formatFlightDate,
  formatFlightTimeRange,
  formatFlightDateTimeShort,
} from "@/lib/dateFormatters";
import { getSectionTitle, getSectionIconAndColor } from "@/styles";
import { useItinerary } from "@/hooks/useItinerary";
import { useItineraryEditorStore } from "@/store/itineraryEditorStore";

export default function FlightInfoPanel({
  flights = [],
  onAddFlight,
  onUpdateFlight,
  onDeleteFlight,
}: FlightInfoPanelProps) {
  const toast = useToast();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [editingFlight, setEditingFlight] = useState<Flight | null>(null);
  const orderStatus = useItineraryEditorStore((s) => s.data?.orderStatus);
  const { isEditingDisabled } = useItinerary();

  // 檢查是否應該禁用編輯功能
  const editingDisabled = orderStatus ? isEditingDisabled(orderStatus) : false;

  // 色彩模式值
  const cardBg = useColorModeValue("white", "gray.800");
  const borderColor = useColorModeValue("gray.200", "gray.600");

  // 獲取標題和圖標配置
  const flightsIconConfig = getSectionIconAndColor("flights");

  // 處理新增航班
  const handleAddFlight = (flightData: Omit<Flight, "id">) => {
    const flight = {
      ...flightData,
      id: uuidv4(),
    } as Flight;

    onAddFlight(flight);
    onClose();

    toast({
      title: "航班新增成功",
      description: `${flightData.flightNumber} 已加入行程`,
      status: "success",
      duration: 3000,
      isClosable: true,
    });
  };

  // 處理更新航班
  const handleUpdateFlight = (flightData: Omit<Flight, "id">) => {
    if (!editingFlight) return;

    onUpdateFlight({
      ...flightData,
      id: editingFlight.id,
    });
    setEditingFlight(null);
    onClose();

    toast({
      title: "航班更新成功",
      description: `${flightData.flightNumber} 資訊已更新`,
      status: "success",
      duration: 3000,
      isClosable: true,
    });
  };

  // 處理刪除航班
  const handleDeleteFlight = (flightId: string) => {
    const flight = flights.find((f) => f.id === flightId);
    onDeleteFlight(flightId);

    toast({
      title: "航班已刪除",
      description: flight
        ? `${flight.flightNumber} 已從行程中移除`
        : "航班已刪除",
      status: "info",
      duration: 3000,
      isClosable: true,
    });
  };

  // 處理開啟編輯 Modal
  const handleEditClick = (flight: Flight) => {
    setEditingFlight(flight);
    onOpen();
  };

  // 處理關閉 Modal
  const handleCloseModal = () => {
    setEditingFlight(null);
    onClose();
  };

  // 計算總票價
  const totalPrice = flights.reduce(
    (sum, flight) => sum + (flight.price || 0),
    0,
  );

  return (
    <Card bg={cardBg} borderColor={borderColor} shadow="lg">
      <CardHeader>
        <Flex justify="space-between" align="center">
          <VStack align="start" spacing={1}>
            <HStack>
              {flightsIconConfig.icon && (
                <Icon
                  as={flightsIconConfig.icon}
                  color={flightsIconConfig.color}
                />
              )}
              <Heading size="md">{getSectionTitle("flights")}</Heading>
            </HStack>
            <Text fontSize="sm" color="gray.500">
              共 {flights.length} 個航班 | 總票款：NT${" "}
              {totalPrice.toLocaleString()}
            </Text>
          </VStack>

          {/* 重新設計的新增航班按鈕 */}
          <Tooltip
            label={editingDisabled ? "行程已下定或已結案，無法編輯航班" : ""}
            isDisabled={!editingDisabled}
            placement="top"
          >
            <Button
              leftIcon={<AddIcon />}
              colorScheme="blue"
              size="lg"
              onClick={onOpen}
              isDisabled={isOpen || editingDisabled}
              bg="blue.500"
              color="white"
              _hover={{
                bg: "blue.600",
                transform: "translateY(-2px)",
                shadow: "lg",
              }}
              _active={{
                bg: "blue.700",
                transform: "translateY(0)",
              }}
              transition="all 0.2s"
              borderRadius="xl"
              px={6}
              py={6}
              fontWeight="bold"
              fontSize="md"
            >
              新增航班
            </Button>
          </Tooltip>
        </Flex>
      </CardHeader>

      <CardBody pt={0}>
        <VStack spacing={4} align="stretch">
          {flights.length === 0 ? (
            /* 空狀態顯示 */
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
                ✈️ 尚未新增任何航班
              </Text>
              <Text fontSize="md" color="gray.400" mb={4}>
                點擊上方按鈕開始新增您的航班行程
              </Text>
              <Tooltip
                label={
                  editingDisabled ? "行程已下定或已結案，無法編輯航班" : ""
                }
                isDisabled={!editingDisabled}
                placement="top"
              >
                <Button
                  colorScheme="blue"
                  variant="outline"
                  onClick={onOpen}
                  size="lg"
                  isDisabled={editingDisabled}
                >
                  新增第一個航班
                </Button>
              </Tooltip>
            </Box>
          ) : (
            /* 航班列表表格 */
            <Box
              overflowX="auto"
              borderRadius="lg"
              borderWidth="1px"
              borderColor={borderColor}
            >
              <Table variant="simple" size="md">
                <Thead bg="gray.50">
                  <Tr>
                    <Th>類型</Th>
                    <Th>航班</Th>
                    <Th>航段</Th>
                    <Th>日期</Th>
                    <Th>時間</Th>
                    <Th>行李額</Th>
                    <Th>機上餐</Th>
                    <Th>每人票款</Th>
                    <Th width="120px">操作</Th>
                  </Tr>
                </Thead>
                <Tbody>
                  {flights.map((flight) => (
                    <Tr key={flight.id} _hover={{ bg: "gray.50" }}>
                      <Td>
                        <Badge
                          colorScheme={flight.type === "來回" ? "blue" : "gray"}
                          variant="solid"
                          borderRadius="full"
                          px={3}
                          py={1}
                        >
                          {flight.type}
                        </Badge>
                      </Td>
                      <Td>
                        <VStack align="start" spacing={2}>
                          <Text fontWeight="bold" color="blue.600">
                            {flight.flightNumber}
                          </Text>
                          {flight.returnFlight && (
                            <>
                              <Divider />
                              <Text fontWeight="bold" color="green.600">
                                {flight.returnFlight.flightNumber}
                              </Text>
                            </>
                          )}
                        </VStack>
                      </Td>
                      <Td>
                        <VStack align="start" spacing={2}>
                          <Text fontSize="sm">
                            <strong>{flight.departureAirport}</strong> →{" "}
                            <strong>{flight.arrivalAirport}</strong>
                          </Text>
                          {flight.returnFlight && (
                            <>
                              <Divider />
                              <Text fontSize="sm">
                                <strong>
                                  {flight.returnFlight.departureAirport}
                                </strong>{" "}
                                →{" "}
                                <strong>
                                  {flight.returnFlight.arrivalAirport}
                                </strong>
                              </Text>
                            </>
                          )}
                        </VStack>
                      </Td>
                      <Td>
                        <VStack align="start" spacing={2}>
                          <Text fontSize="sm" fontWeight="medium">
                            {formatFlightDate(flight.departureTime)}
                          </Text>
                          {flight.returnFlight && (
                            <>
                              <Divider />
                              <Text fontSize="sm" fontWeight="medium">
                                {formatFlightDate(
                                  flight.returnFlight.departureTime,
                                )}
                              </Text>
                            </>
                          )}
                        </VStack>
                      </Td>
                      <Td>
                        <VStack align="start" spacing={2}>
                          <Text fontSize="sm">
                            {formatFlightTimeRange(
                              flight.departureTime,
                              flight.arrivalTime,
                            )}
                          </Text>
                          {flight.returnFlight && (
                            <>
                              <Divider />
                              <Text fontSize="sm">
                                {formatFlightTimeRange(
                                  flight.returnFlight.departureTime,
                                  flight.returnFlight.arrivalTime,
                                )}
                              </Text>
                            </>
                          )}
                        </VStack>
                      </Td>
                      <Td>
                        <VStack align="start" spacing={2}>
                          <Badge variant="outline" colorScheme="orange">
                            {flight.baggageAllowance}
                          </Badge>
                          {flight.returnFlight && (
                            <>
                              <Divider />
                              <Badge variant="outline" colorScheme="orange">
                                {flight.returnFlight.baggageAllowance}
                              </Badge>
                            </>
                          )}
                        </VStack>
                      </Td>
                      <Td>
                        <VStack align="start" spacing={2}>
                          <Badge
                            variant="outline"
                            colorScheme={
                              flight.mealType === "包含" ? "green" : "gray"
                            }
                          >
                            {flight.mealType}
                          </Badge>
                          {flight.returnFlight && (
                            <>
                              <Divider />
                              <Badge
                                variant="outline"
                                colorScheme={
                                  flight.returnFlight.mealType === "包含"
                                    ? "green"
                                    : "gray"
                                }
                              >
                                {flight.returnFlight.mealType}
                              </Badge>
                            </>
                          )}
                        </VStack>
                      </Td>
                      <Td>
                        <Text fontWeight="bold" color="green.600" fontSize="lg">
                          NT$ {flight.price?.toLocaleString()}
                        </Text>
                        {flight.type === "來回" && (
                          <Text fontSize="xs" color="gray.500">
                            (來回)
                          </Text>
                        )}
                      </Td>
                      <Td>
                        <HStack spacing={1}>
                          <Tooltip
                            label={
                              editingDisabled
                                ? "行程已下定或已結案，無法編輯"
                                : "編輯航班"
                            }
                          >
                            <IconButton
                              aria-label="編輯航班"
                              icon={<EditIcon />}
                              colorScheme="blue"
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEditClick(flight)}
                              isDisabled={isOpen || editingDisabled}
                              _hover={{
                                bg: "blue.100",
                                transform: "scale(1.1)",
                              }}
                            />
                          </Tooltip>
                          <Tooltip
                            label={
                              editingDisabled
                                ? "行程已下定或已結案，無法刪除"
                                : "刪除航班"
                            }
                          >
                            <IconButton
                              aria-label="刪除航班"
                              icon={<DeleteIcon />}
                              colorScheme="red"
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteFlight(flight.id)}
                              isDisabled={editingDisabled || isOpen}
                              _hover={{
                                bg: "red.100",
                                transform: "scale(1.1)",
                              }}
                            />
                          </Tooltip>
                        </HStack>
                      </Td>
                    </Tr>
                  ))}
                </Tbody>
              </Table>
            </Box>
          )}

          {/* 新增/編輯航班 Modal */}
          <Modal isOpen={isOpen} onClose={handleCloseModal} size="4xl">
            <ModalOverlay bg="blackAlpha.300" backdropFilter="blur(10px)" />
            <ModalContent
              borderRadius="2xl"
              mx={4}
              my={8}
              maxH="calc(100vh - 4rem)"
              overflow="hidden"
            >
              <ModalHeader
                bg="blue.500"
                color="white"
                borderTopRadius="2xl"
                pb={4}
              >
                <HStack spacing={3}>
                  <Text fontSize="xl" fontWeight="bold">
                    {editingFlight ? "✏️ 編輯航班" : "➕ 新增航班"}
                  </Text>
                </HStack>
              </ModalHeader>
              <ModalCloseButton color="white" />
              <ModalBody p={6} overflow="auto">
                <FlightForm
                  flight={editingFlight || undefined}
                  onSubmit={
                    editingFlight ? handleUpdateFlight : handleAddFlight
                  }
                  onCancel={handleCloseModal}
                />
              </ModalBody>
            </ModalContent>
          </Modal>
        </VStack>
      </CardBody>
    </Card>
  );
}
