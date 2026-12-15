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
  FaFileAlt,
  FaEye,
  FaFilePdf,
} from "react-icons/fa";
import { Itinerary, ConfirmationSheet } from "@/types/models/itinerary";
import ConfirmationSheetModal from "./ConfirmationSheetModal";

interface ConfirmationSheetCardProps {
  itinerary: Itinerary;
  onUpdateConfirmationSheet: (confirmationSheet: ConfirmationSheet) => void;
  disabled?: boolean;
}

export default function ConfirmationSheetCard({
  itinerary,
  onUpdateConfirmationSheet,
  disabled = false,
}: ConfirmationSheetCardProps) {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const toast = useToast();
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  // 主題色彩配置
  const cardBg = useColorModeValue("white", "gray.800");
  const borderColor = useColorModeValue("gray.200", "gray.700");

  // 處理確認單儲存
  const handleSaveConfirmationSheet = (
    confirmationSheet: ConfirmationSheet,
  ) => {
    onUpdateConfirmationSheet(confirmationSheet);
  };

  // 處理PDF下載
  const handleDownloadPdf = async () => {
    try {
      setIsGeneratingPdf(true);

      // 動態導入 @react-pdf/renderer 組件
      const { pdf } = await import("@react-pdf/renderer");
      const ConfirmationSheetPDFInner = (
        await import("@/components/pdf/ConfirmationSheetPDFInner")
      ).default;
      const { createElement } = await import("react");

      // 創建PDF元素
      const element = createElement(ConfirmationSheetPDFInner, {
        itinerary,
      }) as any;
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
      const filename = `確認單_${name}_${dateStr}.pdf`;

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
        description: "確認單已成功下載",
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

  // 檢查確認單是否已編輯
  const hasConfirmationSheet =
    itinerary.confirmationSheet &&
    (itinerary.confirmationSheet.orderNumber ||
      itinerary.confirmationSheet.groupNumber ||
      itinerary.confirmationSheet.reportTime ||
      itinerary.confirmationSheet.reportLocation ||
      itinerary.confirmationSheet.localContact ||
      itinerary.confirmationSheet.destinationContact ||
      itinerary.confirmationSheet.notes ||
      itinerary.confirmationSheet.transportationInfo ||
      itinerary.confirmationSheet.importantNotes);

  return (
    <>
      {/* 行程確認單 */}
      <Card
        variant="outline"
        borderRadius="lg"
        bg={cardBg}
        borderColor={borderColor}
      >
        <CardHeader>
          <HStack spacing={3} justify="space-between">
            <HStack spacing={3}>
              <Icon as={FaFileAlt} color="purple.500" />
              <Text fontSize="lg" fontWeight="bold">
                行程確認單
              </Text>
            </HStack>
            <HStack spacing={2}>
              {hasConfirmationSheet && itinerary.orderStatus !== "draft" && (
                <>
                  <Button
                    size="sm"
                    colorScheme="purple"
                    variant="outline"
                    leftIcon={<Icon as={FaEye} />}
                    as="a"
                    href={`/view-itinerary-confirmation-sheet/${itinerary.documentId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    _hover={{ textDecoration: "none" }}
                  >
                    檢視確認單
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
                編輯確認單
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
                  as={
                    hasConfirmationSheet ? FaCheckCircle : FaExclamationTriangle
                  }
                  color={hasConfirmationSheet ? "green.500" : "orange.500"}
                />
                <Text
                  color={hasConfirmationSheet ? "green.500" : "orange.500"}
                  fontWeight="bold"
                >
                  {hasConfirmationSheet ? "已編輯" : "尚未編輯"}
                </Text>
              </HStack>
            </HStack>

            {hasConfirmationSheet && (
              <>
                <HStack justify="space-between">
                  <Text fontWeight="bold">訂單編號：</Text>
                  <Text>{itinerary.confirmationSheet?.orderNumber || "-"}</Text>
                </HStack>
                <HStack justify="space-between">
                  <Text fontWeight="bold">團號：</Text>
                  <Text>{itinerary.confirmationSheet?.groupNumber || "-"}</Text>
                </HStack>
                <HStack justify="space-between">
                  <Text fontWeight="bold">報到時間：</Text>
                  <Text>{itinerary.confirmationSheet?.reportTime || "-"}</Text>
                </HStack>
                <HStack justify="space-between">
                  <Text fontWeight="bold">報到地點：</Text>
                  <Text>
                    {itinerary.confirmationSheet?.reportLocation || "-"}
                  </Text>
                </HStack>
                <HStack justify="space-between">
                  <Text fontWeight="bold">台北聯絡人：</Text>
                  <Text>
                    {itinerary.confirmationSheet?.localContact || "-"}
                  </Text>
                </HStack>
                <HStack justify="space-between">
                  <Text fontWeight="bold">當地聯絡人：</Text>
                  <Text>
                    {itinerary.confirmationSheet?.destinationContact || "-"}
                  </Text>
                </HStack>
              </>
            )}

            {!hasConfirmationSheet && (
              <Alert status="info" borderRadius="md" bg="blue.50">
                <AlertIcon />
                <Text fontSize="sm">
                  請點擊「編輯確認單」按鈕來填寫行程確認單資訊，包含訂單編號、團號、報到資訊等重要資料。
                </Text>
              </Alert>
            )}
          </VStack>
        </CardBody>
      </Card>

      {/* 確認單編輯 Modal */}
      <ConfirmationSheetModal
        isOpen={isOpen}
        onClose={onClose}
        itinerary={itinerary}
        onUpdate={handleSaveConfirmationSheet}
      />
    </>
  );
}
