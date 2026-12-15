"use client";

// React and Next.js imports
import { useState, useRef, useEffect, Suspense, useTransition } from "react";
import { useRouter } from "next/navigation";
// Chakra UI imports
import {
  Box,
  Button,
  useToast,
  Text,
  Select,
  VStack,
  HStack,
  useColorModeValue,
  Container,
  Card,
  CardBody,
  Spinner,
} from "@chakra-ui/react";
// Icons
import { AddIcon } from "@chakra-ui/icons";
// SWR for data fetching
import useSWR from "swr";
// Helper libraries
import Cookies from "js-cookie";
// Custom hooks
import { useUser } from "@/hooks/useUser";
import { useItinerary } from "@/hooks/useItinerary";
// Strapi API services
import {
  fetchItineraries as apiFetchItineraries,
  deleteItinerary as apiDeleteItinerary,
} from "@/services/strapi/itinerary";
// Types
import { Itinerary, ItineraryQueryParams } from "@/types/models/itinerary";
// Custom components
import { PageHeaderCard } from "@/components/common/PageHeaderCard";
import { SearchInputGroup } from "@/components/common/SearchInputGroup";
import { PaginationControls } from "@/components/common/PaginationControls";
import { SuspenseTableWrapper } from "@/components/common/SuspenseTableWrapper";
import { ConfirmationDialog } from "@/components/common/ConfirmationDialog";
import ModernItineraryTable from "@/components/itineraries/ModernItineraryTable";

// Helper function to format date string
const formatDate = (dateString: string) => {
  if (!dateString) return "N/A";
  try {
    const date = new Date(dateString);
    // Check for invalid date
    if (isNaN(date.getTime())) {
      return dateString;
    }
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");

    return `${year}-${month}-${day} ${hours}:${minutes}`;
  } catch (error) {
    return dateString;
  }
};

// Main component for the itineraries page
function ItinerariesPageContent() {
  // Basic hooks
  const router = useRouter();
  const toast = useToast();
  const cancelRef = useRef<HTMLButtonElement>(null);

  // State for search, pagination, and filters
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [departureDate, setDepartureDate] = useState(""); // For MMDD search
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [orderStatus, setOrderStatus] = useState<
    "draft" | "published" | "booked" | "closed" | ""
  >("");
  const [inputPage, setInputPage] = useState("1");
  const [isPending, startTransition] = useTransition();

  // Ref for search input
  const searchInputRef = useRef<HTMLInputElement>(null);

  // User and permissions
  const { isAdmin } = useUser();

  // Itinerary utilities including deletion permission check
  const { canDeleteItinerary } = useItinerary();

  // Color mode values for consistent theming
  const labelColor = useColorModeValue("gray.700", "gray.300");

  // State for delete confirmation
  const [itineraryToDelete, setItineraryToDelete] = useState<Itinerary | null>(
    null,
  );

  // SWR data fetching
  type ItinerariesKey = [string, ItineraryQueryParams];
  const {
    data,
    error: swrError,
    isValidating,
    mutate,
  } = useSWR(
    [
      "itineraries",
      {
        search,
        page,
        limit,
        orderStatus: orderStatus || undefined,
        departureDate: departureDate || undefined,
      },
    ] as ItinerariesKey,
    ([, params]) => {
      const token = Cookies.get("auth_token") || "";
      return apiFetchItineraries(token, params);
    },
    { suspense: true },
  );

  // Derived state from SWR
  const itineraries = data?.data || [];
  const meta = data?.meta || {
    pagination: { page: 1, pageSize: limit, pageCount: 1, total: 0 },
  };
  const totalPage = meta.pagination.pageCount;
  const totalCount = meta.pagination.total;

  // Sync inputPage with page state
  useEffect(() => {
    setInputPage(String(page));
  }, [page]);

  // Handle deletion of an itinerary
  const handleDelete = async () => {
    if (!itineraryToDelete) return;
    try {
      const token = Cookies.get("auth_token") || "";
      await apiDeleteItinerary(token, itineraryToDelete.documentId); // Using direct API call
      toast({
        title: "刪除成功",
        status: "success",
        duration: 3000,
        isClosable: true,
      });
      setItineraryToDelete(null);
      mutate(); // Revalidate SWR data
    } catch (error) {
      toast({
        title: "刪除失敗",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
      setItineraryToDelete(null);
    }
  };

  // Theming
  const bgColor = useColorModeValue("gray.50", "gray.900");
  const cardBg = useColorModeValue("white", "gray.800");
  const borderColor = useColorModeValue("gray.200", "gray.600");

  // Error handling
  if (swrError) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minH="200px"
      >
        <Text color="red.500">{swrError.message}</Text>
      </Box>
    );
  }

  // 處理表格操作事件
  const handleEditItinerary = (itinerary: Itinerary) => {
    router.push(`/itineraries/${itinerary.documentId}`);
  };

  const handleDeleteItinerary = (itinerary: Itinerary) => {
    // 檢查是否可以刪除（僅草稿狀態可刪除）
    if (!canDeleteItinerary(itinerary.orderStatus)) {
      toast({
        title: "無法刪除",
        description: "只有草稿狀態的行程可以刪除",
        status: "warning",
        duration: 3000,
        isClosable: true,
      });
      return;
    }
    setItineraryToDelete(itinerary);
  };

  return (
    <Box minH="100vh" bg={bgColor}>
      <Container maxW="7xl" py={6}>
        <PageHeaderCard
          title="行程管理"
          description="管理所有旅遊行程"
          actionButton={
            <Button
              colorScheme="blue"
              leftIcon={<AddIcon />}
              onClick={() => router.push("/itineraries/new")}
              size="md"
              borderRadius="md"
            >
              新增行程
            </Button>
          }
        />

        <Card bg={cardBg} shadow="sm" borderRadius="lg" mb={6}>
          <CardBody>
            <VStack spacing={4} align="stretch">
              <HStack spacing={4} align="end">
                <Box flex="1">
                  <Text
                    fontSize="sm"
                    fontWeight="600"
                    color={labelColor}
                    mb={2}
                  >
                    搜尋行程或聯絡人
                  </Text>
                  <SearchInputGroup
                    searchInput={searchInput}
                    onSearchInputChange={setSearchInput}
                    onSearchSubmit={() => {
                      startTransition(() => {
                        // Regex to match MMDD, M/DD, or MM/DD formats
                        const dateRegex =
                          /^(?:(\d{1,2})\/(\d{1,2}))|(?:(\d{2})(\d{2}))$/;
                        const match = searchInput.match(dateRegex);
                        let monthStr, dayStr;

                        if (match) {
                          // Handle M/DD or MM/DD format
                          if (
                            match[1] !== undefined &&
                            match[2] !== undefined
                          ) {
                            monthStr = match[1];
                            dayStr = match[2];
                          }
                          // Handle MMDD format
                          else if (
                            match[3] !== undefined &&
                            match[4] !== undefined
                          ) {
                            monthStr = match[3];
                            dayStr = match[4];
                          }

                          if (monthStr && dayStr) {
                            const month = parseInt(monthStr, 10);
                            const day = parseInt(dayStr, 10);

                            // Basic validation for month and day
                            if (
                              month >= 1 &&
                              month <= 12 &&
                              day >= 1 &&
                              day <= 31
                            ) {
                              const formattedMonth = String(month).padStart(
                                2,
                                "0",
                              );
                              const formattedDay = String(day).padStart(2, "0");
                              setDepartureDate(
                                `${formattedMonth}-${formattedDay}`,
                              );
                              setSearch(""); // Clear keyword search
                            } else {
                              // If not a valid date, treat as a regular search
                              setSearch(searchInput);
                              setDepartureDate("");
                            }
                          } else {
                            // Fallback, treat as regular search
                            setSearch(searchInput);
                            setDepartureDate("");
                          }
                        } else {
                          // If not a date format, treat as a regular search
                          setSearch(searchInput);
                          setDepartureDate("");
                        }
                        setPage(1);
                      });
                    }}
                    onClearSearch={() => {
                      startTransition(() => {
                        setSearchInput("");
                        setSearch("");
                        setDepartureDate(""); // Clear date search as well
                        setPage(1);
                      });
                      setTimeout(() => searchInputRef.current?.focus(), 0);
                    }}
                    placeholder="搜尋出發日期或聯絡人姓名..."
                    searchInputRef={searchInputRef}
                    isSearching={isValidating}
                  />
                </Box>
                <Box>
                  <Text
                    fontSize="sm"
                    fontWeight="600"
                    color={labelColor}
                    mb={2}
                  >
                    訂單狀態
                  </Text>
                  <Select
                    value={orderStatus}
                    onChange={(e) => {
                      setOrderStatus(e.target.value as any);
                      setPage(1);
                    }}
                    minW="200px"
                    borderRadius="md"
                  >
                    <option value="">所有狀態</option>
                    <option value="draft">草稿</option>
                    <option value="published">已發布</option>
                    <option value="booked">已下訂</option>
                    <option value="closed">已結案</option>
                  </Select>
                </Box>
              </HStack>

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
                isValidating={isValidating}
              />
            </VStack>
          </CardBody>
        </Card>

        <Card bg={cardBg} shadow="sm" borderRadius="lg">
          <CardBody>
            <SuspenseTableWrapper>
              <ModernItineraryTable
                itineraries={itineraries}
                search={search}
                orderStatus={orderStatus}
                onEdit={handleEditItinerary}
                onDelete={handleDeleteItinerary}
                canDeleteItinerary={canDeleteItinerary}
              />
            </SuspenseTableWrapper>
          </CardBody>
        </Card>

        <ConfirmationDialog
          isOpen={!!itineraryToDelete}
          onClose={() => setItineraryToDelete(null)}
          onConfirm={handleDelete}
          title="刪除行程"
          body={
            <>
              您確定要刪除行程 &quot;{itineraryToDelete?.name}&quot; 嗎？
              <br />
              <Text fontSize="sm" color="gray.500" mt={2}>
                此操作無法復原。
              </Text>
            </>
          }
          leastDestructiveRef={cancelRef}
          isConfirming={isValidating}
        />
      </Container>
    </Box>
  );
}

// Export with Suspense wrapper
export default function ItinerariesPage() {
  return (
    <Suspense
      fallback={
        <Box
          display="flex"
          justifyContent="center"
          alignItems="center"
          minH="200px"
        >
          <Spinner size="xl" color="blue.500" thickness="4px" />
        </Box>
      }
    >
      <ItinerariesPageContent />
    </Suspense>
  );
}
