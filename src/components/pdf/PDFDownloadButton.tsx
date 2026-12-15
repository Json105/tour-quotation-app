"use client";

import React, { useState } from "react";
import { Box, IconButton, Tooltip, useToast, Spinner } from "@chakra-ui/react";
import { FaFilePdf } from "react-icons/fa";
import { Itinerary } from "@/types/models/itinerary";

interface PDFDownloadButtonProps {
  itinerary: Itinerary;
  type: "quotation" | "confirmation";
  position?: {
    bottom?: number;
    right?: number;
  };
}

export const PDFDownloadButton: React.FC<PDFDownloadButtonProps> = ({
  itinerary,
  type,
  position = { bottom: 30, right: 30 },
}) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const toast = useToast();

  // 格式化日期為檔案名稱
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

  // 生成檔案名稱
  const generateFilename = () => {
    const dateStr = formatDateForFilename(itinerary.departureDate);
    const typeStr = type === "quotation" ? "報價單" : "確認單";
    const name = itinerary.name.replace(/[<>:"/\\|?*]/g, "_"); // 移除不允許的檔案名稱字元
    return `${typeStr}_${name}_${dateStr}.pdf`;
  };

  // 下載 PDF
  const handleDownload = async () => {
    try {
      setIsGenerating(true);

      // 動態導入 @react-pdf/renderer 組件
      const { pdf } = await import("@react-pdf/renderer");

      // 動態導入 PDF 組件
      if (type === "quotation") {
        const QuotationPDFInner = (await import("./QuotationPDFInner")).default;
        const { createElement } = await import("react");
        const element = createElement(QuotationPDFInner, { itinerary }) as any;
        const blob = await pdf(element).toBlob();
        downloadBlob(blob, generateFilename());
      } else {
        const ConfirmationSheetPDFInner = (
          await import("./ConfirmationSheetPDFInner")
        ).default;
        const { createElement } = await import("react");
        const element = createElement(ConfirmationSheetPDFInner, {
          itinerary,
        }) as any;
        const blob = await pdf(element).toBlob();
        downloadBlob(blob, generateFilename());
      }

      toast({
        title: "PDF 下載成功",
        description: `${type === "quotation" ? "報價單" : "確認單"}已成功下載`,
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
      setIsGenerating(false);
    }
  };

  // 下載 Blob 檔案
  const downloadBlob = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;

    // 觸發下載
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // 清理資源
    URL.revokeObjectURL(url);
  };

  return (
    <Box
      position="fixed"
      bottom={`${position.bottom}px`}
      right={`${position.right}px`}
      zIndex={1000}
    >
      <Tooltip
        label={`下載${type === "quotation" ? "報價單" : "確認單"} PDF`}
        placement="left"
        hasArrow
      >
        <IconButton
          aria-label={`下載${type === "quotation" ? "報價單" : "確認單"} PDF`}
          icon={isGenerating ? <Spinner size="sm" /> : <FaFilePdf />}
          colorScheme="red"
          size="lg"
          borderRadius="full"
          shadow="lg"
          onClick={handleDownload}
          isDisabled={isGenerating}
          _hover={{
            transform: "scale(1.1)",
            shadow: "xl",
          }}
          transition="all 0.2s"
        />
      </Tooltip>
    </Box>
  );
};
