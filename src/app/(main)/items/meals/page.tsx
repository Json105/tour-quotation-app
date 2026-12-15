"use client";

import { useState, useRef, useEffect, Suspense } from "react";
import {
  Box,
  Button,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  useToast,
  Badge,
  Text,
  HStack,
  VStack,
  IconButton,
  Tooltip,
  Center,
  Card,
  CardBody,
  Divider,
  useColorModeValue,
  Container,
} from "@chakra-ui/react";
import {
  EditIcon,
  DeleteIcon,
  CloseIcon,
  AddIcon,
  SearchIcon,
} from "@chakra-ui/icons";
import { useMealStore } from "@/store/mealStore";
import MealForm from "@/components/meals/MealForm";
import { Meal, MealFormData } from "@/types/models/meal";
import { useMealList } from "@/hooks/useItemList";
import { PaginationControls } from "@/components/common/PaginationControls";
import { PageHeaderCard } from "@/components/common/PageHeaderCard";
import { SearchInputGroup } from "@/components/common/SearchInputGroup";
import { SuspenseTableWrapper } from "@/components/common/SuspenseTableWrapper";
import { ConfirmationDialog } from "@/components/common/ConfirmationDialog";
import { useUser } from "@/hooks/useUser";

export default function MealsPage(): JSX.Element {
  const { isAdmin } = useUser();
  // State for form/modal
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedMeal, setSelectedMeal] = useState<Meal | undefined>();
  const [mealToDelete, setMealToDelete] = useState<Meal | null>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const toast = useToast();

  const searchInputRef = useRef<HTMLInputElement>(null);

  const bgColor = useColorModeValue("gray.50", "gray.900");
  const cardBg = useColorModeValue("white", "gray.800");
  const borderColor = useColorModeValue("gray.200", "gray.600");

  // 使用共用 hook 管理餐食資料
  const {
    items: meals,
    meta,
    isValidating,
    error: swrError,
    searchInput,
    setSearchInput,
    search,
    handleSearch,
    clearSearch,
    page,
    setPage,
    limit,
    setLimit,
    inputPage,
    setInputPage,
    totalPage,
    totalCount,
    isPending,
    mutate,
  } = useMealList({
    defaultLimit: 10,
    enablePagination: true,
    suspense: true,
  });

  const {
    createMeal,
    updateMeal,
    deleteMeal: storeDeleteMeal,
  } = useMealStore();

  const handleCreateSubmit = async (formData: MealFormData): Promise<void> => {
    try {
      await createMeal(formData);
      toast({
        title: "新增成功",
        status: "success",
        duration: 3000,
        isClosable: true,
      });
      setIsFormOpen(false);
      mutate();
    } catch (error) {
      toast({
        title: "新增失敗",
        description: error instanceof Error ? error.message : "發生未知錯誤",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    }
  };

  const handleUpdateSubmit = async (formData: MealFormData): Promise<void> => {
    if (!selectedMeal) return;
    try {
      await updateMeal(selectedMeal.documentId, formData);
      toast({
        title: "更新成功",
        status: "success",
        duration: 3000,
        isClosable: true,
      });
      setIsFormOpen(false);
      setSelectedMeal(undefined);
      mutate();
    } catch (error) {
      toast({
        title: "更新失敗",
        description: error instanceof Error ? error.message : "發生未知錯誤",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    }
  };

  function MealTable(): JSX.Element {
    // Color mode values for table styling
    const theadBg = useColorModeValue("gray.50", "gray.700");
    const thColor = useColorModeValue("gray.600", "gray.300");
    const evenRowBg = useColorModeValue("gray.25", "gray.750");
    const hoverBg = useColorModeValue("blue.50", "gray.700");
    const textColor = useColorModeValue("gray.800", "white");
    const textSecondaryColor = useColorModeValue("gray.600", "gray.400");

    if (swrError) {
      return (
        <Center py={12} flexDirection="column">
          <Text fontSize="lg" color="red.500" mb={2}>
            無法載入餐食資料
          </Text>
          <Text fontSize="sm" color="gray.400">
            {swrError.message || "請稍後再試"}
          </Text>
        </Center>
      );
    }
    if (meals.length === 0) {
      return (
        <Center py={12} flexDirection="column">
          <Text fontSize="lg" color="gray.500" mb={2}>
            {search ? "沒有找到符合條件的餐食" : "尚無餐食資料"}
          </Text>
          <Text fontSize="sm" color="gray.400">
            {search ? "請嘗試調整搜尋條件" : "點擊「新增餐食」開始建立資料"}
          </Text>
        </Center>
      );
    }

    return (
      <Box overflowX="auto">
        <Table variant="simple" size="md">
          <Thead bg={theadBg}>
            <Tr>
              <Th color={thColor} fontSize="sm" fontWeight="600">
                名稱
              </Th>
              <Th color={thColor} fontSize="sm" fontWeight="600" isNumeric>
                成本
              </Th>
              <Th color={thColor} fontSize="sm" fontWeight="600">
                地區
              </Th>
              {isAdmin && (
                <Th
                  color={thColor}
                  fontSize="sm"
                  fontWeight="600"
                  width="120px"
                >
                  操作
                </Th>
              )}
            </Tr>
          </Thead>
          <Tbody>
            {meals.map((meal: Meal, index: number) => (
              <Tr
                key={meal.id}
                bg={index % 2 === 0 ? "transparent" : evenRowBg}
                _hover={{ bg: hoverBg }}
                transition="background-color 0.2s"
              >
                <Td borderColor={borderColor}>
                  <VStack align="start" spacing={1}>
                    <Text fontWeight="600" color={textColor}>
                      {meal.name}
                    </Text>
                    {meal.description && (
                      <Text
                        fontSize="sm"
                        color={textSecondaryColor}
                        noOfLines={2}
                      >
                        {meal.description}
                      </Text>
                    )}
                  </VStack>
                </Td>
                <Td borderColor={borderColor} isNumeric>
                  <Text fontWeight="500" color={textColor}>
                    {meal.cost.toLocaleString()}
                  </Text>
                </Td>
                <Td borderColor={borderColor}>
                  <Badge
                    colorScheme="blue"
                    variant="subtle"
                    fontSize="xs"
                    px={2}
                    py={1}
                    borderRadius="md"
                  >
                    {meal.regionCode}
                  </Badge>
                </Td>
                <Td borderColor={borderColor}>
                  <HStack spacing={2}>
                    {isAdmin && (
                      <>
                        <Tooltip label="編輯餐食" placement="top">
                          <IconButton
                            aria-label="編輯"
                            icon={<EditIcon />}
                            size="sm"
                            colorScheme="blue"
                            variant="ghost"
                            onClick={(): void => {
                              setSelectedMeal(meal);
                              setIsFormOpen(true);
                            }}
                            _hover={{ bg: "blue.100" }}
                          />
                        </Tooltip>
                        <Tooltip label="刪除餐食" placement="top">
                          <IconButton
                            aria-label="刪除"
                            icon={<DeleteIcon />}
                            size="sm"
                            colorScheme="red"
                            variant="ghost"
                            onClick={(): void => setMealToDelete(meal)}
                            _hover={{ bg: "red.100" }}
                          />
                        </Tooltip>
                      </>
                    )}
                  </HStack>
                </Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
      </Box>
    );
  }

  return (
    <Box minH="100vh" bg={bgColor}>
      <Container maxW="7xl" py={6}>
        {/* Page Header - Replaced with PageHeaderCard */}
        <PageHeaderCard
          title="餐食管理"
          description="管理餐食資訊與相關設定"
          actionButton={
            isAdmin ? (
              <Button
                colorScheme="blue"
                leftIcon={<AddIcon />}
                onClick={(): void => {
                  setSelectedMeal(undefined); // Clear selection for create mode
                  setIsFormOpen(true);
                }}
                size="md"
                borderRadius="md"
                _hover={{ transform: "translateY(-1px)", shadow: "md" }}
                transition="all 0.2s"
              >
                新增餐食
              </Button>
            ) : undefined
          }
        />

        {/* Search and Filters */}
        <Card bg={cardBg} shadow="sm" borderRadius="lg" mb={6}>
          <CardBody>
            <VStack spacing={4} align="stretch">
              <Box>
                <Text
                  fontSize="sm"
                  fontWeight="600"
                  color={useColorModeValue("gray.700", "gray.300")}
                  mb={3}
                >
                  搜尋篩選
                </Text>
                <SearchInputGroup
                  searchInput={searchInput}
                  onSearchInputChange={setSearchInput}
                  onSearchSubmit={handleSearch}
                  onClearSearch={() => {
                    clearSearch();
                    setTimeout(() => searchInputRef.current?.focus(), 0);
                  }}
                  placeholder="搜尋名稱、描述、地區..."
                  searchInputRef={searchInputRef}
                  isSearching={isValidating}
                />
              </Box>

              <Divider />

              <PaginationControls
                page={page}
                totalPage={totalPage}
                limit={limit}
                totalCount={totalCount}
                onPageChange={setPage}
                onLimitChange={(newLimit: number): void => {
                  setLimit(newLimit);
                  setPage(1);
                }}
                inputPage={inputPage}
                onInputPageChange={setInputPage}
                onInputPageBlur={(): void => {
                  const num = parseInt(inputPage);
                  if (!isNaN(num) && num >= 1 && num <= totalPage) {
                    setPage(num);
                  } else {
                    setInputPage(String(page));
                  }
                }}
                onInputPageKeyDown={(
                  e: React.KeyboardEvent<HTMLInputElement>,
                ): void => {
                  if (e.key === "Enter") {
                    const num = parseInt(inputPage);
                    if (!isNaN(num) && num >= 1 && num <= totalPage) {
                      setPage(num);
                    } else {
                      setInputPage(String(page));
                    }
                  }
                }}
                isValidating={isValidating}
              />
            </VStack>
          </CardBody>
        </Card>

        {/* Data Table */}
        <Card bg={cardBg} shadow="sm" borderRadius="lg">
          <CardBody p={0}>
            <SuspenseTableWrapper>
              <MealTable />
            </SuspenseTableWrapper>
          </CardBody>
        </Card>

        {/* Form and Dialog Components */}
        {isFormOpen && (
          <MealForm
            isOpen={isFormOpen}
            onClose={(): void => {
              setIsFormOpen(false);
              setSelectedMeal(undefined);
            }}
            meal={selectedMeal}
            onSubmit={selectedMeal ? handleUpdateSubmit : handleCreateSubmit}
          />
        )}

        <ConfirmationDialog
          isOpen={!!mealToDelete}
          onClose={() => setMealToDelete(null)}
          onConfirm={async (): Promise<void> => {
            if (!mealToDelete) return;
            try {
              await storeDeleteMeal(mealToDelete.documentId);
              toast({
                title: "刪除成功",
                status: "success",
                duration: 3000,
                isClosable: true,
              });
              setMealToDelete(null);
              mutate();
            } catch (error) {
              toast({
                title: "刪除失敗",
                description:
                  error instanceof Error ? error.message : "發生未知錯誤",
                status: "error",
                duration: 3000,
                isClosable: true,
              });
              setMealToDelete(null);
            }
          }}
          title="刪除餐食"
          body={
            <>
              確定要刪除「
              <Text as="span" fontWeight="600">
                {mealToDelete?.name}
              </Text>
              」嗎？
              <br />
              <Text
                fontSize="sm"
                color={useColorModeValue("gray.500", "gray.400")}
                mt={2}
              >
                此操作無法復原。
              </Text>
            </>
          }
          leastDestructiveRef={cancelRef}
          isConfirming={isValidating}
          confirmButtonText="刪除"
          confirmButtonColorScheme="red"
          showAdminConfirmOnly={true}
          isAdmin={isAdmin}
        />
      </Container>
    </Box>
  );
}
