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
  Tag,
  Wrap,
  WrapItem,
} from "@chakra-ui/react";
import { EditIcon, DeleteIcon, AddIcon, SearchIcon } from "@chakra-ui/icons";
import { useTransportationStore } from "@/store/transportationStore";
import { TransportationForm } from "@/components/transportations/TransportationForm";
import {
  Transportation,
  TransportationFormData,
} from "@/types/models/transportation";
import { useTransportationList } from "@/hooks/useItemList";
import { PageHeaderCard } from "@/components/common/PageHeaderCard";
import { SearchInputGroup } from "@/components/common/SearchInputGroup";
import { PaginationControls } from "@/components/common/PaginationControls";
import { SuspenseTableWrapper } from "@/components/common/SuspenseTableWrapper";
import { ConfirmationDialog } from "@/components/common/ConfirmationDialog";
import { useUser } from "@/hooks/useUser";

export default function TransportationsPage() {
  const { isAdmin } = useUser();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedTransportation, setSelectedTransportation] = useState<
    Transportation | undefined
  >();
  const [transportationToDelete, setTransportationToDelete] =
    useState<Transportation | null>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const toast = useToast();

  const searchInputRef = useRef<HTMLInputElement>(null);

  const bgColor = useColorModeValue("gray.50", "gray.900");
  const cardBg = useColorModeValue("white", "gray.800");
  const borderColor = useColorModeValue("gray.200", "gray.600");
  const tableHeaderBg = useColorModeValue("gray.50", "gray.700");
  const tableRowBg = useColorModeValue("gray.25", "gray.750");
  const tableRowHoverBg = useColorModeValue("blue.50", "gray.700");
  const textColor = useColorModeValue("gray.800", "white");
  const mutedTextColor = useColorModeValue("gray.600", "gray.400");
  const headerColor = useColorModeValue("gray.600", "gray.300");

  // 使用共用 hook 管理交通工具資料
  const {
    items: transportations,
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
  } = useTransportationList({
    defaultLimit: 10,
    enablePagination: true,
    suspense: true,
  });

  const {
    createTransportation: storeCreateTransportation,
    updateTransportation: storeUpdateTransportation,
    deleteTransportation: storeDeleteTransportation,
  } = useTransportationStore();

  const formatCurrency = (value: number | undefined | null) => {
    if (value === undefined || value === null) return "N/A";
    return `¥${value.toLocaleString()}`;
  };

  function TransportationTable() {
    if (transportations.length === 0) {
      return (
        <Center py={12} flexDirection="column">
          <Text fontSize="lg" color="gray.500" mb={2}>
            {search ? "沒有找到符合條件的交通工具" : "尚無交通工具資料"}
          </Text>
          <Text fontSize="sm" color="gray.400">
            {search ? "請嘗試調整搜尋條件" : "點擊「新增交通工具」開始建立資料"}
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
                類型/名稱
              </Th>
              <Th color={headerColor} fontSize="sm" fontWeight="600" isNumeric>
                每日費率
              </Th>
              <Th color={headerColor} fontSize="sm" fontWeight="600">
                其他費用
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
            {transportations.map((item: Transportation, index: number) => (
              <Tr
                key={item.id}
                bg={index % 2 === 0 ? "transparent" : tableRowBg}
                _hover={{ bg: tableRowHoverBg }}
                transition="background-color 0.2s"
              >
                <Td borderColor={borderColor}>
                  <Text fontWeight="600" color={textColor}>
                    {item.name}
                  </Text>
                  {item.displayName && (
                    <Text fontSize="sm" color={mutedTextColor}>
                      {item.displayName}
                    </Text>
                  )}
                </Td>
                <Td borderColor={borderColor} isNumeric>
                  {formatCurrency(item.dailyRate)}
                </Td>
                <Td borderColor={borderColor}>
                  <Wrap spacing={1} maxW="300px">
                    {item.overtimeFee > 0 && (
                      <WrapItem>
                        <Tag size="sm" colorScheme="orange" variant="subtle">
                          超時: {formatCurrency(item.overtimeFee)}
                        </Tag>
                      </WrapItem>
                    )}
                    {item.extraMileageFee > 0 && (
                      <WrapItem>
                        <Tag size="sm" colorScheme="orange" variant="subtle">
                          超公里: {formatCurrency(item.extraMileageFee)}
                        </Tag>
                      </WrapItem>
                    )}
                    {item.driverLunchFee > 0 && (
                      <WrapItem>
                        <Tag size="sm" colorScheme="teal" variant="subtle">
                          司機午餐: {formatCurrency(item.driverLunchFee)}
                        </Tag>
                      </WrapItem>
                    )}
                    {item.driverDinnerFee > 0 && (
                      <WrapItem>
                        <Tag size="sm" colorScheme="teal" variant="subtle">
                          司機晚餐: {formatCurrency(item.driverDinnerFee)}
                        </Tag>
                      </WrapItem>
                    )}
                    {item.driverAccommodationFee > 0 && (
                      <WrapItem>
                        <Tag size="sm" colorScheme="teal" variant="subtle">
                          司機住宿:{" "}
                          {formatCurrency(item.driverAccommodationFee)}
                        </Tag>
                      </WrapItem>
                    )}
                  </Wrap>
                </Td>
                <Td borderColor={borderColor} textAlign="center">
                  <HStack spacing={2} justify="center">
                    {isAdmin && (
                      <>
                        <Tooltip label="編輯交通工具" placement="top">
                          <IconButton
                            aria-label="編輯交通工具"
                            icon={<EditIcon />}
                            size="sm"
                            colorScheme="blue"
                            variant="ghost"
                            onClick={() => {
                              setSelectedTransportation(item);
                              setIsFormOpen(true);
                            }}
                            _hover={{ bg: "blue.100" }}
                          />
                        </Tooltip>
                        <Tooltip label="刪除交通工具" placement="top">
                          <IconButton
                            aria-label="刪除交通工具"
                            icon={<DeleteIcon />}
                            size="sm"
                            colorScheme="red"
                            variant="ghost"
                            onClick={() => setTransportationToDelete(item)}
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
      <Container maxW="container.xl" py={6}>
        <PageHeaderCard
          title="交通管理"
          description="管理各類交通工具的預訂資訊、費率與相關設定。"
          actionButton={
            isAdmin ? (
              <Button
                colorScheme="blue"
                leftIcon={<AddIcon />}
                onClick={() => {
                  setSelectedTransportation(undefined);
                  setIsFormOpen(true);
                }}
                size="md"
                borderRadius="md"
                _hover={{ transform: "translateY(-1px)", shadow: "md" }}
                transition="all 0.2s"
              >
                新增交通工具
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
                  placeholder="搜尋名稱或別名..."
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
              <TransportationTable />
            </SuspenseTableWrapper>
          </CardBody>
        </Card>

        <TransportationForm
          isOpen={isFormOpen}
          onClose={() => {
            setIsFormOpen(false);
            setSelectedTransportation(undefined);
          }}
          transportation={selectedTransportation}
          onSubmit={async (formData: TransportationFormData) => {
            try {
              if (selectedTransportation && selectedTransportation.documentId) {
                const { documentId, ...updateData } = formData as any;
                await storeUpdateTransportation(
                  selectedTransportation.documentId,
                  updateData,
                );
                toast({
                  title: "交通更新成功",
                  status: "success",
                  duration: 3000,
                  isClosable: true,
                });
              } else {
                const { documentId, ...createData } = formData as any;
                await storeCreateTransportation(createData);
                toast({
                  title: "交通新增成功",
                  status: "success",
                  duration: 3000,
                  isClosable: true,
                });
              }
              setIsFormOpen(false);
              setSelectedTransportation(undefined);
              mutate();
            } catch (error) {
              const errorMsg =
                error instanceof Error ? error.message : "發生未知錯誤";
              toast({
                title: selectedTransportation ? "交通更新失敗" : "交通新增失敗",
                description: errorMsg,
                status: "error",
                duration: 5000,
                isClosable: true,
              });
            }
          }}
        />

        <ConfirmationDialog
          isOpen={!!transportationToDelete}
          onClose={() => setTransportationToDelete(null)}
          onConfirm={async () => {
            if (!transportationToDelete || !transportationToDelete.documentId)
              return;
            try {
              await storeDeleteTransportation(
                transportationToDelete.documentId,
              );
              toast({
                title: "交通刪除成功",
                status: "success",
                duration: 3000,
                isClosable: true,
              });
              setTransportationToDelete(null);
              mutate();
            } catch (error) {
              const errorMsg =
                error instanceof Error ? error.message : "發生未知錯誤";
              toast({
                title: "交通刪除失敗",
                description: errorMsg,
                status: "error",
                duration: 5000,
                isClosable: true,
              });
              setTransportationToDelete(null);
            }
          }}
          title="確認刪除交通工具"
          body={
            <>
              您確定要刪除「
              <Text as="span" fontWeight="600">
                {transportationToDelete?.name}
              </Text>
              」嗎？
              <br />
              <Text fontSize="sm" color={mutedTextColor} mt={2}>
                此操作無法復原。
              </Text>
            </>
          }
          leastDestructiveRef={cancelRef}
          isConfirming={isValidating}
          showAdminConfirmOnly={true}
          isAdmin={isAdmin}
        />
      </Container>
    </Box>
  );
}
