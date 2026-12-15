import React from "react";
import {
  VStack,
  HStack,
  Box,
  Text,
  Grid,
  Card,
  CardHeader,
  CardBody,
  Progress,
  Button,
  Link,
  useColorModeValue,
  useClipboard,
  useToast,
  Tooltip,
  Alert,
  AlertIcon,
  AlertTitle,
  AlertDescription,
  Icon,
  FormControl,
  FormLabel,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
} from "@chakra-ui/react";
import {
  FaExternalLinkAlt,
  FaCopy,
  FaEye,
  FaLink,
  FaCheckCircle,
  FaExclamationTriangle,
  FaDesktop,
  FaMobile,
  FaGlobe,
  FaChevronDown,
  FaEdit,
  FaClipboardList,
  FaFlag,
  FaUser,
  FaBuilding,
} from "react-icons/fa";
import {
  Itinerary,
  ConfirmationSheet,
  QuotationSheet,
} from "@/types/models/itinerary";
import ConfirmationSheetCard from "./ConfirmationSheetCard";
import QuotationSheetCard from "./QuotationSheetCard";
import { useItinerary } from "@/hooks/useItinerary";
import {
  getOrderStatusOptions,
  getQuotationTypeOptions,
  getOrderStatusChipConfig,
  getQuotationTypeChipConfig,
} from "@/styles";

interface PublishPanelProps {
  itinerary: Itinerary;
  onUpdateMainSettings: (settings: Partial<Itinerary>) => void;
  onUpdateConfirmationSheet: (confirmationSheet: ConfirmationSheet) => void;
  onUpdateQuotationSheet: (quotationSheet: QuotationSheet) => void;
  getProgressPercentage: () => number;
}

function PublishPanel({
  itinerary,
  onUpdateMainSettings,
  onUpdateConfirmationSheet,
  onUpdateQuotationSheet,
  getProgressPercentage,
}: PublishPanelProps) {
  const toast = useToast();
  const {
    isItineraryPublished,
    canEditConfirmationSheet,
    isItineraryDraft,
    shouldShowQuotationPublicWarning,
    isItineraryClosed,
  } = useItinerary();

  // 檢查是否禁用編輯（除了狀態欄位）
  const editingDisabled =
    itinerary.orderStatus === "booked" || itinerary.orderStatus === "closed";

  // 主題色彩配置
  const cardBg = useColorModeValue("white", "gray.800");
  const borderColor = useColorModeValue("gray.200", "gray.700");

  // 生成兩個版型的公開頁面連結
  const modernUrl = `${window.location.origin}/view-itinerary/${itinerary.documentId}`;
  const simpleUrl = `${window.location.origin}/view-itinerary2/${itinerary.documentId}`;

  // 分別為兩個版型設置剪貼板功能
  const { hasCopied: hasModernCopied, onCopy: onModernCopy } =
    useClipboard(modernUrl);
  const { hasCopied: hasSimpleCopied, onCopy: onSimpleCopy } =
    useClipboard(simpleUrl);

  // 複製現代版型連結到剪貼板
  const handleCopyModernLink = () => {
    onModernCopy();
    toast({
      title: "連結已複製",
      description: "現代版型連結已複製到剪貼板",
      status: "success",
      duration: 2000,
      isClosable: true,
    });
  };

  // 複製簡約版型連結到剪貼板
  const handleCopySimpleLink = () => {
    onSimpleCopy();
    toast({
      title: "連結已複製",
      description: "簡約版型連結已複製到剪貼板",
      status: "success",
      duration: 2000,
      isClosable: true,
    });
  };

  // 檢查是否可以顯示公開連結
  const isPublished = isItineraryPublished(itinerary.orderStatus);

  // 處理報價類型變更
  const handleQuotationTypeChange = (type: "direct" | "wholesale") => {
    onUpdateMainSettings({ quotationType: type });
  };

  // 處理訂單狀態變更
  const handleOrderStatusChange = (
    status: "draft" | "published" | "booked" | "closed",
  ) => {
    onUpdateMainSettings({ orderStatus: status });
  };

  // 從主題獲取選項配置
  const quotationTypeOptions = getQuotationTypeOptions();
  // 過濾掉「已結案」選項，因為結案操作已移至側邊欄三點菜單
  const orderStatusOptions = getOrderStatusOptions().filter(
    (option) => option.value !== "closed",
  );

  // 圖標映射
  const iconMap = {
    FaEdit,
    FaCheckCircle,
    FaClipboardList,
    FaFlag,
    FaUser,
    FaBuilding,
  } as const;

  // 創建 Chip 式選項的函數
  const createChipMenuItem = (
    option: any,
    currentValue: string,
    onClick: (value: string) => void,
    isOrderStatus: boolean = false,
  ) => {
    const isSelected = currentValue === option.value;
    const chipConfig = isOrderStatus
      ? getOrderStatusChipConfig(option.value)
      : getQuotationTypeChipConfig(option.value);

    const IconComponent = iconMap[option.config.icon as keyof typeof iconMap];

    return (
      <MenuItem
        key={option.value}
        onClick={() => onClick(option.value)}
        px={3}
        py={2}
        _hover={{ bg: "transparent" }}
        _focus={{ bg: "transparent" }}
      >
        <Box
          px={4}
          py={2}
          borderRadius="full"
          borderWidth="1px"
          transition="all 0.2s"
          w="full"
          display="flex"
          alignItems="center"
          gap={2}
          {...(isSelected
            ? {
                bg: chipConfig._selected?.bg,
                borderColor: chipConfig._selected?.borderColor,
                color: chipConfig._selected?.color,
              }
            : {
                bg: chipConfig.bg,
                borderColor: chipConfig.borderColor,
                color: chipConfig.color,
                _hover: chipConfig._hover,
              })}
        >
          {IconComponent && <Icon as={IconComponent} boxSize={3} />}
          <Text fontWeight="medium">{option.label}</Text>
        </Box>
      </MenuItem>
    );
  };

  // 獲取當前選項的顯示內容
  const getCurrentOptionDisplay = (
    options: any[],
    currentValue: string,
    isOrderStatus: boolean = false,
  ) => {
    const currentOption = options.find((opt) => opt.value === currentValue);
    if (!currentOption) return currentValue;

    const IconComponent =
      iconMap[currentOption.config.icon as keyof typeof iconMap];

    return (
      <HStack spacing={2}>
        {IconComponent && <Icon as={IconComponent} boxSize={3} />}
        <Text fontWeight="medium">{currentOption.label}</Text>
      </HStack>
    );
  };

  return (
    <VStack spacing={6} align="stretch">
      {/* 發布預覽 - 移到最上方並整合狀態編輯 */}
      <Card
        variant="outline"
        borderRadius="lg"
        bg={cardBg}
        borderColor={borderColor}
        shadow="sm"
      >
        <CardBody>
          <VStack spacing={6} align="stretch">
            {/* 狀態設定區域 - Chip 式下拉選單 */}
            <Grid
              templateColumns={{ base: "1fr", md: "repeat(2, 1fr)" }}
              gap={6}
            >
              <Tooltip
                label={editingDisabled ? "行程已下定或結案，無法編輯" : ""}
                isDisabled={!editingDisabled}
              >
                <FormControl>
                  <FormLabel fontWeight="bold">報價類型</FormLabel>
                  <Menu>
                    {(() => {
                      const chipConfig = getQuotationTypeChipConfig(
                        itinerary.quotationType,
                      );
                      return (
                        <MenuButton
                          as={Button}
                          width="fit-content"
                          maxW="200px"
                          justifyContent="space-between"
                          isDisabled={editingDisabled}
                          px={3}
                          py={2}
                          fontSize="sm"
                          borderRadius="full"
                          borderWidth="1px"
                          bg={chipConfig._selected?.bg || chipConfig.bg}
                          borderColor={
                            chipConfig._selected?.borderColor ||
                            chipConfig.borderColor
                          }
                          color={
                            chipConfig._selected?.color || chipConfig.color
                          }
                          _hover={
                            !editingDisabled
                              ? chipConfig._selected?._hover ||
                                chipConfig._hover
                              : {}
                          }
                          transition="all 0.2s"
                          variant="unstyled"
                          minH="auto"
                          h="auto"
                        >
                          <HStack spacing={2} w="full" justify="space-between">
                            {getCurrentOptionDisplay(
                              quotationTypeOptions,
                              itinerary.quotationType,
                            )}
                            <Icon as={FaChevronDown} boxSize={3} ml={2} />
                          </HStack>
                        </MenuButton>
                      );
                    })()}
                    <MenuList minW="full">
                      {quotationTypeOptions.map((option) =>
                        createChipMenuItem(
                          option,
                          itinerary.quotationType,
                          (value) =>
                            handleQuotationTypeChange(
                              value as "direct" | "wholesale",
                            ),
                          false,
                        ),
                      )}
                    </MenuList>
                  </Menu>
                </FormControl>
              </Tooltip>

              <FormControl>
                <FormLabel fontWeight="bold">訂單狀態</FormLabel>
                {/* 當狀態為已結案時，顯示靜態chip */}
                {isItineraryClosed(itinerary.orderStatus) ? (
                  <Box
                    width="fit-content"
                    maxW="200px"
                    px={3}
                    py={2}
                    fontSize="sm"
                    borderRadius="full"
                    borderWidth="1px"
                    bg="red.500"
                    borderColor="red.500"
                    color="white"
                    transition="all 0.2s"
                  >
                    <HStack spacing={2}>
                      <Icon as={FaFlag} boxSize={3} />
                      <Text fontWeight="medium">已結案</Text>
                    </HStack>
                  </Box>
                ) : (
                  <Menu>
                    {(() => {
                      const chipConfig = getOrderStatusChipConfig(
                        itinerary.orderStatus,
                      );
                      return (
                        <MenuButton
                          as={Button}
                          width="fit-content"
                          maxW="200px"
                          justifyContent="space-between"
                          px={3}
                          py={2}
                          fontSize="sm"
                          borderRadius="full"
                          borderWidth="1px"
                          bg={chipConfig._selected?.bg || chipConfig.bg}
                          borderColor={
                            chipConfig._selected?.borderColor ||
                            chipConfig.borderColor
                          }
                          color={
                            chipConfig._selected?.color || chipConfig.color
                          }
                          _hover={
                            chipConfig._selected?._hover || chipConfig._hover
                          }
                          transition="all 0.2s"
                          variant="unstyled"
                          minH="auto"
                          h="auto"
                        >
                          <HStack spacing={2} w="full" justify="space-between">
                            {getCurrentOptionDisplay(
                              orderStatusOptions,
                              itinerary.orderStatus,
                              true,
                            )}
                            <Icon as={FaChevronDown} boxSize={3} ml={2} />
                          </HStack>
                        </MenuButton>
                      );
                    })()}
                    <MenuList minW="full">
                      {orderStatusOptions.map((option) =>
                        createChipMenuItem(
                          option,
                          itinerary.orderStatus,
                          (value) =>
                            handleOrderStatusChange(
                              value as
                                | "draft"
                                | "published"
                                | "booked"
                                | "closed",
                            ),
                          true,
                        ),
                      )}
                    </MenuList>
                  </Menu>
                )}
              </FormControl>
            </Grid>

            {/* 狀態資訊顯示 */}
            <Grid
              templateColumns={{ base: "1fr", md: "repeat(2, 1fr)" }}
              gap={4}
            >
              <VStack spacing={3} align="stretch">
                <HStack justify="space-between">
                  <Text fontWeight="bold">完成度：</Text>
                  <HStack>
                    <Progress
                      value={getProgressPercentage()}
                      colorScheme="blue"
                      size="sm"
                      w="100px"
                      borderRadius="full"
                    />
                    <Text fontSize="sm" fontWeight="bold" color="blue.500">
                      {getProgressPercentage()}%
                    </Text>
                  </HStack>
                </HStack>
                <HStack justify="space-between">
                  <Text fontWeight="bold">公開狀態：</Text>
                  <HStack>
                    <Icon
                      as={isPublished ? FaCheckCircle : FaExclamationTriangle}
                      color={isPublished ? "green.500" : "orange.500"}
                    />
                    <Text
                      color={isPublished ? "green.500" : "orange.500"}
                      fontWeight="bold"
                    >
                      {isPublished ? "可公開檢視" : "尚未公開"}
                    </Text>
                  </HStack>
                </HStack>
              </VStack>
            </Grid>
          </VStack>
        </CardBody>
      </Card>

      {/* 發布狀態提示 */}
      {!isPublished && (
        <Alert
          status="warning"
          borderRadius="lg"
          bg="orange.50"
          borderColor="orange.200"
          borderWidth="1px"
        >
          <AlertIcon />
          <Box>
            <AlertTitle>尚未發布</AlertTitle>
            <AlertDescription>
              請將狀態設定為「已發布」或以上，才能生成公開頁面連結供客戶檢視。
            </AlertDescription>
          </Box>
        </Alert>
      )}

      {/* 確認單編輯權限提示 */}
      {!canEditConfirmationSheet(itinerary.orderStatus) && (
        <Alert
          status="info"
          borderRadius="lg"
          bg="blue.50"
          borderColor="blue.200"
          borderWidth="1px"
        >
          <AlertIcon />
          <Box>
            <AlertTitle>確認單編輯提示</AlertTitle>
            <AlertDescription>
              行程確認單需要在狀態達到「已發布」或以上時才能編輯。目前狀態為「草稿」，請先調整訂單狀態。
            </AlertDescription>
          </Box>
        </Alert>
      )}

      {/* 公開頁面連結區域 */}
      {isPublished && (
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
                <Icon as={FaLink} color="green.500" boxSize={6} />
              </Box>
              <VStack align="start" spacing={0}>
                <Text fontSize="lg" fontWeight="bold" color="green.700">
                  公開頁面連結
                </Text>
                <Text fontSize="sm" color="green.600">
                  客戶可透過以下連結檢視不同版型的行程詳情
                </Text>
              </VStack>
            </HStack>
          </CardHeader>
          <CardBody>
            <VStack spacing={4} align="stretch">
              {/* 並排的兩個版型連結 */}
              <Grid
                templateColumns={{ base: "1fr", md: "repeat(2, 1fr)" }}
                gap={4}
              >
                {/* 現代版型連結 */}
                <VStack spacing={3} align="stretch">
                  <HStack spacing={2}>
                    <Icon as={FaDesktop} color="blue.500" />
                    <Text fontSize="sm" fontWeight="bold" color="blue.600">
                      現代版型
                    </Text>
                  </HStack>

                  <VStack
                    spacing={3}
                    p={3}
                    bg="white"
                    borderRadius="md"
                    borderWidth="1px"
                    borderColor="blue.200"
                  >
                    {/* 連結顯示 */}
                    <HStack spacing={2} w="full">
                      <Icon as={FaEye} color="blue.500" boxSize={3} />
                      <Text
                        flex={1}
                        fontSize="xs"
                        fontFamily="mono"
                        color="blue.700"
                        noOfLines={1}
                      >
                        {modernUrl}
                      </Text>
                    </HStack>

                    {/* 操作按鈕 */}
                    <VStack spacing={2} w="full">
                      <Button
                        as={Link}
                        href={modernUrl}
                        target="_blank"
                        colorScheme="blue"
                        size="sm"
                        leftIcon={<Icon as={FaExternalLinkAlt} />}
                        w="full"
                        _hover={{ textDecoration: "none" }}
                      >
                        開啟連結
                      </Button>
                      <Tooltip label={hasModernCopied ? "已複製!" : "複製連結"}>
                        <Button
                          colorScheme="blue"
                          variant="outline"
                          size="sm"
                          leftIcon={<Icon as={FaCopy} />}
                          onClick={handleCopyModernLink}
                          isDisabled={hasModernCopied}
                          w="full"
                        >
                          {hasModernCopied ? "已複製" : "複製"}
                        </Button>
                      </Tooltip>
                    </VStack>
                  </VStack>
                </VStack>

                {/* 簡約版型連結 */}
                <VStack spacing={3} align="stretch">
                  <HStack spacing={2}>
                    <Icon as={FaMobile} color="purple.500" />
                    <Text fontSize="sm" fontWeight="bold" color="purple.600">
                      簡約版型
                    </Text>
                  </HStack>

                  <VStack
                    spacing={3}
                    p={3}
                    bg="white"
                    borderRadius="md"
                    borderWidth="1px"
                    borderColor="purple.200"
                  >
                    {/* 連結顯示 */}
                    <HStack spacing={2} w="full">
                      <Icon as={FaEye} color="purple.500" boxSize={3} />
                      <Text
                        flex={1}
                        fontSize="xs"
                        fontFamily="mono"
                        color="purple.700"
                        noOfLines={1}
                      >
                        {simpleUrl}
                      </Text>
                    </HStack>

                    {/* 操作按鈕 */}
                    <VStack spacing={2} w="full">
                      <Button
                        as={Link}
                        href={simpleUrl}
                        target="_blank"
                        colorScheme="purple"
                        size="sm"
                        leftIcon={<Icon as={FaExternalLinkAlt} />}
                        w="full"
                        _hover={{ textDecoration: "none" }}
                      >
                        開啟連結
                      </Button>
                      <Tooltip label={hasSimpleCopied ? "已複製!" : "複製連結"}>
                        <Button
                          colorScheme="purple"
                          variant="outline"
                          size="sm"
                          leftIcon={<Icon as={FaCopy} />}
                          onClick={handleCopySimpleLink}
                          isDisabled={hasSimpleCopied}
                          w="full"
                        >
                          {hasSimpleCopied ? "已複製" : "複製"}
                        </Button>
                      </Tooltip>
                    </VStack>
                  </VStack>
                </VStack>
              </Grid>

              {/* 安全提示 */}
              <Alert status="info" borderRadius="md" bg="blue.50">
                <AlertIcon />
                <Text fontSize="sm">
                  此連結為公開可存取，任何擁有連結的人都可以檢視行程內容。請妥善保管連結。
                </Text>
              </Alert>

              {/* 直客報價公開顯示提示 */}
              {shouldShowQuotationPublicWarning(
                itinerary.quotationType,
                itinerary.orderStatus,
              ) && (
                <Alert
                  status="warning"
                  borderRadius="md"
                  bg="orange.50"
                  borderColor="orange.200"
                  borderWidth="1px"
                >
                  <AlertIcon />
                  <Box>
                    <HStack spacing={2} mb={1}>
                      <Icon as={FaGlobe} color="orange.500" boxSize={4} />
                      <Text fontSize="sm" fontWeight="bold" color="orange.700">
                        報價資訊公開顯示中
                      </Text>
                    </HStack>
                    <Text fontSize="sm" color="orange.600">
                      由於此行程為「直客報價」且已發布，報價單內容將在公開頁面中直接顯示給客戶。
                      請確認所有資訊都是最新且正確的內容。
                    </Text>
                  </Box>
                </Alert>
              )}
            </VStack>
          </CardBody>
        </Card>
      )}

      {/* 報價單 - 隨時可編輯 */}
      <QuotationSheetCard
        itinerary={itinerary}
        onUpdateQuotationSheet={onUpdateQuotationSheet}
        disabled={editingDisabled}
      />

      {/* 行程確認單 - 僅在達到發布狀態時顯示 */}
      {canEditConfirmationSheet(itinerary.orderStatus) && (
        <ConfirmationSheetCard
          itinerary={itinerary}
          onUpdateConfirmationSheet={onUpdateConfirmationSheet}
          disabled={editingDisabled}
        />
      )}
    </VStack>
  );
}

export default PublishPanel;
