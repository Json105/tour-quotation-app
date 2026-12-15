/**
 * 客戶連結 Modal 組件
 *
 * 提供搜尋現有客戶或新建客戶的功能
 */
"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  Button,
  VStack,
  HStack,
  Box,
  Text,
  Input,
  InputGroup,
  InputLeftElement,
  Icon,
  Spinner,
  Alert,
  AlertIcon,
  AlertTitle,
  AlertDescription,
  Divider,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  TableContainer,
  Badge,
  useToast,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
  Center,
  IconButton,
  Tooltip,
} from "@chakra-ui/react";
import {
  FaSearch,
  FaUser,
  FaPlus,
  FaPhone,
  FaLink,
  FaUnlink,
  FaTimes,
} from "react-icons/fa";
import useSWR from "swr";
import Cookies from "js-cookie";

import { Customer, CustomerFormData } from "@/types/models/customer";
import { fetchCustomers, createCustomer } from "@/services/strapi/customer";
import { CustomerForm } from "@/components/customers/CustomerForm";

interface CustomerLinkModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLinkCustomer: (customer: Customer) => void;
  onUnlinkCustomer: () => void;
  currentCustomer?: Customer;
}

const CustomerLinkModal: React.FC<CustomerLinkModalProps> = ({
  isOpen,
  onClose,
  onLinkCustomer,
  onUnlinkCustomer,
  currentCustomer,
}) => {
  const toast = useToast();
  const searchInputRef = useRef<HTMLInputElement>(null);

  // 搜尋狀態
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(
    null,
  );

  // Tab 狀態
  const [activeTab, setActiveTab] = useState(0);

  // 新建客戶表單狀態
  const [isCustomerFormOpen, setIsCustomerFormOpen] = useState(false);

  // SWR 客戶搜尋
  const { data, error, isLoading, mutate } = useSWR(
    isOpen && search ? ["customers", { search, limit: 10 }] : null,
    ([, params]) => {
      const token = Cookies.get("auth_token") || "";
      return fetchCustomers(token, params);
    },
  );

  const customers = data?.data || [];

  // 重置狀態
  useEffect(() => {
    if (isOpen) {
      setSearchInput("");
      setSearch("");
      setSelectedCustomer(null);
      setActiveTab(0);
      setIsCustomerFormOpen(false);
      // 聚焦搜尋框
      setTimeout(() => searchInputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  // 處理搜尋
  const handleSearch = () => {
    if (searchInput.trim()) {
      setSearch(searchInput.trim());
    }
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  // 處理客戶選擇
  const handleSelectCustomer = (customer: Customer) => {
    // 如果已經選中此客戶，則取消選擇；否則選擇此客戶
    if (selectedCustomer?.documentId === customer.documentId) {
      setSelectedCustomer(null);
    } else {
      setSelectedCustomer(customer);
    }
  };

  // 處理連結客戶
  const handleLinkCustomer = () => {
    if (!selectedCustomer) return;

    onLinkCustomer(selectedCustomer);
    onClose();
  };

  // 處理取消連結
  const handleUnlinkCustomer = () => {
    onUnlinkCustomer();
    onClose();
  };

  // 處理新建客戶
  const handleCreateCustomer = async (formData: CustomerFormData) => {
    const token = Cookies.get("auth_token") || "";
    try {
      const newCustomer = await createCustomer(token, formData);
      setIsCustomerFormOpen(false);

      // 重新載入客戶列表
      mutate();

      // 直接連結新建的客戶
      onLinkCustomer(newCustomer);
      onClose();

      toast({
        title: "客戶新增成功",
        description: `已成功新增客戶「${newCustomer.name}」`,
        status: "success",
        duration: 3000,
        isClosable: true,
      });
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : "發生未知錯誤";
      toast({
        title: "客戶新增失敗",
        description: errorMsg,
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    }
  };

  return (
    <>
      <Modal isOpen={isOpen} onClose={onClose} size="2xl" isCentered>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>
            <HStack spacing={3}>
              <Icon as={FaUser} color="blue.500" />
              <Text>客戶連結管理</Text>
            </HStack>
          </ModalHeader>
          <ModalCloseButton />

          <ModalBody>
            <VStack spacing={6} align="stretch">
              {/* 目前連結狀態 */}
              {currentCustomer && (
                <Alert status="info" borderRadius="md">
                  <AlertIcon />
                  <Box flex="1">
                    <AlertTitle>目前已連結客戶</AlertTitle>
                    <AlertDescription>
                      <HStack justify="space-between" align="center">
                        <Text>{currentCustomer.name}</Text>
                        <Tooltip label="取消連結">
                          <IconButton
                            aria-label="取消連結"
                            icon={<Icon as={FaUnlink} />}
                            size="sm"
                            colorScheme="red"
                            variant="ghost"
                            onClick={handleUnlinkCustomer}
                          />
                        </Tooltip>
                      </HStack>
                    </AlertDescription>
                  </Box>
                </Alert>
              )}

              <Tabs index={activeTab} onChange={setActiveTab}>
                <TabList>
                  <Tab>
                    <HStack spacing={2}>
                      <Icon as={FaSearch} />
                      <Text>搜尋現有客戶</Text>
                    </HStack>
                  </Tab>
                  <Tab>
                    <HStack spacing={2}>
                      <Icon as={FaPlus} />
                      <Text>新建客戶</Text>
                    </HStack>
                  </Tab>
                </TabList>

                <TabPanels>
                  {/* 搜尋現有客戶 Tab */}
                  <TabPanel p={0} pt={4}>
                    <VStack spacing={4} align="stretch">
                      {/* 搜尋框 */}
                      <HStack>
                        <InputGroup>
                          <InputLeftElement>
                            <Icon as={FaSearch} color="gray.400" />
                          </InputLeftElement>
                          <Input
                            ref={searchInputRef}
                            placeholder="輸入客戶名稱或電話搜尋..."
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                            onKeyDown={handleSearchKeyDown}
                          />
                        </InputGroup>
                        <Button
                          colorScheme="blue"
                          onClick={handleSearch}
                          isLoading={isLoading}
                          isDisabled={!searchInput.trim()}
                        >
                          搜尋
                        </Button>
                      </HStack>

                      {/* 搜尋結果 */}
                      {error && (
                        <Alert status="error" borderRadius="md">
                          <AlertIcon />
                          <AlertTitle>搜尋失敗</AlertTitle>
                          <AlertDescription>{error.message}</AlertDescription>
                        </Alert>
                      )}

                      {search && !isLoading && customers.length === 0 && (
                        <Alert status="warning" borderRadius="md">
                          <AlertIcon />
                          <AlertTitle>未找到客戶</AlertTitle>
                          <AlertDescription>
                            沒有找到符合「{search}
                            」的客戶，請嘗試其他關鍵字或新建客戶。
                          </AlertDescription>
                        </Alert>
                      )}

                      {customers.length > 0 && (
                        <Box
                          borderWidth="1px"
                          borderRadius="md"
                          overflow="hidden"
                        >
                          <TableContainer maxH="300px" overflowY="auto">
                            <Table variant="simple" size="sm">
                              <Thead
                                bg="gray.50"
                                position="sticky"
                                top={0}
                                zIndex={1}
                              >
                                <Tr>
                                  <Th>客戶名稱</Th>
                                  <Th>聯絡電話</Th>
                                  <Th width="100px">操作</Th>
                                </Tr>
                              </Thead>
                              <Tbody>
                                {customers.map((customer) => (
                                  <Tr
                                    key={customer.documentId}
                                    bg={
                                      selectedCustomer?.documentId ===
                                      customer.documentId
                                        ? "blue.50"
                                        : undefined
                                    }
                                    _hover={{ bg: "gray.50" }}
                                  >
                                    <Td>
                                      <VStack align="start" spacing={1}>
                                        <Text fontWeight="medium">
                                          {customer.name}
                                        </Text>
                                        {customer.documentId ===
                                          currentCustomer?.documentId && (
                                          <Badge colorScheme="green" size="sm">
                                            目前連結
                                          </Badge>
                                        )}
                                      </VStack>
                                    </Td>
                                    <Td>
                                      <HStack spacing={2}>
                                        <Icon as={FaPhone} color="gray.400" />
                                        <Text>{customer.mobile}</Text>
                                      </HStack>
                                    </Td>
                                    <Td>
                                      <Button
                                        size="sm"
                                        colorScheme={
                                          selectedCustomer?.documentId ===
                                          customer.documentId
                                            ? "green"
                                            : "blue"
                                        }
                                        variant={
                                          selectedCustomer?.documentId ===
                                          customer.documentId
                                            ? "solid"
                                            : "outline"
                                        }
                                        onClick={() =>
                                          handleSelectCustomer(customer)
                                        }
                                        leftIcon={
                                          <Icon
                                            as={
                                              selectedCustomer?.documentId ===
                                              customer.documentId
                                                ? FaTimes
                                                : FaLink
                                            }
                                          />
                                        }
                                      >
                                        {selectedCustomer?.documentId ===
                                        customer.documentId
                                          ? "取消選擇"
                                          : "選擇"}
                                      </Button>
                                    </Td>
                                  </Tr>
                                ))}
                              </Tbody>
                            </Table>
                          </TableContainer>
                        </Box>
                      )}

                      {isLoading && (
                        <Center p={6}>
                          <VStack spacing={3}>
                            <Spinner size="lg" color="blue.500" />
                            <Text color="gray.600">搜尋中...</Text>
                          </VStack>
                        </Center>
                      )}
                    </VStack>
                  </TabPanel>

                  {/* 新建客戶 Tab */}
                  <TabPanel p={0} pt={4}>
                    <VStack spacing={4} align="stretch">
                      <Alert status="info" borderRadius="md">
                        <AlertIcon />
                        <Box>
                          <AlertTitle>新建客戶</AlertTitle>
                          <AlertDescription>
                            新建的客戶將自動選擇並可立即連結到此行程。
                          </AlertDescription>
                        </Box>
                      </Alert>

                      <Button
                        colorScheme="blue"
                        leftIcon={<Icon as={FaPlus} />}
                        onClick={() => setIsCustomerFormOpen(true)}
                        size="lg"
                      >
                        開始新建客戶
                      </Button>
                    </VStack>
                  </TabPanel>
                </TabPanels>
              </Tabs>
            </VStack>
          </ModalBody>

          <ModalFooter>
            <HStack spacing={3}>
              <Button variant="outline" onClick={onClose}>
                取消
              </Button>
              {selectedCustomer && (
                <Button
                  colorScheme="blue"
                  leftIcon={<Icon as={FaLink} />}
                  onClick={handleLinkCustomer}
                >
                  連結客戶
                </Button>
              )}
            </HStack>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* 新建客戶表單 */}
      <CustomerForm
        isOpen={isCustomerFormOpen}
        onClose={() => setIsCustomerFormOpen(false)}
        onSubmit={handleCreateCustomer}
      />
    </>
  );
};

export default CustomerLinkModal;
