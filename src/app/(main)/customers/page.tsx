/**
 * 客戶管理頁面
 *
 * @author Gemini
 * @see https://github.com/google/gemini-studio
 * @see https://gemini.google.com/
 */
"use client";

import {
  Box,
  Button,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  TableContainer,
  useToast,
  Spinner,
  Center,
  Container,
  Card,
  CardBody,
  VStack,
  Text,
  Divider,
  useColorModeValue,
  HStack,
  Tooltip,
  IconButton,
  Wrap,
  WrapItem,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
} from "@chakra-ui/react";
import {
  AddIcon,
  EditIcon,
  DeleteIcon,
  ChevronDownIcon,
} from "@chakra-ui/icons";
import React, { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import useSWR from "swr";
import Cookies from "js-cookie";

import DateCard from "@/components/common/DateCard";
import { PageHeaderCard } from "@/components/common/PageHeaderCard";
import { SearchInputGroup } from "@/components/common/SearchInputGroup";
import { PaginationControls } from "@/components/common/PaginationControls";
import { SuspenseTableWrapper } from "@/components/common/SuspenseTableWrapper";
import { ConfirmationDialog } from "@/components/common/ConfirmationDialog";
import { CustomerForm } from "@/components/customers/CustomerForm";

import { useAuthStore } from "@/store/authStore";
import { useCustomerStore } from "@/store/customerStore";
import { Customer, CustomerFormData } from "@/types/models/customer";
import {
  fetchCustomers,
  createCustomer,
  updateCustomer,
  deleteCustomer,
} from "@/services/strapi/customer";
import { useUser } from "@/hooks/useUser";

const CustomersPage = () => {
  const toast = useToast();
  const router = useRouter();

  // 搜尋與分頁 State
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [inputPage, setInputPage] = useState("1");
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<
    Customer | undefined
  >();
  const [customerToDelete, setCustomerToDelete] = useState<Customer | null>(
    null,
  );
  const cancelRef = useRef<HTMLButtonElement>(null);

  // Style Values
  const cardBg = useColorModeValue("white", "gray.800");
  const tableHeaderBg = useColorModeValue("gray.50", "gray.700");
  const tableRowHoverBg = useColorModeValue("blue.50", "gray.700");
  const textColor = useColorModeValue("gray.700", "gray.300");
  // Get user info and admin status
  const { isAdmin } = useUser();
  // SWR Hook for data fetching
  type CustomersKey = [string, { search: string; page: number; limit: number }];
  const { data, error, isLoading, isValidating, mutate } = useSWR(
    ["customers", { search, page, limit }] as CustomersKey,
    ([, params]) => {
      const token = Cookies.get("auth_token") || "";
      return fetchCustomers(token, params);
    },
    {
      suspense: true,
    },
  );

  const customers = data?.data || [];
  const meta = data?.meta;

  // 分頁資訊
  const totalPage = meta?.pagination?.pageCount || 1;
  const totalCount = meta?.pagination?.total || 0;

  // 同步 inputPage 顯示
  React.useEffect(() => {
    setInputPage(String(page));
  }, [page]);

  // Handler
  const onSearchInputChange = (val: string) => setSearchInput(val);

  const onSearchSubmit = () => {
    setSearch(searchInput);
    setPage(1);
  };

  const onClearSearch = () => {
    setSearchInput("");
    setSearch("");
    setPage(1);
    setTimeout(() => searchInputRef.current?.focus(), 0);
  };

  const onLimitChange = (newLimit: number) => {
    setLimit(newLimit);
    setPage(1);
  };

  const onInputPageChange = (val: string) => setInputPage(val);

  const onInputPageBlur = () => {
    const num = parseInt(inputPage);
    if (!isNaN(num) && num >= 1 && num <= totalPage) {
      setPage(num);
    } else {
      setInputPage(String(page));
    }
  };

  const onInputPageKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      const num = parseInt(inputPage);
      if (!isNaN(num) && num >= 1 && num <= totalPage) {
        setPage(num);
      } else {
        setInputPage(String(page));
      }
    }
  };

  const handleOpenForm = (customer?: Customer) => {
    setSelectedCustomer(customer);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setSelectedCustomer(undefined);
    setIsFormOpen(false);
  };

  const handleSubmitForm = async (formData: CustomerFormData) => {
    const token = Cookies.get("auth_token") || "";

    try {
      if (selectedCustomer) {
        await updateCustomer(token, selectedCustomer.documentId, formData);
        toast({
          title: "客戶更新成功",
          status: "success",
          duration: 3000,
          isClosable: true,
        });
      } else {
        await createCustomer(token, formData);
        toast({
          title: "客戶新增成功",
          status: "success",
          duration: 3000,
          isClosable: true,
        });
      }
      handleCloseForm();
      mutate(); // Re-fetch data
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : "發生未知錯誤";
      toast({
        title: selectedCustomer ? "客戶更新失敗" : "客戶新增失敗",
        description: errorMsg,
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    }
  };

  const { deleteCustomer: storeDeleteCustomer } = useCustomerStore();

  const handleDeleteConfirm = async () => {
    if (!customerToDelete) return;
    const token = Cookies.get("auth_token") || "";
    try {
      await deleteCustomer(token, customerToDelete.documentId);
      toast({
        title: "客戶刪除成功",
        status: "success",
        duration: 3000,
        isClosable: true,
      });
      setCustomerToDelete(null);
      mutate(); // Re-fetch data
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : "發生未知錯誤";
      toast({
        title: "客戶刪除失敗",
        description: errorMsg,
        status: "error",
        duration: 5000,
        isClosable: true,
      });
      setCustomerToDelete(null);
    }
  };

  if (error) {
    return (
      <Center h="200px">
        <Box color="red.500">讀取客戶資料失敗: {error.message}</Box>
      </Center>
    );
  }

  return (
    <Container maxW="7xl" py={6}>
      <PageHeaderCard
        title="客戶管理"
        description="管理所有客戶的詳細資訊與聯絡方式。"
        actionButton={
          isAdmin ? (
            <Button
              leftIcon={<AddIcon />}
              colorScheme="blue"
              onClick={() => handleOpenForm()}
              _hover={{ transform: "translateY(-1px)", shadow: "md" }}
              transition="all 0.2s"
            >
              新增客戶
            </Button>
          ) : undefined
        }
      />

      <Card bg={cardBg} shadow="sm" borderRadius="lg" mb={6}>
        <CardBody>
          <VStack spacing={4} align="stretch">
            <Box>
              <Text fontSize="sm" fontWeight="600" color={textColor} mb={3}>
                搜尋與分頁
              </Text>
              <SearchInputGroup
                searchInput={searchInput}
                onSearchInputChange={onSearchInputChange}
                onSearchSubmit={onSearchSubmit}
                onClearSearch={onClearSearch}
                placeholder="輸入客戶名稱進行搜尋..."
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
              onLimitChange={onLimitChange}
              inputPage={inputPage}
              onInputPageChange={onInputPageChange}
              onInputPageBlur={onInputPageBlur}
              onInputPageKeyDown={onInputPageKeyDown}
              isValidating={isValidating}
            />
          </VStack>
        </CardBody>
      </Card>

      <Card bg={cardBg} shadow="sm" borderRadius="lg">
        <CardBody p={0}>
          <SuspenseTableWrapper>
            <TableContainer>
              <Table variant="simple">
                <Thead bg={tableHeaderBg}>
                  <Tr>
                    <Th>客戶名稱</Th>
                    <Th>聯絡電話</Th>
                    <Th>現有行程</Th>
                    {isAdmin && <Th>操作</Th>}
                  </Tr>
                </Thead>
                <Tbody>
                  {isLoading && !data ? (
                    <Tr>
                      <Td colSpan={isAdmin ? 4 : 3}>
                        <Center p={6}>
                          <Spinner />
                        </Center>
                      </Td>
                    </Tr>
                  ) : (
                    customers.map((customer: Customer) => (
                      <Tr key={customer.id} _hover={{ bg: tableRowHoverBg }}>
                        <Td>{customer.name}</Td>
                        <Td>{customer.mobile}</Td>
                        <Td>
                          <Wrap spacing={2} align="center">
                            {customer.itineraries &&
                              customer.itineraries.slice(0, 2).map((it) => (
                                <WrapItem key={it.id}>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    colorScheme="blue"
                                    onClick={() =>
                                      router.push(
                                        `/itineraries/${it.documentId}`,
                                      )
                                    }
                                    pl={0}
                                    pr="12px"
                                    justifyContent="flex-start"
                                  >
                                    <HStack spacing={2}>
                                      {it.departureDate && (
                                        <DateCard
                                          dateString={it.departureDate}
                                          size="xs"
                                          borderRadius="md"
                                        />
                                      )}
                                      <Text>{it.name}</Text>
                                    </HStack>
                                  </Button>
                                </WrapItem>
                              ))}
                            {customer.itineraries &&
                              customer.itineraries.length > 2 && (
                                <WrapItem>
                                  <Menu>
                                    <MenuButton
                                      as={Button}
                                      size="sm"
                                      variant="ghost"
                                      rightIcon={<ChevronDownIcon />}
                                    >
                                      更多
                                    </MenuButton>
                                    <MenuList>
                                      {customer.itineraries
                                        .slice(2)
                                        .map((it) => (
                                          <MenuItem
                                            key={it.id}
                                            onClick={() =>
                                              router.push(
                                                `/itineraries/${it.documentId}`,
                                              )
                                            }
                                          >
                                            <HStack spacing={2}>
                                              {it.departureDate && (
                                                <DateCard
                                                  dateString={it.departureDate}
                                                  size="xs"
                                                />
                                              )}
                                              <Text>{it.name}</Text>
                                            </HStack>
                                          </MenuItem>
                                        ))}
                                    </MenuList>
                                  </Menu>
                                </WrapItem>
                              )}
                          </Wrap>
                        </Td>
                        {isAdmin && (
                          <Td>
                            <HStack spacing={2}>
                              <Tooltip label="編輯客戶">
                                <IconButton
                                  aria-label="編輯客戶"
                                  icon={<EditIcon />}
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => handleOpenForm(customer)}
                                />
                              </Tooltip>
                              <Tooltip label="刪除客戶">
                                <IconButton
                                  aria-label="刪除客戶"
                                  icon={<DeleteIcon />}
                                  size="sm"
                                  colorScheme="red"
                                  variant="ghost"
                                  onClick={() => setCustomerToDelete(customer)}
                                />
                              </Tooltip>
                            </HStack>
                          </Td>
                        )}
                      </Tr>
                    ))
                  )}
                </Tbody>
              </Table>
            </TableContainer>
          </SuspenseTableWrapper>
        </CardBody>
      </Card>

      {isAdmin && (
        <CustomerForm
          isOpen={isFormOpen}
          onClose={handleCloseForm}
          onSubmit={handleSubmitForm}
          customer={selectedCustomer}
        />
      )}

      {isAdmin && (
        <ConfirmationDialog
          isOpen={!!customerToDelete}
          onClose={() => setCustomerToDelete(null)}
          onConfirm={handleDeleteConfirm}
          title="確認刪除客戶"
          body={`您確定要刪除「${customerToDelete?.name}」嗎？此操作無法復原。`}
          leastDestructiveRef={cancelRef}
          isConfirming={isValidating}
        />
      )}
    </Container>
  );
};

const CustomersPageWrapper = () => {
  return (
    <SuspenseTableWrapper>
      <CustomersPage />
    </SuspenseTableWrapper>
  );
};

export default CustomersPageWrapper;
