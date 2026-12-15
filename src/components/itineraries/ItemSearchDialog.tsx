"use client";

import {
  Box,
  Button,
  VStack,
  HStack,
  Text,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalCloseButton,
  Card,
  CardBody,
  Divider,
  useColorModeValue,
  Badge,
  Center,
  Spinner,
  Grid,
  GridItem,
  IconButton,
  Flex,
  Avatar,
} from "@chakra-ui/react";
import { useState, useMemo, useRef, useEffect } from "react";
import { Attraction } from "@/types/models/attraction";
import { Meal } from "@/types/models/meal";
import { Hotel } from "@/types/models/hotel";
import { Transportation } from "@/types/models/transportation";
import { SearchInputGroup } from "@/components/common/SearchInputGroup";
import { PaginationControls } from "@/components/common/PaginationControls";
import { AddIcon, CloseIcon } from "@chakra-ui/icons";

type ItemType = "attractions" | "meals" | "hotels" | "transportations";
type Item = Attraction | Meal | Hotel | Transportation;

interface ItemSearchDialogProps {
  type: ItemType;
  items: Item[];
  dailyItems: string[];
  displayField: string;
  onAdd: (items: Item[]) => void;
  isOpen: boolean;
  onClose: () => void;
  singleSelect?: boolean;
  // 搜尋相關的 props - 從父元件傳入
  searchInput?: string;
  setSearchInput?: (value: string) => void;
  onSearch?: () => void;
  onClearSearch?: () => void;
  isLoading?: boolean;
  error?: any;
  // 地區編碼篩選相關 props
  regionCode?: string;
  setRegionCode?: (regionCode: string) => void;
}

export default function ItemSearchDialog({
  type,
  items,
  dailyItems,
  displayField,
  onAdd,
  isOpen,
  onClose,
  singleSelect = false,
  // 搜尋相關的 props
  searchInput: externalSearchInput = "",
  setSearchInput: externalSetSearchInput,
  onSearch: externalOnSearch,
  onClearSearch: externalOnClearSearch,
  isLoading = false,
  error,
  // 地區編碼篩選相關 props
  regionCode: externalRegionCode = "",
  setRegionCode: externalSetRegionCode,
}: ItemSearchDialogProps) {
  // 本地分頁狀態（用於對話框內的分頁）
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(12); // 調整為適合卡片佈局的數量
  const [inputPage, setInputPage] = useState("1");
  // 修改：直接儲存完整的項目物件，而不是只儲存 ID
  const [selectedItems, setSelectedItems] = useState<Item[]>([]);

  const searchInputRef = useRef<HTMLInputElement>(null);

  // 搜尋相關的狀態 - 優先使用外部傳入的，否則使用本地狀態（向下相容）
  const [internalSearchInput, setInternalSearchInput] = useState("");
  const [internalSearch, setInternalSearch] = useState("");

  const searchInput = externalSearchInput || internalSearchInput;
  const setSearchInput = externalSetSearchInput || setInternalSearchInput;
  const onSearch =
    externalOnSearch ||
    (() => {
      setInternalSearch(searchInput);
      setPage(1);
    });
  const onClearSearch =
    externalOnClearSearch ||
    (() => {
      setInternalSearchInput("");
      setInternalSearch("");
      setInternalRegionCode("");
      setPage(1);
      setTimeout(() => searchInputRef.current?.focus(), 0);
    });

  // 地區編碼篩選相關的狀態 - 優先使用外部傳入的，否則使用本地狀態（向下相容）
  const [internalRegionCode, setInternalRegionCode] = useState("");

  const regionCode = externalRegionCode || internalRegionCode;
  const setRegionCode = externalSetRegionCode || setInternalRegionCode;

  // 色彩配置
  const bgColor = useColorModeValue("gray.50", "gray.900");
  const cardBg = useColorModeValue("white", "gray.800");
  const borderColor = useColorModeValue("gray.200", "gray.600");
  const selectedCardBg = useColorModeValue("blue.50", "blue.900");
  const selectedBorderColor = useColorModeValue("blue.300", "blue.500");
  const candidateCardBg = useColorModeValue("white", "gray.700");
  const candidateHoverBg = useColorModeValue("gray.50", "gray.600");
  const textColor = useColorModeValue("gray.800", "white");
  const mutedTextColor = useColorModeValue("gray.600", "gray.400");
  const headerColor = useColorModeValue("gray.600", "gray.300");

  // 過濾與分頁項目 - 如果使用外部搜尋，items 已經是過濾後的結果
  const filteredItems = useMemo(() => {
    // 如果有外部搜尋控制，直接使用傳入的 items（已過濾）
    if (externalOnSearch) {
      return items;
    }
    // 否則使用本地過濾邏輯（向下相容）
    return items.filter((item) => {
      // 搜尋關鍵字過濾
      const matchesSearch = String(item[displayField as keyof Item])
        .toLowerCase()
        .includes(internalSearch.toLowerCase());

      // 地區編碼過濾 - 只針對有 regionCode 欄位的項目類型
      const matchesRegion =
        !internalRegionCode ||
        !("regionCode" in item) ||
        (item as any).regionCode === internalRegionCode;

      return matchesSearch && matchesRegion;
    });
  }, [
    items,
    internalSearch,
    internalRegionCode,
    displayField,
    externalOnSearch,
  ]);

  const pagedItems = useMemo(() => {
    const start = (page - 1) * limit;
    return filteredItems.slice(start, start + limit);
  }, [filteredItems, page, limit]);

  const totalPage = Math.ceil(filteredItems.length / limit);
  const totalCount = filteredItems.length;

  // 同步 inputPage 當 page 改變時
  useEffect(() => {
    setInputPage(String(page));
  }, [page]);

  // 處理項目選擇
  const handleItemSelect = (itemId: string) => {
    const item = items.find((item) => item.id === itemId);
    if (!item) return;

    if (singleSelect) {
      // 單選模式：直接設定為當前項目
      setSelectedItems([item]);
    } else {
      // 多選模式：餐食和交通允許重複選擇
      if (type === "meals" || type === "transportations") {
        // 餐食和交通：總是新增，允許重複
        setSelectedItems([...selectedItems, item]);
      } else {
        // 其他類型：原本的切換邏輯
        const isSelected = selectedItems.some(
          (selectedItem) => selectedItem.id === itemId,
        );
        if (isSelected) {
          // 取消選擇
          setSelectedItems(
            selectedItems.filter((selectedItem) => selectedItem.id !== itemId),
          );
        } else {
          // 新增選擇
          setSelectedItems([...selectedItems, item]);
        }
      }
    }
  };

  // 移除已選擇的項目
  const handleRemoveSelected = (itemId: string) => {
    setSelectedItems(
      selectedItems.filter((selectedItem) => selectedItem.id !== itemId),
    );
  };

  // 處理新增項目 - 回傳完整的 objects
  const handleAdd = () => {
    if (selectedItems.length > 0) {
      // 現在 selectedItems 已經是完整的物件陣列
      onAdd(selectedItems);
      setSelectedItems([]);
      // 如果使用外部搜尋控制，透過外部清除搜尋
      if (externalOnClearSearch) {
        externalOnClearSearch();
      } else {
        setInternalSearchInput("");
        setInternalSearch("");
        setInternalRegionCode("");
      }
      setPage(1);
      onClose();
    }
  };

  // 處理關閉對話框
  const handleClose = () => {
    setSelectedItems([]);
    // 如果使用外部搜尋控制，透過外部清除搜尋
    if (externalOnClearSearch) {
      externalOnClearSearch();
    } else {
      setInternalSearchInput("");
      setInternalSearch("");
      setInternalRegionCode("");
    }
    setPage(1);
    onClose();
  };

  // 項目類型標籤與色彩
  const getTypeLabel = () => {
    switch (type) {
      case "attractions":
        return "景點項目";
      case "meals":
        return "餐食項目";
      case "hotels":
        return "住宿項目";
      case "transportations":
        return "交通項目";
      default:
        return "";
    }
  };

  const getColorScheme = () => {
    switch (type) {
      case "attractions":
        return "green";
      case "meals":
        return "orange";
      case "hotels":
        return "blue";
      case "transportations":
        return "teal";
      default:
        return "gray";
    }
  };

  const getTypeIcon = () => {
    switch (type) {
      case "attractions":
        return "🎯";
      case "meals":
        return "🍽️";
      case "hotels":
        return "🏨";
      case "transportations":
        return "🚗";
      default:
        return "📍";
    }
  };

  // 取得已選擇的項目物件 - 現在 selectedItems 已經是完整物件陣列
  const selectedItemObjects = useMemo(() => {
    return selectedItems;
  }, [selectedItems]);

  // 候選項目卡片元件
  function CandidateCard({ item }: { item: Item }) {
    const isSelected = selectedItems.some(
      (selectedItem) => selectedItem.id === item.id,
    );
    // 餐食和交通類型允許重複選擇，不禁用已選擇的項目
    const isDisabled =
      !(type === "meals" || type === "transportations") &&
      dailyItems.includes(item.id);

    // 餐食和交通類型可以重複選擇，不顯示已選擇狀態
    const showSelectedState =
      !(type === "meals" || type === "transportations") && isSelected;

    return (
      <Card
        cursor={isDisabled ? "not-allowed" : "pointer"}
        bg={showSelectedState ? selectedCardBg : candidateCardBg}
        borderColor={showSelectedState ? selectedBorderColor : borderColor}
        borderWidth="2px"
        borderStyle={showSelectedState ? "solid" : "solid"}
        _hover={
          isDisabled
            ? {}
            : {
                bg: showSelectedState ? selectedCardBg : candidateHoverBg,
                transform: "translateY(-2px)",
                shadow: "md",
              }
        }
        transition="all 0.2s"
        opacity={isDisabled ? 0.5 : 1}
        onClick={() => !isDisabled && handleItemSelect(item.id)}
        position="relative"
        overflow="hidden"
      >
        {showSelectedState && (
          <Box
            position="absolute"
            top={2}
            right={2}
            bg={`${getColorScheme()}.500`}
            color="white"
            borderRadius="full"
            w={6}
            h={6}
            display="flex"
            alignItems="center"
            justifyContent="center"
            fontSize="xs"
            fontWeight="bold"
            zIndex={1}
          >
            ✓
          </Box>
        )}
        <CardBody p={4}>
          <VStack align="start" spacing={3}>
            {/* 圖示和類型 */}
            <HStack spacing={2} w="100%">
              <Text fontSize="xl">{getTypeIcon()}</Text>
              {"regionCode" in item && (
                <Badge
                  colorScheme={getColorScheme()}
                  variant="subtle"
                  fontSize="xs"
                  px={2}
                  py={1}
                  borderRadius="md"
                >
                  {(item as any).regionCode}
                </Badge>
              )}
            </HStack>

            {/* 名稱 */}
            <Text
              fontWeight="bold"
              color={textColor}
              fontSize="sm"
              noOfLines={2}
              lineHeight="shorter"
            >
              {String(item[displayField as keyof Item])}
            </Text>

            {/* 描述 */}
            {"description" in item && item.description && (
              <Text
                fontSize="xs"
                color={mutedTextColor}
                noOfLines={2}
                lineHeight="shorter"
              >
                {item.description}
              </Text>
            )}

            {/* 成本資訊 */}
            {(type === "attractions" || type === "meals") && "cost" in item && (
              <Text
                fontSize="xs"
                fontWeight="600"
                color={`${getColorScheme()}.600`}
              >
                {type === "attractions" ? "JPY " : ""}
                {(item as any).cost.toLocaleString()}
              </Text>
            )}
          </VStack>
        </CardBody>
      </Card>
    );
  }

  // 已選擇項目卡片元件
  function SelectedCard({ item }: { item: Item }) {
    return (
      <Card
        bg={selectedCardBg}
        borderColor={selectedBorderColor}
        borderWidth="2px"
        size="sm"
      >
        <CardBody p={3}>
          <HStack spacing={2} justify="space-between" align="center">
            <HStack spacing={2} flex="1" minW="0">
              <Text fontSize="lg">{getTypeIcon()}</Text>
              <VStack align="start" spacing={0} flex="1" minW="0">
                <Text
                  fontSize="sm"
                  fontWeight="bold"
                  color={textColor}
                  noOfLines={1}
                >
                  {String(item[displayField as keyof Item])}
                </Text>
                {"regionCode" in item && (
                  <Badge
                    colorScheme={getColorScheme()}
                    variant="subtle"
                    fontSize="xs"
                    mt={1}
                  >
                    {(item as any).regionCode}
                  </Badge>
                )}
              </VStack>
            </HStack>
            <IconButton
              aria-label="移除項目"
              icon={<CloseIcon />}
              size="xs"
              variant="ghost"
              colorScheme="red"
              onClick={(e) => {
                e.stopPropagation();
                handleRemoveSelected(item.id);
              }}
              _hover={{ bg: "red.100" }}
            />
          </HStack>
        </CardBody>
      </Card>
    );
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose} size="xl">
      <ModalOverlay />
      <ModalContent maxW="95vw" maxH="95vh" m={4}>
        <ModalHeader>選擇{getTypeLabel()}</ModalHeader>
        <ModalCloseButton />
        <ModalBody p={6} overflow="hidden" display="flex">
          <VStack spacing={6} align="stretch" overflow="hidden" w="100%">
            {/* 搜尋與篩選區塊 */}
            <VStack spacing={4} align="stretch">
              <Box>
                <Text fontSize="sm" fontWeight="600" color={headerColor} mb={3}>
                  搜尋篩選
                </Text>
                <SearchInputGroup
                  searchInput={searchInput}
                  onSearchInputChange={setSearchInput}
                  onSearchSubmit={() => {
                    onSearch();
                    setPage(1);
                  }}
                  onClearSearch={() => {
                    onClearSearch();
                    setPage(1);
                  }}
                  placeholder={`搜尋${getTypeLabel()}...`}
                  searchInputRef={searchInputRef}
                  isSearching={false}
                  // 地區編碼篩選 - 只對有 regionCode 欄位的項目類型啟用
                  showRegionFilter={type !== "transportations"}
                  regionCode={regionCode}
                  onRegionCodeChange={setRegionCode}
                />
              </Box>

              <Divider />

              <PaginationControls
                page={page}
                totalPage={totalPage}
                limit={limit}
                totalCount={totalCount}
                onPageChange={setPage}
                onLimitChange={(newLimit) => {
                  setLimit(newLimit);
                  setPage(1);
                }}
                inputPage={inputPage}
                onInputPageChange={setInputPage}
                onInputPageBlur={() => {
                  const num = parseInt(inputPage);
                  if (!isNaN(num) && num >= 1 && num <= totalPage) {
                    setPage(num);
                  } else {
                    setInputPage(String(page));
                  }
                }}
                onInputPageKeyDown={(e) => {
                  if (e.key === "Enter") {
                    const num = parseInt(inputPage);
                    if (!isNaN(num) && num >= 1 && num <= totalPage) {
                      setPage(num);
                    } else {
                      setInputPage(String(page));
                    }
                  }
                }}
                isValidating={false}
              />
            </VStack>

            {/* 主要選擇區域 */}
            <Flex gap={12} flex="1" minH="0" overflow="hidden">
              {/* 候選項目區域 */}
              <Flex flex={singleSelect ? "1" : "3"} minH="0" overflow="hidden">
                <VStack spacing={4} align="stretch" overflow="hidden">
                  <HStack justify="space-between" align="center">
                    <Text fontSize="lg" fontWeight="bold" color={textColor}>
                      🎯 候選項目
                    </Text>
                    <Badge colorScheme={getColorScheme()} variant="outline">
                      {pagedItems.length} / {totalCount}
                    </Badge>
                  </HStack>

                  <Flex flex="1" overflow="hidden">
                    {pagedItems.length === 0 ? (
                      <Center py={12} flexDirection="column">
                        <Text fontSize="lg" color="gray.500" mb={2}>
                          {searchInput
                            ? "沒有找到符合條件的項目"
                            : "尚無項目資料"}
                        </Text>
                        <Text fontSize="sm" color="gray.400">
                          {searchInput ? "請嘗試調整搜尋條件" : "請稍後再試"}
                        </Text>
                      </Center>
                    ) : (
                      <Grid
                        p={4}
                        templateColumns="repeat(5, 1fr)"
                        gap={4}
                        overflow="auto"
                        w="100%"
                      >
                        {pagedItems.map((item: Item) => (
                          <GridItem key={item.id}>
                            <CandidateCard item={item} />
                          </GridItem>
                        ))}
                      </Grid>
                    )}
                  </Flex>
                </VStack>
              </Flex>

              {/* 已選擇項目區域 - 只在多選模式顯示 */}
              {!singleSelect && (
                <Flex flex="1" minH="0">
                  <VStack spacing={4} align="stretch" w="100%">
                    <HStack justify="space-between" align="center">
                      <Text fontSize="lg" fontWeight="bold" color={textColor}>
                        ✅ 已選擇項目
                      </Text>
                      <Badge colorScheme={getColorScheme()}>
                        {selectedItems.length}
                      </Badge>
                    </HStack>

                    <Box flex="1" overflowY="auto">
                      {selectedItemObjects.length === 0 ? (
                        <Center py={12} flexDirection="column">
                          <Text fontSize="md" color="gray.500" mb={2}>
                            尚未選擇任何項目
                          </Text>
                          <Text fontSize="sm" color="gray.400">
                            點擊左側候選項目進行選擇
                          </Text>
                        </Center>
                      ) : (
                        <VStack spacing={3} align="stretch">
                          {selectedItemObjects.map((item: Item) => (
                            <SelectedCard key={item.id} item={item} />
                          ))}
                        </VStack>
                      )}
                    </Box>
                  </VStack>
                </Flex>
              )}
            </Flex>
          </VStack>
        </ModalBody>

        <ModalFooter>
          <HStack spacing={4}>
            <Text fontSize="sm" color={mutedTextColor}>
              已選擇 {selectedItems.length} 個項目
            </Text>
            <Button variant="ghost" onClick={handleClose}>
              取消
            </Button>
            <Button
              colorScheme={getColorScheme()}
              onClick={handleAdd}
              isDisabled={selectedItems.length === 0}
              leftIcon={<AddIcon />}
            >
              {singleSelect ? "選擇此項目" : "加入選擇的項目"}
            </Button>
          </HStack>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
