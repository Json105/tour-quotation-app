import React, { useState, useEffect } from "react";
import {
  VStack,
  HStack,
  Box,
  Text,
  Button,
  Badge,
  Heading,
  useColorModeValue,
  Icon,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  IconButton,
  useToast,
  Tooltip,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  useDisclosure,
  Alert,
  AlertIcon,
  AlertTitle,
  AlertDescription,
} from "@chakra-ui/react";
import {
  FaInfoCircle,
  FaCog,
  FaPlane,
  FaClock,
  FaCarSide,
  FaChartLine,
  FaCheckCircle,
  FaPlus,
  FaChevronLeft,
  FaUsers,
  FaUser,
  FaPhone,
  FaUnlink,
  FaEllipsisV,
  FaSync,
  FaFlag,
  FaExclamationTriangle,
  FaSave,
} from "react-icons/fa";
import { useRouter } from "next/navigation";
import { Itinerary } from "@/types/models/itinerary";
import { getSidebarNavigationItems, getQuickInfoItems } from "@/styles";
import { StatusBadgeGroup } from "@/components/common/StatusBadge";
import DateCard from "@/components/common/DateCard";
import { useItineraryEditorStore } from "@/store/itineraryEditorStore";
import { useItinerary } from "@/hooks/useItinerary";
import { Customer } from "@/types/models/customer";

import CustomerLinkModal from "./CustomerLinkModal";

interface ItinerarySidebarProps {
  itinerary: Itinerary;
  activeSection: string;
  setActiveSection: (section: string) => void;
  onSave: () => Promise<void>;
  mode: "create" | "edit";
  isLoading: boolean;
}

export default function ItinerarySidebar({
  itinerary,
  activeSection,
  setActiveSection,
  onSave,
  mode,
  isLoading,
}: ItinerarySidebarProps) {
  const router = useRouter();
  const toast = useToast();
  const { refreshItemsData, updateMainSettings, isDirty } =
    useItineraryEditorStore();

  // 客戶相關狀態
  const [linkedCustomer, setLinkedCustomer] = useState<Customer | null>(null);
  const [isCustomerLinkModalOpen, setIsCustomerLinkModalOpen] = useState(false);
  const { isEditingDisabled, isItineraryClosed, getSaveButtonState } =
    useItinerary();

  // Modal 狀態管理
  const {
    isOpen: isCloseModalOpen,
    onOpen: onCloseModalOpen,
    onClose: onCloseModalClose,
  } = useDisclosure();

  // 主題色彩配置
  const borderColor = useColorModeValue("gray.200", "gray.700");

  // 檢查是否可以重新整理項目資料（僅草稿和已發布狀態）
  const canRefreshItems =
    itinerary.orderStatus === "draft" || itinerary.orderStatus === "published";

  // 檢查是否可以結案（僅已下訂狀態）
  const canCloseItinerary = itinerary.orderStatus === "booked";

  // 檢查是否應該禁用編輯功能（已下定或已結案狀態）
  const editingDisabled = isEditingDisabled(itinerary.orderStatus);

  // 同步已連結的客戶資訊
  useEffect(() => {
    setLinkedCustomer(itinerary.customer || null);
  }, [itinerary.customer]);

  // 取得儲存按鈕狀態
  const saveButtonState = getSaveButtonState(
    isDirty,
    isLoading,
    itinerary.orderStatus,
  );

  // 從 theme 獲取導航項目配置，並過濾掉總覽
  const navigationItems = getSidebarNavigationItems().filter(
    (item: any) => item.id !== "overview",
  );

  // 從 theme 獲取快速資訊配置
  const quickInfoItems = getQuickInfoItems();

  // 圖標映射 (包含快速資訊用的圖標)
  const allIconMap = {
    FaInfoCircle,
    FaCog,
    FaPlane,
    FaClock,
    FaCarSide,
    FaChartLine,
    FaCheckCircle,
    FaUsers,
    FaUser,
    FaPhone,
  } as const;

  // 處理重新整理項目資料
  const handleRefreshItems = async () => {
    // 檢查行程狀態
    if (!canRefreshItems) {
      toast({
        title: "無法重新整理",
        description: "只有草稿或已發布狀態的行程才能重新整理項目資料",
        status: "warning",
        duration: 4000,
        isClosable: true,
      });
      return;
    }

    try {
      await refreshItemsData();
      toast({
        title: "重新整理完成",
        description: "已成功更新所有項目資料為最新版本",
        status: "success",
        duration: 3000,
        isClosable: true,
      });
    } catch (error: any) {
      toast({
        title: "重新整理失敗",
        description: error.message || "無法更新項目資料",
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    }
  };

  // 處理結案操作
  const handleCloseItinerary = async () => {
    try {
      // 更新行程狀態為已結案
      updateMainSettings({ orderStatus: "closed" });

      // 執行儲存
      await onSave();

      // 關閉 modal
      onCloseModalClose();

      toast({
        title: "結案成功",
        description: "行程已成功結案，後續將無法進行任何修改",
        status: "success",
        duration: 4000,
        isClosable: true,
      });
    } catch (error: any) {
      toast({
        title: "結案失敗",
        description: error.message || "結案操作失敗，請稍後再試",
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    }
  };

  // 處理客戶連結
  const handleLinkCustomer = async (customer: Customer) => {
    try {
      // 更新行程的客戶資訊
      updateMainSettings({
        customer: customer, // 直接儲存整個客戶物件
        contactName: customer.name,
      });

      // 更新本地狀態
      setLinkedCustomer(customer);

      toast({
        title: "客戶連結成功",
        description: `已成功連結客戶：${customer.name}`,
        status: "success",
        duration: 3000,
        isClosable: true,
      });
    } catch (error: any) {
      toast({
        title: "客戶連結失敗",
        description: error.message || "連結客戶失敗，請稍後再試",
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    }
  };

  // 處理取消客戶連結
  const handleUnlinkCustomer = async () => {
    try {
      // 清除行程的客戶資訊
      updateMainSettings({
        customer: undefined,
        // 保留 contactName，讓用戶可以手動維護
      });

      // 更新本地狀態
      setLinkedCustomer(null);

      toast({
        title: "客戶連結已取消",
        description: "已成功取消客戶連結",
        status: "info",
        duration: 3000,
        isClosable: true,
      });
    } catch (error: any) {
      toast({
        title: "取消連結失敗",
        description: error.message || "取消客戶連結失敗，請稍後再試",
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    }
  };

  return (
    <VStack spacing={0} align="stretch" h="full">
      {/* 用戶資訊區域 */}
      <Box p={6} borderBottom="1px" borderColor={borderColor}>
        <VStack spacing={3}>
          {/* 出發日期卡片 */}
          <DateCard
            dateString={itinerary.departureDate}
            size="lg"
            colorScheme="blue"
          />

          {/* 行程名稱 */}
          <Heading size="md" textAlign="center" noOfLines={2}>
            {itinerary.name}
          </Heading>

          {/* 狀態標籤 */}
          <StatusBadgeGroup
            orderStatus={itinerary.orderStatus}
            quotationType={itinerary.quotationType}
            direction="horizontal"
            spacing={2}
            size="sm"
          />
        </VStack>
      </Box>

      {/* 快速資訊 */}
      <Box p={4} borderBottom="1px" borderColor={borderColor}>
        <HStack spacing={3} align="stretch">
          {/* 聯絡人 */}
          <HStack spacing={2}>
            <Icon as={FaUser} color="orange.500" />
            <VStack align="start" spacing={0} flex={1}>
              <Text fontSize="xs" color="gray.500">
                {linkedCustomer ? "客戶" : "聯絡人"}
              </Text>
              <Text
                fontSize="sm"
                fontWeight="medium"
                color="gray.700"
                noOfLines={1}
              >
                {linkedCustomer ? linkedCustomer.name : itinerary.contactName}
              </Text>
            </VStack>
          </HStack>

          {/* 行程天數 */}
          <HStack spacing={2}>
            <Icon
              as={
                allIconMap[
                  quickInfoItems.duration?.icon as keyof typeof allIconMap
                ]
              }
              color={quickInfoItems.duration?.color}
            />
            <VStack align="start" spacing={0} flex={1}>
              <Text fontSize="xs" color="gray.500">
                {quickInfoItems.duration?.label}
              </Text>
              <Text fontSize="sm" fontWeight="medium" color="gray.700">
                {itinerary.duration} {quickInfoItems.duration?.unit}
              </Text>
            </VStack>
          </HStack>

          {/* 旅客人數 */}
          <HStack spacing={2}>
            <Icon
              as={
                allIconMap[
                  quickInfoItems.travelers?.icon as keyof typeof allIconMap
                ]
              }
              color={quickInfoItems.travelers?.color}
            />
            <VStack align="start" spacing={0} flex={1}>
              <Text fontSize="xs" color="gray.500">
                {quickInfoItems.travelers?.label}
              </Text>
              <Text fontSize="sm" fontWeight="medium" color="gray.700">
                {itinerary.numberOfTravelers} {quickInfoItems.travelers?.unit}
              </Text>
            </VStack>
          </HStack>
        </HStack>
      </Box>

      {/* 導航選單 */}
      <VStack spacing={1} align="stretch" flex={1} p={4}>
        {navigationItems.map((item: any) => {
          const isActive = activeSection === item.id;
          const IconComponent =
            allIconMap[item.icon as keyof typeof allIconMap];

          return (
            <Button
              key={item.id}
              variant={isActive ? "solid" : "ghost"}
              colorScheme={isActive ? item.color : "gray"}
              justifyContent="flex-start"
              leftIcon={<Icon as={IconComponent} />}
              size="lg"
              h="50px"
              fontWeight={isActive ? "bold" : "medium"}
              onClick={() => setActiveSection(item.id)}
              _hover={{
                bg: isActive ? undefined : `${item.color}.50`,
                transform: "translateX(4px)",
                transition: "all 0.2s",
              }}
              transition="all 0.2s"
            >
              {item.label}
            </Button>
          );
        })}
      </VStack>

      {/* 底部操作區 */}
      <Box p={4} borderTop="1px" borderColor={borderColor}>
        <VStack spacing={3}>
          {/* 當行程已結案時，顯示結案狀態提示 */}
          {isItineraryClosed(itinerary.orderStatus) ? (
            <Alert
              status="info"
              borderRadius="md"
              bg="red.50"
              borderColor="red.200"
              borderWidth="1px"
            >
              <AlertIcon />
              <Box>
                <AlertTitle>行程已結案</AlertTitle>
                <AlertDescription>
                  此行程已完成結案，所有功能已鎖定無法編輯。
                </AlertDescription>
              </Box>
            </Alert>
          ) : (
            saveButtonState.showButton && (
              <HStack spacing={2} w="full">
                <Button
                  colorScheme={saveButtonState.colorScheme}
                  size="lg"
                  flex={1}
                  leftIcon={<Icon as={mode === "create" ? FaPlus : FaSave} />}
                  isLoading={isLoading}
                  isDisabled={saveButtonState.isDisabled}
                  loadingText={mode === "create" ? "建立中..." : "儲存中..."}
                  onClick={onSave}
                  shadow="md"
                  _hover={{ shadow: "lg", transform: "translateY(-2px)" }}
                  transition="all 0.2s"
                >
                  {mode === "create" ? "建立行程" : "儲存變更"}
                </Button>

                {/* 三點菜單 */}
                <Menu>
                  <MenuButton
                    as={IconButton}
                    icon={<Icon as={FaEllipsisV} />}
                    variant="outline"
                    size="lg"
                    colorScheme="gray"
                    aria-label="更多操作"
                    _hover={{ bg: "gray.50" }}
                  />
                  <MenuList>
                    <MenuItem
                      icon={<Icon as={FaSync} />}
                      onClick={handleRefreshItems}
                      _hover={{ bg: "blue.50" }}
                      isDisabled={!canRefreshItems}
                      color={!canRefreshItems ? "gray.400" : undefined}
                    >
                      重新整理項目資料
                      {!canRefreshItems && (
                        <Text fontSize="xs" color="gray.400" ml={2}>
                          (僅限草稿/已發布狀態)
                        </Text>
                      )}
                    </MenuItem>

                    {/* 客戶連結選項 */}
                    {!editingDisabled && (
                      <MenuItem
                        icon={<Icon as={linkedCustomer ? FaUnlink : FaUser} />}
                        onClick={() => setIsCustomerLinkModalOpen(true)}
                        _hover={{ bg: linkedCustomer ? "red.50" : "blue.50" }}
                        color={linkedCustomer ? "red.600" : undefined}
                      >
                        {linkedCustomer ? "管理客戶連結" : "連結客戶"}
                      </MenuItem>
                    )}

                    {canCloseItinerary && (
                      <MenuItem
                        icon={<Icon as={FaFlag} />}
                        onClick={onCloseModalOpen}
                        _hover={{ bg: "red.50" }}
                        color="red.600"
                      >
                        結案行程
                      </MenuItem>
                    )}
                  </MenuList>
                </Menu>
              </HStack>
            )
          )}

          <Button
            variant="outline"
            size="md"
            w="full"
            leftIcon={<Icon as={FaChevronLeft} />}
            onClick={() => router.push("/itineraries")}
          >
            返回列表
          </Button>
        </VStack>
      </Box>

      {/* 結案確認 Modal */}
      <Modal isOpen={isCloseModalOpen} onClose={onCloseModalClose}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>
            <HStack spacing={3}>
              <Icon as={FaExclamationTriangle} color="orange.500" />
              <Text>確認結案</Text>
            </HStack>
          </ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Alert status="warning" borderRadius="md" mb={4}>
              <AlertIcon />
              <Box>
                <AlertTitle>重要提醒</AlertTitle>
                <AlertDescription>
                  結案後此行程將無法進行任何修改，包括行程內容、成本計算、報價等所有資訊都將被鎖定。請確認您已完成所有必要的編輯作業。
                </AlertDescription>
              </Box>
            </Alert>
            <Text fontSize="md" color="gray.600" mb={4}>
              行程名稱：
              <Text as="span" fontWeight="bold">
                {itinerary.name}
              </Text>
            </Text>
          </ModalBody>
          <ModalFooter>
            <HStack spacing={3} w="full">
              <Button
                variant="outline"
                size="md"
                flex={1}
                onClick={onCloseModalClose}
              >
                取消
              </Button>
              <Button
                colorScheme="red"
                size="md"
                flex={1}
                onClick={handleCloseItinerary}
                leftIcon={<Icon as={FaFlag} />}
              >
                確認結案
              </Button>
            </HStack>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* 客戶連結 Modal */}
      <CustomerLinkModal
        isOpen={isCustomerLinkModalOpen}
        onClose={() => setIsCustomerLinkModalOpen(false)}
        onLinkCustomer={handleLinkCustomer}
        onUnlinkCustomer={handleUnlinkCustomer}
        currentCustomer={itinerary.customer}
      />
    </VStack>
  );
}
