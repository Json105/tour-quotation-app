// 統一導出所有樣式相關內容
// 這個檔案作為樣式系統的單一入口點

// 核心 Chakra UI 主題
export { theme } from "./theme";

// 設計令牌 (投影片漸層、快速資訊、側邊欄等)
export {
  DESIGN_TOKENS,
  getSlideGradient,
  getSidebarNavigationItems,
  getSidebarNavigationItemConfig,
  getQuickInfoItems,
  getQuickInfoItemConfig,
  getSectionTitle,
  SIDEBAR_NAVIGATION_ITEMS,
  SLIDE_GRADIENT_TYPES,
} from "./design-tokens";

// 業務配置 (狀態、行程項目、交通等)
export {
  BUSINESS_CONFIG,
  getOrderStatusConfig,
  getQuotationTypeConfig,
  getOrderStatusChipConfig,
  getQuotationTypeChipConfig,
  getOrderStatusOptions,
  getQuotationTypeOptions,
  getItineraryItemConfig,
  getItineraryItemColorScheme,
  getTransportationCostItemConfig,
  ITINERARY_ITEM_LABELS,
  TRANSPORTATION_COST_ITEMS,
} from "./business-config";

// 圖標系統
export {
  iconMap,
  itineraryIconMap,
  getIconComponent,
  getItineraryItemIcon,
  getOrderStatusConfigWithIcon,
  getQuotationTypeConfigWithIcon,
  getSectionIconAndColor,
} from "./icon-system";

// 類型定義導出
export type {
  // 設計令牌類型
  SidebarNavigationItemType,
  QuickInfoItemType,
  SlideGradientType,
  IconSizeType,
} from "./design-tokens";

export type {
  // 業務配置類型
  OrderStatusType,
  QuotationTypeType,
  ItineraryItemType,
  TransportationCostItemType,
} from "./business-config";
