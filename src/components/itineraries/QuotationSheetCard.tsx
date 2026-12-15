import React, { useState } from "react";
import {
  VStack,
  HStack,
  Box,
  Text,
  Card,
  CardHeader,
  CardBody,
  Button,
  useColorModeValue,
  useDisclosure,
  Tooltip,
  Alert,
  AlertIcon,
  Icon,
  Link,
  useToast,
} from "@chakra-ui/react";
import {
  FaCheckCircle,
  FaExclamationTriangle,
  FaEdit,
  FaFileInvoiceDollar,
  FaEye,
  FaGlobe,
  FaFilePdf,
} from "react-icons/fa";
import { Itinerary, QuotationSheet } from "@/types/models/itinerary";
import QuotationSheetModal from "./QuotationSheetModal";
import { useItinerary } from "@/hooks/useItinerary";

interface QuotationSheetCardProps {
  itinerary: Itinerary;
  onUpdateQuotationSheet: (quotationSheet: QuotationSheet) => void;
  disabled?: boolean;
}

export default function QuotationSheetCard({
  itinerary,
  onUpdateQuotationSheet,
  disabled = false,
}: QuotationSheetCardProps) {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const toast = useToast();
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  // 使用統一的 hook 邏輯
  const { hasQuotationSheetContent, shouldShowQuotationPublicWarning } =
    useItinerary();

  // 主題色彩配置
  const cardBg = useColorModeValue("white", "gray.800");
  const borderColor = useColorModeValue("gray.200", "gray.700");

  // 處理報價單儲存
  const handleSaveQuotationSheet = (quotationSheet: QuotationSheet) => {
    onUpdateQuotationSheet(quotationSheet);
  };

  // 處理PDF下載
  const handleDownloadPdf = async () => {
    try {
      setIsGeneratingPdf(true);

      // 動態導入 @react-pdf/renderer 組件
      const { pdf } = await import("@react-pdf/renderer");
      const QuotationPDFInner = (
        await import("@/components/pdf/QuotationPDFInner")
      ).default;
      const { createElement } = await import("react");

      // 創建PDF元素
      const element = createElement(QuotationPDFInner, { itinerary }) as any;
      const blob = await pdf(element).toBlob();

      // 生成檔案名稱
      const formatDateForFilename = (dateString: string) => {
        const date = new Date(dateString);
        return date
          .toLocaleDateString("zh-TW", {
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
          })
          .replace(/\//g, "");
      };

      const dateStr = formatDateForFilename(itinerary.departureDate);
      const name = itinerary.name.replace(/[<>:"/\\|?*]/g, "_");
      const filename = `報價單_${name}_${dateStr}.pdf`;

      // 下載檔案
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast({
        title: "PDF 下載成功",
        description: "報價單已成功下載",
        status: "success",
        duration: 3000,
        isClosable: true,
      });
    } catch (error) {
      console.error("PDF 生成失敗:", error);
      toast({
        title: "PDF 下載失敗",
        description: "生成 PDF 時發生錯誤，請稍後再試",
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  // 檢查報價單是否已編輯（使用 hook 中的邏輯）
  const hasQuotationSheet = hasQuotationSheetContent(itinerary.quotationSheet);

  // 檢查是否需要顯示公開警告（使用 hook 中的邏輯）
  const shouldShowPublicWarning = shouldShowQuotationPublicWarning(
    itinerary.quotationType,
    itinerary.orderStatus,
  );

  // 生成出發日期和天數的顯示文字
  const generateTripInfo = () => {
    const departureDate = new Date(itinerary.departureDate);
    const month = departureDate.getMonth() + 1;
    const day = departureDate.getDate();
    const nights = itinerary.duration - 1;
    return `${month}/${day}出發${itinerary.duration}天${nights}夜`;
  };

  // 生成人數和價格的顯示文字
  const generatePriceInfo = () => {
    const price = itinerary.sellingPrice || 79900;
    return `${itinerary.numberOfTravelers}人以上NT$${price.toLocaleString()}每位`;
  };

  return (
    <>
      {/* 報價單 */}
      <Card
        variant="outline"
        borderRadius="lg"
        bg={cardBg}
        borderColor={borderColor}
      >
        <CardHeader>
          <HStack spacing={3} justify="space-between">
            <HStack spacing={3}>
              <Icon as={FaFileInvoiceDollar} color="purple.500" />
              <Text fontSize="lg" fontWeight="bold">
                報價單
              </Text>
            </HStack>
            <HStack spacing={2}>
              {hasQuotationSheet && itinerary.orderStatus !== "draft" && (
                <>
                  <Button
                    size="sm"
                    colorScheme="purple"
                    variant="outline"
                    leftIcon={<Icon as={FaEye} />}
                    as="a"
                    href={`/view-itinerary-quotation/${itinerary.documentId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    _hover={{ textDecoration: "none" }}
                  >
                    檢視報價單
                  </Button>
                  <Button
                    size="sm"
                    colorScheme="red"
                    variant="outline"
                    leftIcon={<Icon as={FaFilePdf} />}
                    onClick={handleDownloadPdf}
                    isLoading={isGeneratingPdf}
                    loadingText="生成中..."
                  >
                    下載PDF
                  </Button>
                </>
              )}
              <Button
                size="sm"
                colorScheme="purple"
                leftIcon={<Icon as={FaEdit} />}
                onClick={onOpen}
                isDisabled={disabled}
              >
                編輯報價單
              </Button>
            </HStack>
          </HStack>
        </CardHeader>
        <CardBody>
          <VStack spacing={4} align="stretch">
            <HStack justify="space-between">
              <Text fontWeight="bold">編輯狀態：</Text>
              <HStack>
                <Icon
                  as={hasQuotationSheet ? FaCheckCircle : FaExclamationTriangle}
                  color={hasQuotationSheet ? "green.500" : "orange.500"}
                />
                <Text
                  color={hasQuotationSheet ? "green.500" : "orange.500"}
                  fontWeight="bold"
                >
                  {hasQuotationSheet ? "已編輯" : "尚未編輯"}
                </Text>
              </HStack>
            </HStack>

            {hasQuotationSheet && (
              <>
                <HStack justify="space-between">
                  <Text fontWeight="bold">出發日期和天數：</Text>
                  <Text>{generateTripInfo()}</Text>
                </HStack>
                <HStack justify="space-between">
                  <Text fontWeight="bold">人數和價格：</Text>
                  <Text fontWeight="bold" color="purple.600">
                    {generatePriceInfo()}
                  </Text>
                </HStack>
                <VStack align="stretch" spacing={2}>
                  <Text fontWeight="bold">已設定內容：</Text>
                  <VStack align="stretch" spacing={1} pl={4}>
                    {itinerary.quotationSheet?.miniTourInfo?.trim() && (
                      <HStack>
                        <Icon
                          as={FaCheckCircle}
                          color="purple.500"
                          boxSize={3}
                        />
                        <Text fontSize="sm" color="gray.600">
                          小團參團須知&報名流程
                        </Text>
                      </HStack>
                    )}
                    {itinerary.quotationSheet?.costInclusions?.trim() && (
                      <HStack>
                        <Icon
                          as={FaCheckCircle}
                          color="purple.500"
                          boxSize={3}
                        />
                        <Text fontSize="sm" color="gray.600">
                          行程費用包含
                        </Text>
                      </HStack>
                    )}
                    {itinerary.quotationSheet?.costExclusions?.trim() && (
                      <HStack>
                        <Icon
                          as={FaCheckCircle}
                          color="purple.500"
                          boxSize={3}
                        />
                        <Text fontSize="sm" color="gray.600">
                          行程費用不包含
                        </Text>
                      </HStack>
                    )}
                    {itinerary.quotationSheet?.priceNotes?.trim() && (
                      <HStack>
                        <Icon
                          as={FaCheckCircle}
                          color="purple.500"
                          boxSize={3}
                        />
                        <Text fontSize="sm" color="gray.600">
                          價格備註
                        </Text>
                      </HStack>
                    )}
                    {itinerary.quotationSheet?.accommodationNotes?.trim() && (
                      <HStack>
                        <Icon
                          as={FaCheckCircle}
                          color="purple.500"
                          boxSize={3}
                        />
                        <Text fontSize="sm" color="gray.600">
                          住宿備註
                        </Text>
                      </HStack>
                    )}
                  </VStack>
                </VStack>
              </>
            )}

            {!hasQuotationSheet && (
              <Alert status="info" borderRadius="md" bg="blue.50">
                <AlertIcon />
                <Text fontSize="sm">
                  請點擊「編輯報價單」按鈕來填寫小團參團須知、費用包含和不包含等重要資料。
                </Text>
              </Alert>
            )}

            {/* 直客報價公開顯示提示 */}
            {hasQuotationSheet && shouldShowPublicWarning && (
              <Alert
                status="warning"
                borderRadius="md"
                bg="orange.50"
                borderColor="orange.200"
                borderWidth="1px"
              >
                <AlertIcon />
                <Box>
                  <HStack spacing={2} mb={1}>
                    <Icon as={FaGlobe} color="orange.500" boxSize={4} />
                    <Text fontSize="sm" fontWeight="bold" color="orange.700">
                      報價資訊公開顯示中
                    </Text>
                  </HStack>
                  <Text fontSize="sm" color="orange.600">
                    由於此行程為「直客報價」且已發布，報價單內容將在公開頁面中直接顯示給客戶。
                    請確認所有資訊都是最新且正確的內容。
                  </Text>
                </Box>
              </Alert>
            )}
          </VStack>
        </CardBody>
      </Card>

      {/* 報價單編輯 Modal */}
      <QuotationSheetModal
        isOpen={isOpen}
        onClose={onClose}
        itinerary={itinerary}
        onUpdate={handleSaveQuotationSheet}
      />
    </>
  );
}
