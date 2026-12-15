"use client";

import { useState, useRef, useEffect } from "react";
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
import { EditIcon, DeleteIcon, AddIcon } from "@chakra-ui/icons";
import { useAttractionStore } from "@/store/attractionStore";
import { AttractionForm } from "@/components/attractions/AttractionForm";
import { Attraction, AttractionFormData } from "@/types/models/attraction";
import { useAttractionList } from "@/hooks/useItemList";
import { PaginationControls } from "@/components/common/PaginationControls";
import { PageHeaderCard } from "@/components/common/PageHeaderCard";
import { SearchInputGroup } from "@/components/common/SearchInputGroup";
import { SuspenseTableWrapper } from "@/components/common/SuspenseTableWrapper";
import { ConfirmationDialog } from "@/components/common/ConfirmationDialog";
import { useUser } from "@/hooks/useUser";

export default function AttractionsPage(): JSX.Element {
  // State for form/modal
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedAttraction, setSelectedAttraction] = useState<
    Attraction | undefined
  >();
  const [attractionToDelete, setAttractionToDelete] =
    useState<Attraction | null>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const toast = useToast();

  // Ref for search input to focus after clear
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Color mode values for consistent theming
  const bgColor = useColorModeValue("gray.50", "gray.900");
  const cardBg = useColorModeValue("white", "gray.800");
  const borderColor = useColorModeValue("gray.200", "gray.600");
  // Get user info and admin status
  const { isAdmin } = useUser();
  // 使用共用 hook 管理景點資料
  const {
    items: attractions,
    isValidating,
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
    mutate,
  } = useAttractionList({
    defaultLimit: 10,
    enablePagination: true,
    suspense: true,
  });

  const {
    createAttraction: storeCreateAttraction,
    updateAttraction: storeUpdateAttraction,
    deleteAttraction: storeDeleteAttraction,
  } = useAttractionStore();

  // Enhanced table component with better styling
  function AttractionTable(): JSX.Element {
    // Color mode values for table styling
    const theadBg = useColorModeValue("gray.50", "gray.700");
    const thColor = useColorModeValue("gray.600", "gray.300");
    const evenRowBg = useColorModeValue("gray.25", "gray.750");
    const hoverBg = useColorModeValue("blue.50", "gray.700");
    const textColor = useColorModeValue("gray.800", "white");
    const textSecondaryColor = useColorModeValue("gray.600", "gray.400");

    // Empty state when no attractions found
    if (attractions.length === 0) {
      return (
        <Center py={12} flexDirection="column">
          <Text fontSize="lg" color="gray.500" mb={2}>
            {search ? "沒有找到符合條件的景點" : "尚無景點資料"}
          </Text>
          <Text fontSize="sm" color="gray.400">
            {search ? "請嘗試調整搜尋條件" : "點擊「新增景點」開始建立資料"}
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
              <Th
                color={thColor}
                fontSize="sm"
                fontWeight="600"
                width="180px"
                isNumeric
              >
                成本
              </Th>
              <Th color={thColor} fontSize="sm" fontWeight="600" width="150px">
                地區代碼
              </Th>
              <Th color={thColor} fontSize="sm" fontWeight="600" width="120px">
                操作
              </Th>
            </Tr>
          </Thead>
          <Tbody>
            {attractions.map((attraction, index) => (
              <Tr
                key={attraction.id}
                bg={index % 2 === 0 ? "transparent" : evenRowBg}
                _hover={{ bg: hoverBg }}
                transition="background-color 0.2s"
              >
                <Td borderColor={borderColor}>
                  <VStack align="start" spacing={1}>
                    <Text fontWeight="600" color={textColor}>
                      {attraction.name}
                    </Text>
                    <Text
                      fontSize="sm"
                      color={textSecondaryColor}
                      noOfLines={2}
                    >
                      {attraction.description}
                    </Text>
                  </VStack>
                </Td>
                <Td borderColor={borderColor} isNumeric>
                  <Text fontWeight="500" color={textColor}>
                    JPY {attraction.cost.toLocaleString()}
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
                    {attraction.regionCode}
                  </Badge>
                </Td>
                <Td borderColor={borderColor}>
                  <HStack spacing={2}>
                    {isAdmin && (
                      <>
                        <Tooltip label="編輯景點" placement="top">
                          <IconButton
                            aria-label="編輯"
                            icon={<EditIcon />}
                            size="sm"
                            colorScheme="blue"
                            variant="ghost"
                            onClick={(): void => {
                              setSelectedAttraction(attraction);
                              setIsFormOpen(true);
                            }}
                            _hover={{ bg: "blue.100" }}
                          />
                        </Tooltip>
                        <Tooltip label="刪除景點" placement="top">
                          <IconButton
                            aria-label="刪除"
                            icon={<DeleteIcon />}
                            size="sm"
                            colorScheme="red"
                            variant="ghost"
                            onClick={(): void =>
                              setAttractionToDelete(attraction)
                            }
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
          title="景點管理"
          description="管理旅遊景點資訊與相關設定"
          actionButton={
            isAdmin ? (
              <Button
                colorScheme="blue"
                leftIcon={<AddIcon />}
                onClick={(): void => {
                  setSelectedAttraction(undefined); // Clear selection for create
                  setIsFormOpen(true);
                }}
                size="md"
                borderRadius="md"
                _hover={{ transform: "translateY(-1px)", shadow: "md" }}
                transition="all 0.2s"
              >
                新增景點
              </Button>
            ) : undefined
          }
        />

        {/* Search and Filters */}
        <Card bg={cardBg} shadow="sm" borderRadius="lg" mb={6}>
          <CardBody>
            <VStack spacing={4} align="stretch">
              {/* Search Section */}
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
                  placeholder="搜尋名稱、描述或地區代碼..."
                  searchInputRef={searchInputRef}
                  isSearching={isValidating}
                />
              </Box>

              <Divider />

              {/* Pagination and Results Info - Replaced with PaginationControls */}
              <PaginationControls
                page={page}
                totalPage={totalPage}
                limit={limit}
                totalCount={totalCount}
                onPageChange={setPage} // Directly pass setPage
                onLimitChange={(newLimit: number): void => {
                  setLimit(newLimit);
                  setPage(1); // Reset to page 1 when limit changes
                }}
                inputPage={inputPage}
                onInputPageChange={setInputPage}
                onInputPageBlur={(): void => {
                  const num = parseInt(inputPage);
                  if (!isNaN(num) && num >= 1 && num <= totalPage) {
                    setPage(num);
                  } else {
                    setInputPage(String(page)); // Reset if invalid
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
                      setInputPage(String(page)); // Reset if invalid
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
              <AttractionTable />
            </SuspenseTableWrapper>
          </CardBody>
        </Card>

        {/* Form and Dialog Components */}
        <AttractionForm
          isOpen={isFormOpen}
          onClose={(): void => {
            setIsFormOpen(false);
            setSelectedAttraction(undefined);
          }}
          attraction={selectedAttraction}
          onSubmit={
            selectedAttraction
              ? async (formData: AttractionFormData): Promise<void> => {
                  try {
                    await storeUpdateAttraction(
                      selectedAttraction.documentId,
                      formData,
                    );
                    setIsFormOpen(false);
                    setSelectedAttraction(undefined);
                    mutate();
                    toast({
                      title: "更新成功",
                      status: "success",
                      duration: 3000,
                      isClosable: true,
                    });
                  } catch (error) {
                    toast({
                      title: "更新失敗",
                      description:
                        error instanceof Error ? error.message : "發生未知錯誤",
                      status: "error",
                      duration: 3000,
                      isClosable: true,
                    });
                  }
                }
              : async (formData: AttractionFormData): Promise<void> => {
                  try {
                    await storeCreateAttraction(formData);
                    setIsFormOpen(false);
                    mutate();
                    toast({
                      title: "新增成功",
                      status: "success",
                      duration: 3000,
                      isClosable: true,
                    });
                  } catch (error) {
                    toast({
                      title: "新增失敗",
                      description:
                        error instanceof Error ? error.message : "發生未知錯誤",
                      status: "error",
                      duration: 3000,
                      isClosable: true,
                    });
                  }
                }
          }
        />

        <ConfirmationDialog
          isOpen={!!attractionToDelete}
          onClose={() => setAttractionToDelete(null)}
          onConfirm={async (): Promise<void> => {
            if (!attractionToDelete) return;
            try {
              await storeDeleteAttraction(attractionToDelete.documentId);
              toast({
                title: "刪除成功",
                status: "success",
                duration: 3000,
                isClosable: true,
              });
              setAttractionToDelete(null);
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
              setAttractionToDelete(null);
            }
          }}
          title="刪除景點"
          body={
            <>
              確定要刪除「
              <Text as="span" fontWeight="600">
                {attractionToDelete?.name}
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
