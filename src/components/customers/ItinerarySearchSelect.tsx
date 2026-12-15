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
  Tag,
  TagLabel,
  TagCloseButton,
  Wrap,
  WrapItem,
  Tooltip,
  IconButton,
  useDisclosure,
  useColorModeValue,
  Card,
  CardBody,
  Badge,
  Center,
  Grid,
  GridItem,
  FormControl,
  FormLabel,
  FormErrorMessage,
} from "@chakra-ui/react";
import { AddIcon, CloseIcon } from "@chakra-ui/icons";
import { useState, useEffect, useMemo } from "react";
import useSWR from "swr";
import Cookies from "js-cookie";
import { fetchItineraries } from "@/services/strapi/itinerary";
import { Itinerary, ItineraryQueryParams } from "@/types/models/itinerary";
import { SearchInputGroup } from "@/components/common/SearchInputGroup";
import { PaginationControls } from "@/components/common/PaginationControls";

interface CustomerItinerary {
  id: string;
  documentId: string;
  name: string;
  departureDate?: string;
}

interface ItinerarySearchSelectProps {
  selectedItineraries: CustomerItinerary[];
  onItinerariesChange: (itineraries: CustomerItinerary[]) => void;
  originalItineraries?: CustomerItinerary[]; // 客戶原本就已經關聯的行程
  isInvalid?: boolean;
  errorMessage?: string;
}

export const ItinerarySearchSelect = ({
  selectedItineraries,
  onItinerariesChange,
  originalItineraries = [],
  isInvalid,
  errorMessage,
}: ItinerarySearchSelectProps) => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10); // 前端分頁每頁顯示數量
  const [inputPage, setInputPage] = useState("1");

  // 暫時選擇狀態 - 只有按下完成選擇才會套用
  const [tempSelectedItineraries, setTempSelectedItineraries] = useState<
    CustomerItinerary[]
  >([]);

  // 色彩配置
  const cardBg = useColorModeValue("white", "gray.800");
  const borderColor = useColorModeValue("gray.200", "gray.600");
  const selectedCardBg = useColorModeValue("blue.50", "blue.900");
  const selectedBorderColor = useColorModeValue("blue.300", "blue.500");
  const candidateHoverBg = useColorModeValue("gray.50", "gray.600");
  const textColor = useColorModeValue("gray.800", "white");
  const mutedTextColor = useColorModeValue("gray.600", "gray.400");

  // 取得認證 token
  const token = Cookies.get("auth_token") || "";

  // SWR 查詢參數 - 載入所有符合搜尋條件的資料（前端分頁）
  const queryParams: ItineraryQueryParams = useMemo(
    () => ({
      search,
      page: 1, // 總是從第一頁開始
      limit: 1000, // 載入大量資料以支援前端分頁和過濾
      sortBy: "departureDate",
      sortOrder: "desc",
    }),
    [search], // 只依賴 search，不依賴 page 和 limit
  );

  // 使用 SWR 進行行程搜尋
  const { data, error, isValidating } = useSWR(
    ["itineraries", queryParams],
    ([, params]) => fetchItineraries(token, params),
    { suspense: false },
  );

  const allItineraries = data?.data || [];
  const meta = data?.meta || {};

  // 顯示所有可用的行程，不過濾已選擇的
  const availableItineraries = useMemo(() => {
    // 只移除重複的行程，保留已選擇的行程以顯示勾選狀態
    const uniqueItineraries = allItineraries.filter(
      (itinerary, index, self) => {
        if (!itinerary || !itinerary.id) return false; // 安全檢查
        // 只移除重複的行程（基於 ID）
        return self.findIndex((item) => item?.id === itinerary.id) === index;
      },
    );

    console.log("✅ Available Itineraries:", {
      originalCount: allItineraries.length,
      uniqueCount: uniqueItineraries.length,
    });

    return uniqueItineraries;
  }, [allItineraries]);

  // 前端分頁處理（因為需要先過濾已選擇的行程）
  const paginatedItineraries = useMemo(() => {
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    return availableItineraries.slice(startIndex, endIndex);
  }, [availableItineraries, page, limit]);

  // 計算總頁數
  const totalPages = Math.ceil(availableItineraries.length / limit);

  // 當前頁面沒有資料時自動跳到前一頁
  useEffect(() => {
    if (page > totalPages && totalPages > 0) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  // Debug: 顯示分頁資訊和過濾狀況
  console.log("🔍 ItinerarySearchSelect Debug:", {
    isOpen,
    page,
    limit,
    allItems: allItineraries.length,
    availableItems: availableItineraries.length,
    paginatedItems: paginatedItineraries.length,
    selectedItems: selectedItineraries.length,
    originalItems: originalItineraries.length,
    selectedIds: selectedItineraries.map((item) => item.id),
    originalIds: originalItineraries.map((item) => item.id),
    totalExcludedIds: [
      ...new Set([
        ...selectedItineraries.map((item) => item.id),
        ...originalItineraries.map((item) => item.id),
      ]),
    ],
    totalPages,
    queryParams,
  });

  // 檢查選擇的行程詳情和重複狀況
  if (selectedItineraries.length > 0) {
    const selectedIds = selectedItineraries.map((item) => item.id);
    const uniqueSelectedIds = [...new Set(selectedIds)];
    const hasDuplicates = selectedIds.length !== uniqueSelectedIds.length;

    console.log("📋 Selected Itineraries Details:", {
      items: selectedItineraries.map((item) => ({
        id: item.id,
        name: item.name,
        source: "customer.itineraries",
      })),
      totalCount: selectedIds.length,
      uniqueCount: uniqueSelectedIds.length,
      hasDuplicates: hasDuplicates,
      duplicateIds: hasDuplicates
        ? selectedIds.filter((id, index) => selectedIds.indexOf(id) !== index)
        : [],
    });
  }

  // 特別檢查前幾個行程的過濾狀況
  if (allItineraries.length > 0 && isOpen) {
    const selectedIds = selectedItineraries.map((item) => item.id);
    const originalIds = originalItineraries.map((item) => item.id);
    const allExcludedIds = [...new Set([...selectedIds, ...originalIds])];

    console.log(
      "🎯 Filter check - first 5 itineraries:",
      allItineraries.slice(0, 5).map((itinerary) => ({
        id: itinerary.id,
        name: itinerary.name,
        isInSelectedList: selectedIds.includes(itinerary.id),
        isInOriginalList: originalIds.includes(itinerary.id),
        isExcluded: allExcludedIds.includes(itinerary.id),
        willShowInCandidates: !allExcludedIds.includes(itinerary.id),
      })),
    );
  }

  // 同步 inputPage 當 page 改變時
  useEffect(() => {
    setInputPage(String(page));
  }, [page]);

  // 搜尋處理
  const handleSearch = () => {
    setSearch(searchInput);
    setPage(1);
  };

  const handleClearSearch = () => {
    setSearchInput("");
    setSearch("");
    setPage(1);
  };

  // 處理開啟對話框 - 初始化暫時選擇狀態
  const handleOpen = () => {
    setTempSelectedItineraries([...selectedItineraries]);
    onOpen();
  };

  // 處理關閉對話框 - 不套用變更
  const handleClose = () => {
    setSearchInput("");
    setSearch("");
    setPage(1);
    setTempSelectedItineraries([]);
    onClose();
  };

  // 處理完成選擇 - 套用暫時選擇的變更
  const handleConfirm = () => {
    onItinerariesChange(tempSelectedItineraries);
    handleClose();
  };

  // 當對話框開啟時重置分頁
  useEffect(() => {
    if (isOpen) {
      setPage(1);
    }
  }, [isOpen]);

  // 檢查行程是否在暫時選擇列表中
  const isItinerarySelected = (itineraryId: string): boolean => {
    return tempSelectedItineraries.some(
      (item) => String(item.id) === String(itineraryId),
    );
  };

  // 切換行程選擇狀態（暫時狀態）
  const handleToggleItinerary = (itinerary: Itinerary) => {
    const customerItinerary: CustomerItinerary = {
      id: itinerary.id,
      documentId: itinerary.documentId,
      name: itinerary.name,
      departureDate: itinerary.departureDate,
    };

    const isCurrentlySelected = isItinerarySelected(itinerary.id);

    if (isCurrentlySelected) {
      // 取消選擇
      setTempSelectedItineraries((prev) =>
        prev.filter((item) => String(item.id) !== String(itinerary.id)),
      );
    } else {
      // 新增選擇
      setTempSelectedItineraries((prev) => [...prev, customerItinerary]);
    }
  };

  // 移除已選擇的行程（從實際選擇中移除）
  const handleRemoveItinerary = (itineraryId: string) => {
    onItinerariesChange(
      selectedItineraries.filter((itinerary) => itinerary.id !== itineraryId),
    );
  };

  // 行程候選卡片組件
  const ItineraryCard = ({ itinerary }: { itinerary: Itinerary }) => {
    const isSelected = isItinerarySelected(itinerary.id);

    return (
      <Card
        cursor="pointer"
        bg={isSelected ? selectedCardBg : cardBg}
        borderColor={isSelected ? selectedBorderColor : borderColor}
        borderWidth="2px"
        _hover={{
          bg: isSelected ? selectedCardBg : candidateHoverBg,
          transform: "translateY(-2px)",
          shadow: "md",
        }}
        transition="all 0.2s"
        onClick={() => handleToggleItinerary(itinerary)}
        position="relative"
      >
        {/* 勾選狀態指示器 */}
        {isSelected && (
          <Box
            position="absolute"
            top={2}
            right={2}
            bg="blue.500"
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
            <HStack spacing={2} w="100%">
              <Text fontSize="xl">✈️</Text>
              <Badge
                colorScheme={isSelected ? "blue" : "gray"}
                variant={isSelected ? "solid" : "subtle"}
              >
                {isSelected ? "已選擇" : "行程"}
              </Badge>
            </HStack>

            <Text
              fontWeight="bold"
              color={textColor}
              fontSize="sm"
              noOfLines={2}
              lineHeight="shorter"
            >
              {itinerary.name}
            </Text>

            {itinerary.departureDate && (
              <Text fontSize="xs" color={mutedTextColor}>
                出發日期：
                {new Date(itinerary.departureDate).toLocaleDateString("zh-TW")}
              </Text>
            )}

            <HStack spacing={2}>
              <Badge colorScheme="green" variant="outline" fontSize="xs">
                {itinerary.duration} 天
              </Badge>
              <Badge colorScheme="orange" variant="outline" fontSize="xs">
                {itinerary.numberOfTravelers} 人
              </Badge>
            </HStack>
          </VStack>
        </CardBody>
      </Card>
    );
  };

  return (
    <FormControl isInvalid={isInvalid}>
      <FormLabel>現有行程</FormLabel>

      <VStack align="stretch" spacing={3}>
        {/* 已選擇的行程 Tags */}
        <Box>
          {selectedItineraries.length > 0 ? (
            <Wrap spacing={2}>
              {selectedItineraries
                .filter(
                  (itinerary, index, self) =>
                    self.findIndex((item) => item.id === itinerary.id) ===
                    index,
                )
                .map((itinerary) => (
                  <WrapItem key={itinerary.id}>
                    <Tag
                      size="md"
                      borderRadius="full"
                      variant="subtle"
                      colorScheme="blue"
                    >
                      <TagLabel>
                        {itinerary.name}
                        {itinerary.departureDate && (
                          <Text as="span" fontSize="xs" ml={2} opacity={0.8}>
                            (
                            {new Date(
                              itinerary.departureDate,
                            ).toLocaleDateString("zh-TW", {
                              month: "short",
                              day: "numeric",
                            })}
                            )
                          </Text>
                        )}
                      </TagLabel>
                      <TagCloseButton
                        aria-label="移除行程"
                        onClick={() => handleRemoveItinerary(itinerary.id)}
                      />
                    </Tag>
                  </WrapItem>
                ))}
            </Wrap>
          ) : (
            <Text fontSize="sm" color={mutedTextColor}>
              尚未選擇任何行程
            </Text>
          )}
        </Box>

        {/* 新增行程按鈕 */}
        <Box>
          <Tooltip label="搜尋並新增行程">
            <Button
              leftIcon={<AddIcon />}
              colorScheme="blue"
              variant="outline"
              size="sm"
              onClick={handleOpen}
            >
              新增行程
            </Button>
          </Tooltip>
        </Box>
      </VStack>

      <FormErrorMessage>{errorMessage}</FormErrorMessage>

      {/* 行程搜尋對話框 */}
      <Modal isOpen={isOpen} onClose={handleClose} size="xl">
        <ModalOverlay />
        <ModalContent maxW="90vw" maxH="90vh" m={4}>
          <ModalHeader>選擇現有行程</ModalHeader>
          <ModalCloseButton />
          <ModalBody p={6} overflow="hidden">
            <VStack spacing={6} align="stretch" overflow="hidden">
              {/* 搜尋區塊 */}
              <Box>
                <SearchInputGroup
                  searchInput={searchInput}
                  onSearchInputChange={setSearchInput}
                  onSearchSubmit={handleSearch}
                  onClearSearch={handleClearSearch}
                  placeholder="搜尋行程名稱或聯絡人..."
                  isSearching={isValidating}
                />
              </Box>

              {/* 分頁控制 */}
              <PaginationControls
                page={page}
                totalPage={totalPages}
                limit={limit}
                totalCount={availableItineraries.length}
                onPageChange={setPage}
                onLimitChange={(newLimit) => {
                  setLimit(newLimit);
                  setPage(1);
                }}
                inputPage={inputPage}
                onInputPageChange={setInputPage}
                onInputPageBlur={() => {
                  const num = parseInt(inputPage);
                  if (!isNaN(num) && num >= 1 && num <= totalPages) {
                    setPage(num);
                  } else {
                    setInputPage(String(page));
                  }
                }}
                onInputPageKeyDown={(e) => {
                  if (e.key === "Enter") {
                    const num = parseInt(inputPage);
                    if (!isNaN(num) && num >= 1 && num <= totalPages) {
                      setPage(num);
                    } else {
                      setInputPage(String(page));
                    }
                  }
                }}
                isValidating={isValidating}
              />

              {/* 行程列表 */}
              <Box flex="1" overflow="hidden">
                <HStack justify="space-between" align="center" mb={4}>
                  <Text fontSize="lg" fontWeight="bold" color={textColor}>
                    ✈️ 可選擇的行程
                  </Text>
                </HStack>

                {error ? (
                  <Center py={8}>
                    <Text color="red.500">載入行程時發生錯誤</Text>
                  </Center>
                ) : paginatedItineraries.length === 0 ? (
                  <Center py={8}>
                    <VStack spacing={2}>
                      <Text fontSize="lg" color="gray.500">
                        {search ? "沒有找到符合條件的行程" : "尚無行程資料"}
                      </Text>
                      <Text fontSize="sm" color="gray.400">
                        {search ? "請嘗試調整搜尋條件" : "請先建立行程"}
                      </Text>
                    </VStack>
                  </Center>
                ) : (
                  <Grid
                    templateColumns="repeat(auto-fill, minmax(300px, 1fr))"
                    gap={4}
                    overflow="auto"
                    maxH="400px"
                  >
                    {paginatedItineraries.map((itinerary) => (
                      <GridItem key={itinerary.id}>
                        <ItineraryCard itinerary={itinerary} />
                      </GridItem>
                    ))}
                  </Grid>
                )}
              </Box>
            </VStack>
          </ModalBody>

          <ModalFooter>
            <HStack spacing={4}>
              <Text fontSize="sm" color={mutedTextColor}>
                已選擇 {tempSelectedItineraries.length} 個行程
              </Text>
              <Button variant="ghost" onClick={handleClose}>
                取消
              </Button>
              <Button colorScheme="blue" onClick={handleConfirm}>
                完成選擇
              </Button>
            </HStack>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </FormControl>
  );
};
