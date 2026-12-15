import { useMemo } from "react";
import { FaCoffee, FaUtensils } from "react-icons/fa";
import { Itinerary } from "@/types/models/itinerary";
import {
  formatDate,
  formatDateSimple,
  formatFlightDate,
  formatFlightTime,
  formatFlightDateTime,
  formatDepartureDate,
  getReturnDate,
} from "@/lib/dateFormatters";

// Custom hook for itinerary-related utility functions
export function useItinerary() {
  // 取得景點圖片 - 優先使用景點自己的圖片，否則使用 Unsplash 範例圖片
  const getAttractionImage = useMemo(
    () =>
      (attraction: any, index: number = 0) => {
        // 如果景點有自己的圖片且不為空，使用第一張圖片
        if (
          attraction?.images &&
          Array.isArray(attraction.images) &&
          attraction.images.length > 0 &&
          attraction.images[0]?.url
        ) {
          const baseUrl = process.env.NEXT_PUBLIC_STRAPI_MEDIA_URL || "";
          return `${baseUrl}${attraction.images[0].url}`;
        }

        // 如果沒有圖片，使用 Unsplash 的風景景點圖片作為備用
        const landscapePhotos = [
          "photo-1506905925346-21bda4d32df4", // 山景
          "photo-1441974231531-c6227db76b6e", // 森林
          "photo-1439066615861-d1af74d74000", // 湖泊
          "photo-1469474968028-56623f02e42e", // 自然風景
          "photo-1464822759844-d150baef493e", // 山脈
          "photo-1507525428034-b723cf961d3e", // 海岸
          "photo-1472214103451-9374bd1c798e", // 田園
          "photo-1449824913935-59a10b8d2000", // 城市景觀
          "photo-1518837695005-2083093ee35b", // 古建築
          "photo-1416879595882-3373a0480b5b", // 花園
          "photo-1506905925346-21bda4d32df4", // 瀑布
          "photo-1501594907352-04cda38ebc29", // 櫻花
          "photo-1493976040374-85c8e12f0c0e", // 神社
          "photo-1528164344705-47542687000d", // 日式庭園
          "photo-1545569341-9eb8b30979d9", // 竹林
        ];

        // 安全地取得景點名稱，如果沒有名稱則使用預設值
        const attractionName = attraction?.name || "default";

        // 根據景點名稱和索引選擇圖片，確保同一行程中的圖片有變化
        const photoIndex =
          (attractionName.length + index) % landscapePhotos.length;
        const photoId = landscapePhotos[photoIndex];

        // 使用 Unsplash 的直接圖片 URL，指定大尺寸和裁切方式
        return `https://images.unsplash.com/${photoId}?w=800&h=450&fit=crop&crop=center&auto=format&q=80`;
      },
    [],
  );

  // 智慧判斷餐食時間
  const getMealTimeLabel = useMemo(
    () => (mealName: string, index: number) => {
      const name = mealName.toLowerCase();
      if (name.includes("早") || name.includes("breakfast")) return "早餐";
      if (name.includes("午") || name.includes("lunch")) return "午餐";
      if (name.includes("晚") || name.includes("dinner")) return "晚餐";
      const mealTypes = ["早餐", "午餐", "晚餐"];
      return mealTypes[index % 3];
    },
    [],
  );

  // 取得餐食圖標
  const getMealIcon = useMemo(
    () => (period: string) => {
      if (period === "早餐") return FaCoffee;
      return FaUtensils;
    },
    [],
  );

  // 取得餐食顏色主題
  const getMealColorScheme = useMemo(
    () => (period: string) => {
      if (period === "早餐") return "yellow";
      if (period === "午餐") return "green";
      return "purple";
    },
    [],
  );

  // 檢查行程是否已發布（可公開檢視）
  const isItineraryPublished = useMemo(
    () => (orderStatus: string) => {
      return (
        orderStatus === "published" ||
        orderStatus === "booked" ||
        orderStatus === "closed"
      );
    },
    [],
  );

  // 檢查是否可以編輯確認單
  const canEditConfirmationSheet = useMemo(
    () => (orderStatus: string) => {
      return isItineraryPublished(orderStatus);
    },
    [isItineraryPublished],
  );

  // 檢查行程狀態是否為草稿
  const isItineraryDraft = useMemo(
    () => (orderStatus: string) => {
      return orderStatus === "draft";
    },
    [],
  );

  // 檢查行程是否已結案
  const isItineraryClosed = useMemo(
    () => (orderStatus: string) => {
      return orderStatus === "closed";
    },
    [],
  );

  // 檢查編輯功能是否應該被禁用（已下定或已結案狀態）
  const isEditingDisabled = useMemo(
    () => (orderStatus: string) => {
      return orderStatus === "booked" || orderStatus === "closed";
    },
    [],
  );

  // 取得狀態顯示文字
  const getOrderStatusText = useMemo(
    () => (orderStatus: string) => {
      const statusMap = {
        draft: "草稿",
        published: "已發布",
        booked: "已下訂",
        closed: "已結案",
      };
      return statusMap[orderStatus as keyof typeof statusMap] || orderStatus;
    },
    [],
  );

  // 取得報價類型顯示文字
  const getQuotationTypeText = useMemo(
    () => (quotationType: string) => {
      const typeMap = {
        direct: "直客報價",
        wholesale: "同業報價",
      };
      return typeMap[quotationType as keyof typeof typeMap] || quotationType;
    },
    [],
  );

  // 檢查是否應該顯示報價資訊（直客報價且有設定售價才顯示）
  const shouldShowQuotationInfo = useMemo(
    () => (quotationType: string, sellingPrice?: number) => {
      return (
        quotationType === "direct" && sellingPrice != null && sellingPrice > 0
      );
    },
    [],
  );

  // 檢查是否為直客報價且已發布（用於顯示公開提示）
  const isDirectQuotationPublished = useMemo(
    () => (quotationType: string, orderStatus: string) => {
      return quotationType === "direct" && isItineraryPublished(orderStatus);
    },
    [isItineraryPublished],
  );

  // 檢查報價單是否已編輯（用於檢查是否有報價內容）
  const hasQuotationSheetContent = useMemo(
    () => (quotationSheet: any) => {
      if (!quotationSheet) return false;
      return !!(
        quotationSheet.miniTourInfo?.trim() ||
        quotationSheet.costInclusions?.trim() ||
        quotationSheet.costExclusions?.trim() ||
        quotationSheet.priceNotes?.trim() ||
        quotationSheet.accommodationNotes?.trim()
      );
    },
    [],
  );

  // 檢查是否需要顯示報價公開警告
  const shouldShowQuotationPublicWarning = useMemo(
    () => (quotationType: string, orderStatus: string) => {
      return isDirectQuotationPublished(quotationType, orderStatus);
    },
    [isDirectQuotationPublished],
  );

  // 格式化交通資訊 - 從 transportationDetails 生成交通資訊文字
  const formatTransportationInfo = useMemo(
    () => (transportationDetails: any[]) => {
      if (!transportationDetails || transportationDetails.length === 0) {
        return "專車接送*1";
      }

      // 統計相同車型的數量
      const vehicleCount: { [key: string]: number } = {};

      transportationDetails.forEach((transport) => {
        const vehicleName = transport.displayName || transport.name || "專車";
        vehicleCount[vehicleName] = (vehicleCount[vehicleName] || 0) + 1;
      });

      // 將統計結果轉換為顯示格式
      return Object.entries(vehicleCount)
        .map(([vehicleName, count]) => `${vehicleName}*${count}`)
        .join(" + ");
    },
    [],
  );

  // 檢查是否可以刪除行程（僅草稿狀態可刪除）
  const canDeleteItinerary = useMemo(
    () => (orderStatus: string) => {
      return orderStatus === "draft";
    },
    [],
  );

  // 儲存按鈕狀態型別定義
  interface SaveButtonState {
    isDisabled: boolean;
    reason: "loading" | "closed" | "no_changes" | "can_save";
    tooltip: string | null;
    showButton: boolean;
    colorScheme?: string;
  }

  // 檢查儲存按鈕的完整狀態
  const getSaveButtonState = useMemo(
    () =>
      (
        isDirty: boolean,
        isLoading: boolean,
        orderStatus: string,
      ): SaveButtonState => {
        // 1. 正在載入中 - 禁用但顯示
        if (isLoading) {
          return {
            isDisabled: true,
            reason: "loading",
            tooltip: null,
            showButton: true,
            colorScheme: "blue",
          };
        }

        // 2. 行程已結案 - 隱藏按鈕（由 Alert 組件取代）
        if (isItineraryClosed(orderStatus)) {
          return {
            isDisabled: true,
            reason: "closed",
            tooltip: null,
            showButton: false,
            colorScheme: "gray",
          };
        }

        // 3. 沒有未儲存的變更 - 禁用但不提示
        if (!isDirty) {
          return {
            isDisabled: true,
            reason: "no_changes",
            tooltip: null,
            showButton: true,
            colorScheme: "gray",
          };
        }

        // 4. 可以儲存 - 啟用
        return {
          isDisabled: false,
          reason: "can_save",
          tooltip: null,
          showButton: true,
          colorScheme: "blue",
        };
      },
    [isItineraryClosed],
  );

  return {
    getAttractionImage,
    formatDate,
    formatDateSimple,
    formatFlightDate,
    formatFlightTime,
    formatFlightDateTime,
    formatDepartureDate,
    getReturnDate,
    getMealTimeLabel,
    getMealIcon,
    getMealColorScheme,
    // 狀態確認相關函數
    isItineraryPublished,
    canEditConfirmationSheet,
    isItineraryDraft,
    isItineraryClosed,
    isEditingDisabled,
    getOrderStatusText,
    getQuotationTypeText,
    // 報價資訊相關函數
    shouldShowQuotationInfo,
    isDirectQuotationPublished,
    hasQuotationSheetContent,
    shouldShowQuotationPublicWarning,
    // 交通資訊格式化函數
    formatTransportationInfo,
    // 刪除權限相關函數
    canDeleteItinerary,
    // 儲存按鈕狀態相關函數
    getSaveButtonState,
  };
}
