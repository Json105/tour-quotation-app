"use client";

import { useState, useEffect } from "react";
import { use } from "react";
import {
  Box,
  VStack,
  HStack,
  Text,
  useToast,
  Spinner,
  Card,
  CardHeader,
  CardBody,
  IconButton,
  Flex,
  useColorModeValue,
  Container,
  Heading,
  Badge,
  useDisclosure,
  Drawer,
  DrawerBody,
  DrawerHeader,
  DrawerOverlay,
  DrawerContent,
  DrawerCloseButton,
  useBreakpointValue,
  Icon,
} from "@chakra-ui/react";
import { HamburgerIcon } from "@chakra-ui/icons";
import { useRouter } from "next/navigation";
import {
  useItineraryEditorStore,
  initItineraryEditorForCreate,
} from "@/store/itineraryEditorStore";
import { TransportationDetail } from "@/types/models/itinerary";
import MainSettingsPanel from "@/components/itineraries/MainSettingsPanel";
import FlightInfoPanel from "@/components/itineraries/FlightInfoPanel";
import CostPanel from "@/components/itineraries/CostPanel";
import TransportationDetails from "@/components/itineraries/TransportationDetails";
import ItineraryItemsPanel from "@/components/itineraries/ItineraryItemsPanel";
import ItineraryPanel from "@/components/itineraries/ItineraryPanel";
import ItinerarySidebar from "@/components/itineraries/ItinerarySidebar";
import PublishPanel from "@/components/itineraries/PublishPanel";
import { useItineraryStore } from "@/store/itineraryStore";
import {
  SIDEBAR_NAVIGATION_ITEMS,
  SidebarNavigationItemType,
  getSidebarNavigationItemConfig,
  getSectionTitle,
  getSectionIconAndColor,
} from "@/styles";

interface ItineraryDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default function ItineraryDetailPage({
  params,
}: ItineraryDetailPageProps): JSX.Element {
  // 基本 Hooks
  const { id } = use(params);
  const router = useRouter();
  const toast = useToast();
  const [activeSection, setActiveSection] = useState("settings");

  const { isOpen, onOpen, onClose } = useDisclosure();

  // Store Hooks
  const data = useItineraryEditorStore((s) => s.data);
  const mode = useItineraryEditorStore((s) => s.mode);
  const isLoading = useItineraryEditorStore((s) => s.isLoading);
  const saveToApi = useItineraryEditorStore((s) => s.saveToApi);
  const setData = useItineraryEditorStore((s) => s.setData);
  const setDirty = useItineraryEditorStore((s) => s.setDirty);
  const reset = useItineraryEditorStore((s) => s.reset);
  const fetchById = useItineraryEditorStore((s) => s.fetchById);
  const itineraryStore = useItineraryStore();
  const updateFlights = useItineraryEditorStore((s) => s.updateFlights);
  const updateDailyItinerary = useItineraryEditorStore(
    (s) => s.updateDailyItinerary,
  );
  const updateTransportationDetails = useItineraryEditorStore(
    (s) => s.updateTransportationDetails,
  );
  const updateCost = useItineraryEditorStore((s) => s.updateCost);
  const updateMainSettings = useItineraryEditorStore(
    (s) => s.updateMainSettings,
  );
  const updateConfirmationSheet = useItineraryEditorStore(
    (s) => s.updateConfirmationSheet,
  );
  const updateQuotationSheet = useItineraryEditorStore(
    (s) => s.updateQuotationSheet,
  );

  // 響應式設計
  const isMobile = useBreakpointValue({ base: true, lg: false });
  const sidebarWidth = useBreakpointValue({ base: "280px", xl: "320px" });

  // 判斷模式
  const isCreate = id === "new";

  // 主題相關
  const bgColor = useColorModeValue("gray.50", "gray.900");
  const cardBg = useColorModeValue("white", "gray.800");
  const borderColor = useColorModeValue("gray.200", "gray.700");
  const sidebarBg = useColorModeValue("white", "gray.800");
  const activeBg = useColorModeValue("blue.50", "blue.900");
  const activeColor = useColorModeValue("blue.600", "blue.200");

  // 初始化 editor store
  useEffect(() => {
    if (isCreate) {
      reset();
      initItineraryEditorForCreate();
    } else {
      reset();
      fetchById(id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const itinerary = data;

  // 計算進度百分比 (用於移動版總覽顯示)
  const getProgressPercentage = (): number => {
    if (!itinerary) return 0;
    let completedSections = 0;
    const totalSections = 5;

    // 檢查各個區塊完成度
    if (itinerary.name && itinerary.departureDate) completedSections++;
    if (itinerary.flights && itinerary.flights.length > 0) completedSections++;
    if (itinerary.dailyItineraries && itinerary.dailyItineraries.length > 0)
      completedSections++;
    if (
      itinerary.transportationDetails &&
      itinerary.transportationDetails.length > 0
    )
      completedSections++;
    if (itinerary.sellingPrice && itinerary.sellingPrice > 0)
      completedSections++;

    return Math.round((completedSections / totalSections) * 100);
  };

  // 取得狀態顏色配置 (用於移動版顯示)
  const getStatusConfig = (
    status: string,
  ): { color: string; label: string } => {
    const configs = {
      draft: { color: "gray", label: "草稿" },
      published: { color: "green", label: "已發布" },
      booked: { color: "blue", label: "已下訂" },
      closed: { color: "purple", label: "已結案" },
    };
    return configs[status as keyof typeof configs] || configs.draft;
  };

  // 圖標映射

  // 儲存處理函數
  const handleSave = async (): Promise<void> => {
    try {
      const documentId = await saveToApi();
      toast({
        title: mode === "create" ? "建立成功！" : "儲存成功！",
        status: "success",
        duration: 3000,
        isClosable: true,
      });
      if (mode === "create" && documentId !== "new") {
        router.replace(`/itineraries/${documentId}`);
      }
    } catch (error: any) {
      toast({
        title: "操作失敗",
        description: error?.message || "儲存失敗，請稍後再試",
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    }
  };

  // 載入中狀態
  if (isLoading || !itinerary) {
    return (
      <Box
        bg={bgColor}
        minH="100vh"
        display="flex"
        justifyContent="center"
        alignItems="center"
      >
        <VStack spacing={4}>
          <Spinner size="xl" thickness="4px" speed="0.65s" color="blue.500" />
          <Text fontSize="lg" color="gray.500">
            載入中...
          </Text>
        </VStack>
      </Box>
    );
  }

  // 全畫面 loading 遮罩
  if (itineraryStore.isLoading) {
    return (
      <Box
        position="fixed"
        top={0}
        left={0}
        w="100vw"
        h="100vh"
        bg="blackAlpha.600"
        zIndex={9999}
        display="flex"
        justifyContent="center"
        alignItems="center"
      >
        <VStack spacing={4}>
          <Spinner size="xl" color="white" thickness="4px" speed="0.65s" />
          <Text color="white" fontSize="lg">
            處理中...
          </Text>
        </VStack>
      </Box>
    );
  }

  // 主內容渲染函數
  const renderMainContent = (): JSX.Element => {
    switch (activeSection) {
      case "settings":
        const settingsIconConfig = getSectionIconAndColor("settings");
        return (
          <Card bg={cardBg} shadow="md" borderRadius="xl">
            <CardHeader>
              <HStack>
                {settingsIconConfig.icon && (
                  <Icon
                    as={settingsIconConfig.icon}
                    color={settingsIconConfig.color}
                  />
                )}
                <Heading size="md">{getSectionTitle("settings")}</Heading>
              </HStack>
            </CardHeader>
            <CardBody>
              <MainSettingsPanel />
            </CardBody>
          </Card>
        );

      case "flights":
        return (
          <FlightInfoPanel
            flights={itinerary.flights || []}
            onAddFlight={(flight) =>
              updateFlights([...(itinerary.flights || []), flight])
            }
            onUpdateFlight={(flight) =>
              updateFlights(
                (itinerary.flights || []).map((f) =>
                  f.id === flight.id ? flight : f,
                ),
              )
            }
            onDeleteFlight={(flightId) =>
              updateFlights(
                (itinerary.flights || []).filter((f) => f.id !== flightId),
              )
            }
          />
        );

      case "itinerary":
        return (
          <ItineraryPanel
            itinerary={itinerary}
            onUpdateDailyItinerary={updateDailyItinerary}
          />
        );

      case "transportation":
        return (
          <TransportationDetails
            transportations={[]}
            transportationDetails={itinerary.transportationDetails}
            maxDays={itinerary.duration}
            onAdd={(details: TransportationDetail[]) => {
              updateTransportationDetails([
                ...itinerary.transportationDetails,
                ...details,
              ]);
            }}
            onRemove={(id: string) =>
              updateTransportationDetails(
                itinerary.transportationDetails.filter((d) => d.id !== id),
              )
            }
            onDetailChange={(
              id: string,
              field: keyof Omit<TransportationDetail, "id">,
              value: number,
            ) => {
              const updatedDetails = itinerary.transportationDetails.map(
                (detail) =>
                  detail.id === id ? { ...detail, [field]: value } : detail,
              );
              updateTransportationDetails(updatedDetails);
            }}
          />
        );

      case "cost":
        const costIconConfig = getSectionIconAndColor("cost");
        return (
          <Card bg={cardBg} shadow="md" borderRadius="xl">
            <CardHeader>
              <HStack>
                {costIconConfig.icon && (
                  <Icon as={costIconConfig.icon} color={costIconConfig.color} />
                )}
                <Heading size="md">{getSectionTitle("cost")}</Heading>
              </HStack>
            </CardHeader>
            <CardBody>
              <CostPanel
                itinerary={itinerary}
                onUpdate={async (costItem) => {
                  updateCost(costItem);
                }}
                onUpdateSellingPrice={(sellingPrice) =>
                  updateMainSettings({ sellingPrice })
                }
                onSave={handleSave}
              />
            </CardBody>
          </Card>
        );

      case "publish":
        const publishIconConfig = getSectionIconAndColor("publish");
        return (
          <Card bg={cardBg} shadow="md" borderRadius="xl">
            <CardHeader>
              <HStack>
                {publishIconConfig.icon && (
                  <Icon
                    as={publishIconConfig.icon}
                    color={publishIconConfig.color}
                  />
                )}
                <Heading size="md">{getSectionTitle("publish")}</Heading>
              </HStack>
            </CardHeader>
            <CardBody>
              <PublishPanel
                itinerary={itinerary}
                onUpdateMainSettings={updateMainSettings}
                onUpdateConfirmationSheet={updateConfirmationSheet}
                onUpdateQuotationSheet={updateQuotationSheet}
                getProgressPercentage={getProgressPercentage}
              />
            </CardBody>
          </Card>
        );

      default:
        return <Box>選擇左側功能項目</Box>;
    }
  };

  return (
    <Box bg={bgColor}>
      <Flex>
        {/* 桌面版側邊欄 */}
        {!isMobile && (
          <Box
            w={sidebarWidth}
            bg={sidebarBg}
            borderRight="1px"
            borderColor={borderColor}
            position="fixed"
            overflowY="auto"
            shadow="lg"
          >
            <ItinerarySidebar
              itinerary={itinerary}
              activeSection={activeSection}
              setActiveSection={setActiveSection}
              onSave={handleSave}
              mode={mode}
              isLoading={itineraryStore.isLoading}
            />
          </Box>
        )}

        {/* 移動版漢堡選單 */}
        {isMobile && (
          <>
            <IconButton
              aria-label="開啟選單"
              icon={<HamburgerIcon />}
              onClick={onOpen}
              position="fixed"
              top={4}
              left={4}
              zIndex={1000}
              colorScheme="blue"
              shadow="lg"
            />
            <Drawer
              isOpen={isOpen}
              placement="left"
              onClose={onClose}
              size="sm"
            >
              <DrawerOverlay />
              <DrawerContent>
                <DrawerCloseButton />
                <DrawerHeader borderBottomWidth="1px">
                  <Text>行程管理</Text>
                </DrawerHeader>
                <DrawerBody p={0}>
                  <ItinerarySidebar
                    itinerary={itinerary}
                    activeSection={activeSection}
                    setActiveSection={setActiveSection}
                    onSave={handleSave}
                    mode={mode}
                    isLoading={itineraryStore.isLoading}
                  />
                </DrawerBody>
              </DrawerContent>
            </Drawer>
          </>
        )}

        {/* 主內容區域 */}
        <Box
          flex={1}
          ml={!isMobile ? sidebarWidth : 0}
          p={6}
          overflowY="auto"
          // minH="100vh"
        >
          <Container maxW="container.xl">
            {/* 移動版標題區 */}
            {isMobile && (
              <Card bg={cardBg} shadow="md" borderRadius="xl" mb={6} mt={12}>
                <CardBody>
                  <VStack spacing={3}>
                    <Heading size="lg" textAlign="center">
                      {itinerary.name}
                    </Heading>
                    <HStack spacing={2}>
                      <Badge
                        {...getStatusConfig(itinerary.orderStatus)}
                        variant="solid"
                        borderRadius="full"
                      >
                        {getStatusConfig(itinerary.orderStatus).label}
                      </Badge>
                      <Badge
                        colorScheme={
                          itinerary.quotationType === "direct"
                            ? "blue"
                            : "green"
                        }
                        variant="outline"
                        borderRadius="full"
                      >
                        {itinerary.quotationType === "direct" ? "直客" : "同業"}
                      </Badge>
                    </HStack>
                  </VStack>
                </CardBody>
              </Card>
            )}

            {/* 主內容 */}
            <Box>{renderMainContent()}</Box>
          </Container>
        </Box>
      </Flex>
    </Box>
  );
}
