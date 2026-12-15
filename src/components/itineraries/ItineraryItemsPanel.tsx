import React, { useState, useMemo, useEffect } from "react";
import {
  Box,
  VStack,
  Input,
  Textarea,
  Select,
  Button,
  HStack,
  Text,
  Divider,
  Spinner,
  Tag,
  TagLabel,
  TagCloseButton,
  Tooltip,
  FormControl,
  FormLabel,
  IconButton,
} from "@chakra-ui/react";
import ItemSelector from "./ItemSelector";
import { useItemList } from "@/hooks/useItemList";
import { Attraction } from "@/types/models/attraction";
import { Hotel } from "@/types/models/hotel";
import { Meal } from "@/types/models/meal";
import ItemSearchDialog from "./ItemSearchDialog";
import {
  AddIcon,
  CloseIcon,
  ChevronUpIcon,
  ChevronDownIcon,
} from "@chakra-ui/icons";
import { getItineraryItemConfig, ItineraryItemType } from "@/styles";
import { useItinerary } from "@/hooks/useItinerary";
import { useItineraryEditorStore } from "@/store/itineraryEditorStore";

/** 僅供 ItineraryItemsPanel 內部型別使用 - 現已改用 theme.ts 的統一型別 */
// type ItineraryItemType = "attractions" | "hotels" | "meals" | "transportations";

interface ItineraryItemsPanelProps {
  type: ItineraryItemType;
  /** TODO: 型別細化，現為 any[] 以支援多型別擴充 */
  selectedItems: any[];
  /** TODO: 型別細化，現為 any[] 以支援多型別擴充 */
  onChange: (items: any[]) => void;
  displayField?: string;
  singleSelect?: boolean;
  /** 預留未來擴充用，暫未使用 */
  title?: string;
  buttonOnly?: boolean;
}

// 共用元件：行程項目選擇面板，使用共用 hook 確保與 items 頁面行為一致
const ItineraryItemsPanel: React.FC<ItineraryItemsPanelProps> = ({
  type,
  selectedItems,
  onChange,
  displayField = "name",
  singleSelect = false,
  title,
  buttonOnly = false,
}) => {
  // 新增對話框狀態
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const orderStatus = useItineraryEditorStore((s) => s.data?.orderStatus);
  const { isEditingDisabled } = useItinerary();

  // 檢查是否應該禁用編輯功能
  const editingDisabled = orderStatus ? isEditingDisabled(orderStatus) : false;

  // 使用共用 hook，配置為選擇器模式
  const {
    items,
    searchInput,
    setSearchInput,
    handleSearch,
    clearSearch,
    regionCode,
    setRegionCode,
    isValidating,
    error,
  } = useItemList(type, {
    defaultLimit: 100, // 選擇器需要顯示更多項目
    enablePagination: false, // 選擇器不需要分頁
    suspense: false, // 對話框中不使用 suspense
  });

  // 新增項目 - 接收完整的 objects
  /** 保留 any[] 以支援多型別擴充，未來可細化型別 */
  const handleAdd = (newItems: any[]) => {
    if (singleSelect) {
      onChange([newItems[0]]);
    } else {
      // 餐食和交通類型允許重複選擇，其他類型避免重複
      if (type === "meals" || type === "transportations") {
        // 餐食和交通可以重複選擇，直接添加新項目
        onChange([...selectedItems, ...newItems]);
      } else {
        // 其他類型合併現有項目與新項目，避免重複
        const existingIds = selectedItems.map((item) => item.id);
        const uniqueNewItems = newItems.filter(
          (item) => !existingIds.includes(item.id),
        );
        onChange([...selectedItems, ...uniqueNewItems]);
      }
    }
    setIsDialogOpen(false);
  };
  const handleRemove = (id: string, index?: number) => {
    if (typeof index === "number") {
      // 按索引移除（用於重複項目）
      onChange(selectedItems.filter((_, i) => i !== index));
    } else {
      // 按 ID 移除（向下相容）
      onChange(selectedItems.filter((item) => item.id !== id));
    }
  };

  // 已選項目的 ids 陣列（用於 ItemSearchDialog 的 dailyItems）
  const selectedIds = selectedItems.map((item) => item.id);

  // 調整項目順序的函數
  const moveItem = (fromIndex: number, toIndex: number) => {
    const newItems = [...selectedItems];
    const [movedItem] = newItems.splice(fromIndex, 1);
    newItems.splice(toIndex, 0, movedItem);
    onChange(newItems);
  };

  // 上移項目
  const moveUp = (index: number) => {
    if (index > 0) {
      moveItem(index, index - 1);
    }
  };

  // 下移項目
  const moveDown = (index: number) => {
    if (index < selectedItems.length - 1) {
      moveItem(index, index + 1);
    }
  };

  // 取得順序標示
  const getOrderLabel = (index: number) => {
    if (type === "attractions") {
      return (index + 1).toString();
    } else if (type === "meals") {
      const mealLabels = ["早", "中", "晚", "其他"];
      return mealLabels[index] || `其他${index - 2}`;
    }
    return "";
  };

  // 樣式色彩依 type 決定 - 使用統一的 theme 配置
  const getColorScheme = () => {
    const config = getItineraryItemConfig(type);
    return config.colorScheme;
  };

  return (
    <Box>
      <VStack align="stretch" spacing={3}>
        {/* 標題和新增按鈕橫排 */}
        <HStack justify="space-between" align="center">
          {/* 新增/選擇按鈕 - 始終顯示，方便更換 */}
          <Tooltip
            label={
              editingDisabled
                ? "行程已下定或已結案，無法編輯"
                : `${singleSelect ? "選擇" : "新增"}${type === "attractions" ? "景點" : type === "hotels" ? "住宿" : type === "transportations" ? "交通" : "餐食"}`
            }
          >
            <Button
              size="lg"
              colorScheme={getColorScheme()}
              leftIcon={<AddIcon />}
              onClick={() => setIsDialogOpen(true)}
              variant="solid"
              isDisabled={editingDisabled}
              _hover={{
                bg: `${getColorScheme()}.600`,
                transform: "translateY(-2px)",
                shadow: "lg",
              }}
              _active={{
                bg: `${getColorScheme()}.700`,
                transform: "translateY(0)",
              }}
              transition="all 0.2s"
              borderRadius="xl"
              px={6}
              py={6}
              fontWeight="bold"
              fontSize="md"
            >
              {singleSelect ? "選擇" : "新增"}
              {type === "attractions"
                ? "景點"
                : type === "hotels"
                  ? "住宿"
                  : type === "transportations"
                    ? "交通"
                    : "餐食"}
            </Button>
          </Tooltip>
        </HStack>
        {/* 新增對話框 - 使用共用 hook 提供的資料和搜尋功能 */}
        <ItemSearchDialog
          type={type}
          items={items}
          dailyItems={selectedIds}
          displayField={displayField}
          onAdd={handleAdd}
          isOpen={isDialogOpen}
          onClose={() => setIsDialogOpen(false)}
          singleSelect={singleSelect}
          // 傳遞搜尋相關的 props，確保 API 搜尋正常運作
          searchInput={searchInput}
          setSearchInput={setSearchInput}
          onSearch={handleSearch}
          onClearSearch={clearSearch}
          isLoading={isValidating}
          error={error}
          // 傳遞地區編碼篩選相關的 props
          regionCode={regionCode}
          setRegionCode={setRegionCode}
        />
        {/* 已選項目列表（垂直排列） - 只在非 buttonOnly 模式顯示 */}
        {!buttonOnly && (
          <VStack spacing={2} align="stretch">
            {type === "hotels"
              ? selectedItems.map((h: any, index: number) => (
                  <Box
                    key={`hotel-${index}-${h.id || h.documentId}`}
                    borderRadius="lg"
                    bg={`${getColorScheme()}.50`}
                    border="1px solid"
                    borderColor={`${getColorScheme()}.200`}
                    p={3}
                    width="100%"
                  >
                    <VStack spacing={2} align="stretch">
                      {/* 住宿名稱和關閉按鈕 */}
                      <HStack justify="space-between" align="center">
                        <Text
                          fontWeight="bold"
                          color={`${getColorScheme()}.700`}
                        >
                          {h.name || "未命名飯店"}
                        </Text>
                        <Tooltip
                          label={
                            editingDisabled
                              ? "行程已下定或已結案，無法編輯"
                              : "移除住宿"
                          }
                        >
                          <IconButton
                            aria-label="移除住宿"
                            icon={<CloseIcon />}
                            size="xs"
                            variant="ghost"
                            colorScheme="red"
                            onClick={() => handleRemove(h.id)}
                            isDisabled={editingDisabled}
                            _hover={{
                              bg: "red.100",
                            }}
                          />
                        </Tooltip>
                      </HStack>

                      {/* 編輯欄位 */}
                      <HStack spacing={2}>
                        <FormControl flex="1">
                          <FormLabel fontSize="xs" color="gray.600" mb={1}>
                            每晚房價
                          </FormLabel>
                          <Input
                            type="number"
                            min={0}
                            value={h.cost ?? ""}
                            placeholder="輸入房價"
                            size="sm"
                            bg="white"
                            borderColor="blue.200"
                            isDisabled={editingDisabled}
                            onChange={(e) => {
                              const newCost = Number(e.target.value);
                              // 更新特定 hotel 的 cost
                              const updatedItems = selectedItems.map((item) =>
                                item.id === h.id
                                  ? { ...item, cost: newCost }
                                  : item,
                              );
                              onChange(updatedItems);
                            }}
                          />
                        </FormControl>

                        <FormControl flex="1">
                          <FormLabel fontSize="xs" color="gray.600" mb={1}>
                            餐食型態
                          </FormLabel>
                          <Select
                            value={h.mealType ?? ""}
                            placeholder="選擇餐食"
                            size="sm"
                            bg="white"
                            borderColor="blue.200"
                            isDisabled={editingDisabled}
                            onChange={(e) => {
                              const newMealType = e.target.value;
                              // 更新特定 hotel 的 mealType
                              const updatedItems = selectedItems.map((item) =>
                                item.id === h.id
                                  ? { ...item, mealType: newMealType }
                                  : item,
                              );
                              onChange(updatedItems);
                            }}
                          >
                            <option value="素泊">素泊</option>
                            <option value="一泊朝食">一泊朝食</option>
                            <option value="一泊二食">一泊二食</option>
                          </Select>
                        </FormControl>
                      </HStack>

                      {/* 內部註記欄位 */}
                      <FormControl>
                        <FormLabel fontSize="xs" color="gray.600" mb={1}>
                          內部註記
                        </FormLabel>
                        <Textarea
                          value={h.note ?? ""}
                          placeholder="輸入內部註記..."
                          size="sm"
                          bg="white"
                          borderColor="blue.200"
                          isDisabled={editingDisabled}
                          rows={3}
                          resize="vertical"
                          onChange={(e) => {
                            const newNote = e.target.value;
                            // 更新特定 hotel 的 note
                            const updatedItems = selectedItems.map((item) =>
                              item.id === h.id
                                ? { ...item, note: newNote }
                                : item,
                            );
                            onChange(updatedItems);
                          }}
                        />
                      </FormControl>
                    </VStack>
                  </Box>
                ))
              : type === "transportations"
                ? selectedItems.map((t: any, index: number) => (
                    <Tag
                      key={`transportation-${index}-${t.id || t.documentId}`}
                      size="md"
                      borderRadius="lg"
                      variant="subtle"
                      colorScheme={getColorScheme()}
                      py={2}
                      px={3}
                      display="flex"
                      alignItems="center"
                      justifyContent="space-between"
                      width="100%"
                    >
                      <TagLabel fontWeight="bold">
                        {t.name || "未命名"}
                      </TagLabel>
                      <TagCloseButton
                        onClick={() => handleRemove(t.id, index)}
                        isDisabled={editingDisabled}
                      />
                    </Tag>
                  ))
                : selectedItems.map((item: any, index: number) => (
                    <Box
                      key={`${type}-${index}-${item.id || item.documentId}`}
                      borderRadius="lg"
                      bg={`${getColorScheme()}.50`}
                      border="1px solid"
                      borderColor={`${getColorScheme()}.200`}
                      p={2}
                      width="100%"
                    >
                      <HStack spacing={2} align="center">
                        {/* 順序標示 */}
                        <Box
                          minW="24px"
                          h="24px"
                          borderRadius="full"
                          bg={`${getColorScheme()}.500`}
                          color="white"
                          display="flex"
                          alignItems="center"
                          justifyContent="center"
                          fontSize="xs"
                          fontWeight="bold"
                        >
                          {getOrderLabel(index)}
                        </Box>

                        {/* 項目名稱 */}
                        <Text
                          fontWeight="bold"
                          color={`${getColorScheme()}.700`}
                          flex="1"
                        >
                          {item.name || "未命名"}
                        </Text>

                        {/* 上下移動按鈕 */}
                        <VStack spacing={0}>
                          {index > 0 && (
                            <Tooltip
                              label={
                                editingDisabled
                                  ? "行程已下定或已結案，無法編輯"
                                  : "上移"
                              }
                            >
                              <IconButton
                                aria-label="上移"
                                icon={<ChevronUpIcon />}
                                size="xs"
                                variant="ghost"
                                colorScheme={getColorScheme()}
                                onClick={() => moveUp(index)}
                                isDisabled={editingDisabled}
                                _hover={{
                                  bg: `${getColorScheme()}.100`,
                                }}
                              />
                            </Tooltip>
                          )}
                          {index < selectedItems.length - 1 && (
                            <Tooltip
                              label={
                                editingDisabled
                                  ? "行程已下定或已結案，無法編輯"
                                  : "下移"
                              }
                            >
                              <IconButton
                                aria-label="下移"
                                icon={<ChevronDownIcon />}
                                size="xs"
                                variant="ghost"
                                colorScheme={getColorScheme()}
                                onClick={() => moveDown(index)}
                                isDisabled={editingDisabled}
                                _hover={{
                                  bg: `${getColorScheme()}.100`,
                                }}
                              />
                            </Tooltip>
                          )}
                        </VStack>

                        {/* 移除按鈕 */}
                        <Tooltip
                          label={
                            editingDisabled
                              ? "行程已下定或已結案，無法編輯"
                              : "移除項目"
                          }
                        >
                          <IconButton
                            aria-label="移除項目"
                            icon={<CloseIcon />}
                            size="xs"
                            variant="ghost"
                            colorScheme="red"
                            onClick={() =>
                              handleRemove(
                                item.id,
                                type === "meals" ? index : undefined,
                              )
                            }
                            isDisabled={editingDisabled}
                            _hover={{
                              bg: "red.100",
                            }}
                          />
                        </Tooltip>
                      </HStack>
                    </Box>
                  ))}
          </VStack>
        )}
      </VStack>
    </Box>
  );
};

export default ItineraryItemsPanel;
