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
  Link,
  Spacer,
} from "@chakra-ui/react";
import {
  EditIcon,
  DeleteIcon,
  AddIcon,
  SearchIcon,
  LinkIcon,
} from "@chakra-ui/icons";
import { useHotelStore } from "@/store/hotelStore";
import { HotelForm } from "@/components/hotels/HotelForm";
import { Hotel, HotelFormData } from "@/types/models/hotel";
import { useHotelList } from "@/hooks/useItemList";
import { PageHeaderCard } from "@/components/common/PageHeaderCard";
import { SearchInputGroup } from "@/components/common/SearchInputGroup";
import { PaginationControls } from "@/components/common/PaginationControls";
import { SuspenseTableWrapper } from "@/components/common/SuspenseTableWrapper";
import { ConfirmationDialog } from "@/components/common/ConfirmationDialog";
import { useUser } from "@/hooks/useUser";

export default function HotelsPage() {
  const { isAdmin } = useUser();
  // State for form/modal visibility and selected hotel for editing
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedHotel, setSelectedHotel] = useState<Hotel | undefined>();

  // State for deletion confirmation dialog
  const [hotelToDelete, setHotelToDelete] = useState<Hotel | null>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const toast = useToast();

  const searchInputRef = useRef<HTMLInputElement>(null);

  // Color mode values for styling
  const bgColor = useColorModeValue("gray.50", "gray.900");
  const cardBg = useColorModeValue("white", "gray.800");
  const borderColor = useColorModeValue("gray.200", "gray.600");
  const tableHeaderBg = useColorModeValue("gray.50", "gray.700");
  const tableRowBg = useColorModeValue("gray.25", "gray.750");
  const tableRowHoverBg = useColorModeValue("blue.50", "gray.700");
  const textColor = useColorModeValue("gray.800", "white");
  const mutedTextColor = useColorModeValue("gray.600", "gray.400");
  const headerColor = useColorModeValue("gray.600", "gray.300");

  // 使用共用 hook 管理飯店資料
  const {
    items: hotels,
    meta,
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
    isPending,
    mutate,
  } = useHotelList({
    defaultLimit: 10,
    enablePagination: true,
    suspense: true,
  });

  // Get CRUD operations from hotelStore
  const {
    createHotel: storeCreateHotel,
    updateHotel: storeUpdateHotel,
    deleteHotel: storeDeleteHotel,
  } = useHotelStore();

  // HotelTable component - displays the list of hotels
  function HotelTable() {
    if (hotels.length === 0) {
      return (
        <Center py={12} flexDirection="column">
          <Text fontSize="lg" color="gray.500" mb={2}>
            {search ? "沒有找到符合條件的飯店" : "尚無飯店資料"}
          </Text>
          <Text fontSize="sm" color="gray.400">
            {search ? "請嘗試調整搜尋條件" : "點擊「新增飯店」開始建立資料"}
          </Text>
        </Center>
      );
    }

    return (
      <Box overflowX="auto">
        <Table variant="simple" size="md">
          <Thead bg={tableHeaderBg}>
            <Tr>
              <Th color={headerColor} fontSize="sm" fontWeight="600">
                名稱
              </Th>
              <Th color={headerColor} fontSize="sm" fontWeight="600">
                網站
              </Th>
              <Th
                color={headerColor}
                fontSize="sm"
                fontWeight="600"
                width="150px"
              >
                地區代碼
              </Th>
              {isAdmin && (
                <Th
                  color={headerColor}
                  fontSize="sm"
                  fontWeight="600"
                  width="120px"
                  textAlign="center"
                >
                  操作
                </Th>
              )}
            </Tr>
          </Thead>
          <Tbody>
            {hotels.map((hotel: Hotel, index: number) => (
              <Tr
                key={hotel.id}
                bg={index % 2 === 0 ? "transparent" : tableRowBg}
                _hover={{ bg: tableRowHoverBg }}
                transition="background-color 0.2s"
              >
                <Td borderColor={borderColor}>
                  <VStack align="start" spacing={1}>
                    <Text fontWeight="600" color={textColor}>
                      {hotel.name}
                    </Text>
                    <Text fontSize="sm" color={mutedTextColor} noOfLines={2}>
                      {hotel.description || "暫無描述"}
                    </Text>
                  </VStack>
                </Td>
                <Td borderColor={borderColor}>
                  {hotel.websiteUrl ? (
                    <Link
                      href={hotel.websiteUrl}
                      isExternal
                      colorScheme="blue"
                      display="inline-flex"
                      alignItems="center"
                    >
                      <LinkIcon mr={1.5} />
                      <Text as="span" display={{ base: "none", md: "inline" }}>
                        前往網站
                      </Text>
                      <Text as="span" display={{ base: "inline", md: "none" }}>
                        網站
                      </Text>
                    </Link>
                  ) : (
                    <Text fontSize="sm" color={mutedTextColor}>
                      未提供
                    </Text>
                  )}
                </Td>
                <Td borderColor={borderColor}>
                  <Badge
                    colorScheme="teal"
                    variant="subtle"
                    fontSize="xs"
                    px={2}
                    py={1}
                    borderRadius="md"
                  >
                    {hotel.regionCode}
                  </Badge>
                </Td>
                <Td borderColor={borderColor} textAlign="center">
                  <HStack spacing={2} justify="center">
                    {isAdmin && (
                      <>
                        <Tooltip label="編輯飯店" placement="top">
                          <IconButton
                            aria-label="編輯飯店"
                            icon={<EditIcon />}
                            size="sm"
                            colorScheme="blue"
                            variant="ghost"
                            onClick={() => {
                              setSelectedHotel(hotel);
                              setIsFormOpen(true);
                            }}
                            _hover={{ bg: "blue.100" }}
                          />
                        </Tooltip>
                        <Tooltip label="刪除飯店" placement="top">
                          <IconButton
                            aria-label="刪除飯店"
                            icon={<DeleteIcon />}
                            size="sm"
                            colorScheme="red"
                            variant="ghost"
                            onClick={() => setHotelToDelete(hotel)}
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

  // Main page layout
  return (
    <Box minH="100vh" bg={bgColor}>
      <Container maxW="7xl" py={6}>
        <PageHeaderCard
          title="飯店管理"
          description="管理合作飯店的詳細資訊與相關設定。"
          actionButton={
            isAdmin ? (
              <Button
                colorScheme="blue"
                leftIcon={<AddIcon />}
                onClick={() => {
                  setSelectedHotel(undefined);
                  setIsFormOpen(true);
                }}
                size="md"
                borderRadius="md"
                _hover={{ transform: "translateY(-1px)", shadow: "md" }}
                transition="all 0.2s"
              >
                新增飯店
              </Button>
            ) : undefined
          }
        />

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
                  placeholder="搜尋飯店名稱、描述或地區代碼..."
                  searchInputRef={searchInputRef}
                  isSearching={isValidating || isPending}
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
                isValidating={isValidating || isPending}
              />
            </VStack>
          </CardBody>
        </Card>

        <Card bg={cardBg} shadow="sm" borderRadius="lg">
          <CardBody p={0}>
            <SuspenseTableWrapper>
              <HotelTable />
            </SuspenseTableWrapper>
          </CardBody>
        </Card>

        {/* HotelForm for creating and editing hotels */}
        <HotelForm
          isOpen={isFormOpen}
          onClose={() => {
            setIsFormOpen(false);
            setSelectedHotel(undefined);
          }}
          hotel={selectedHotel}
          onSubmit={
            selectedHotel
              ? async (formData: HotelFormData): Promise<void> => {
                  try {
                    await storeUpdateHotel(selectedHotel.documentId, formData);
                    setIsFormOpen(false);
                    setSelectedHotel(undefined);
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
              : async (formData: HotelFormData): Promise<void> => {
                  try {
                    await storeCreateHotel(formData);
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

        {/* ConfirmationDialog for deleting hotels */}
        <ConfirmationDialog
          isOpen={!!hotelToDelete}
          onClose={() => setHotelToDelete(null)}
          onConfirm={async () => {
            if (!hotelToDelete) return;
            try {
              await storeDeleteHotel(hotelToDelete.documentId);
              toast({
                title: "飯店刪除成功",
                status: "success",
                duration: 3000,
                isClosable: true,
              });
              setHotelToDelete(null);
              mutate();
            } catch (error) {
              const errorMsg =
                error instanceof Error ? error.message : "發生未知錯誤";
              toast({
                title: "飯店刪除失敗",
                description: errorMsg,
                status: "error",
                duration: 5000,
                isClosable: true,
              });
              setHotelToDelete(null);
            }
          }}
          title="刪除飯店"
          body={
            <>
              確定要刪除「
              <Text as="span" fontWeight="600">
                {hotelToDelete?.name}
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
