/**
 * 行程展示頁面響應式設計配置
 * View Itinerary Page Responsive Design Configuration
 */

// Chakra UI 響應式斷點
export const ITINERARY_BREAKPOINTS = {
  base: "0px", // 手機
  sm: "480px", // 小手機
  md: "768px", // 平板
  lg: "992px", // 桌面
  xl: "1280px", // 大桌面
  "2xl": "1536px", // 超大桌面
} as const;

// 字體大小響應式配置
export const ITINERARY_FONT_SIZES = {
  // 主標題字體大小 (行程名稱)
  heroTitle: {
    base: "hero-sm", // 28px
    md: "hero-md", // 36px
    lg: "hero-lg", // 48px
    xl: "hero-xl", // 60px
  },

  // 副標題字體大小 (行程副標題)
  heroSubtitle: {
    base: "subtitle-sm", // 18px
    md: "subtitle-md", // 20px
    lg: "subtitle-lg", // 24px
  },

  // 區塊標題 (景點參觀、感謝頁標題等)
  sectionTitle: {
    base: "lg", // 18px
    md: "xl", // 20px
    lg: "2xl", // 24px
  },

  // 日期標題 (DAY 1, DAY 2...)
  dayTitle: {
    base: "2xl", // 24px
    md: "3xl", // 30px
    lg: "4xl", // 36px
  },

  // 內容文字 (描述、餐食、住宿等)
  contentText: {
    base: "sm", // 14px
    md: "md", // 16px
    lg: "md", // 16px
  },

  // 小文字 (提示、標籤、導航等)
  smallText: {
    base: "xs", // 12px
    md: "sm", // 14px
    lg: "sm", // 14px
  },
} as const;

// 間距響應式配置
export const ITINERARY_SPACING = {
  // 容器內距
  containerPadding: {
    base: 4, // 16px
    md: 6, // 24px
    lg: 8, // 32px
  },

  // 區塊間距 (大區塊之間)
  sectionSpacing: {
    base: 2, // 8px
    md: 4, // 16px
    lg: 6, // 24px
  },

  // 元素間距 (小元素之間)
  elementSpacing: {
    base: 2, // 8px
    md: 3, // 12px
    lg: 4, // 16px
  },

  // 卡片內距
  cardPadding: {
    base: 4, // 16px
    md: 5, // 20px
    lg: 6, // 24px
  },
} as const;

// 組件尺寸響應式配置
export const ITINERARY_COMPONENTS = {
  // 景點卡片尺寸
  attractionCard: {
    width: {
      base: "120px", // 手機: 大幅縮小，節省更多空間
      md: "180px", // 平板: 中等
      lg: "200px", // 桌面: 較寬
    },
    height: {
      base: "160px", // 手機: 大幅縮小，確保餐食住宿可見
      md: "270px", // 平板: 中等
      lg: "300px", // 桌面: 較高
    },
    borderRadius: {
      base: "15px", // 手機: 較小圓角
      md: "18px", // 平板: 中等圓角
      lg: "20px", // 桌面: 較大圓角
    },
    border: {
      base: "2px solid", // 手機: 較細邊框
      md: "3px solid", // 平板: 中等邊框
      lg: "4px solid", // 桌面: 較粗邊框
    },
  },

  // 資訊卡片 (出發日期、天數、人數)
  infoCard: {
    minWidth: {
      base: "140px", // 手機: 較窄
      md: "180px", // 平板: 中等
      lg: "200px", // 桌面: 較寬
    },
    padding: {
      base: 4, // 16px
      md: 5, // 20px
      lg: 6, // 24px
    },
  },

  // 圖標大小
  iconSizes: {
    small: {
      base: 4, // 16px - 餐食、住宿圖標
      md: 5, // 20px
      lg: 6, // 24px
    },
    medium: {
      base: 6, // 24px - 景點圖標、向下箭頭
      md: 8, // 32px
      lg: 10, // 40px
    },
    large: {
      base: 8, // 32px - 資訊卡片圖標
      md: 10, // 40px
      lg: 12, // 48px
    },
  },

  // 導航點
  navigationDot: {
    size: {
      base: 2, // 8px
      md: 3, // 12px
      lg: 3, // 12px
    },
    spacing: {
      base: 1, // 4px
      md: 2, // 8px
      lg: 2, // 8px
    },
  },
} as const;

// 佈局響應式配置
export const ITINERARY_LAYOUT = {
  // 容器最大寬度
  containerMaxWidth: {
    base: "container.sm",
    md: "container.md",
    lg: "container.lg",
    xl: "container.xl",
  },

  // 景點展示方向
  attractionDirection: {
    base: "column", // 手機: 垂直排列
    md: "row", // 平板: 水平排列
    lg: "row", // 桌面: 水平排列
  },

  // 投影片導航顯示
  navigationDisplay: {
    desktop: { base: "none", md: "block" }, // 桌面版導航
    mobile: { base: "block", md: "none" }, // 手機版導航
  },
} as const;

// 動畫和過渡效果
export const ITINERARY_ANIMATIONS = {
  // 彈跳動畫 (向下箭頭)
  bounce: "bounce 2s infinite",

  // 過渡效果
  transitions: {
    default: "all 0.2s",
    smooth: "all 0.3s",
    hover: "all 0.2s ease-in-out",
  },

  // Hover 效果
  hoverEffects: {
    scale: { transform: "scale(1.2)" },
    moveUp: { transform: "translateY(-5px)" },
    navigationDot: { transform: "scale(1.2)" },
  },
} as const;

// 顏色配置 (針對行程頁面)
export const ITINERARY_COLORS = {
  // 每日漸層背景色
  dailyGradients: [
    "linear(135deg, blue.500 0%, purple.600 100%)", // 第1天：藍紫
    "linear(135deg, green.500 0%, teal.600 100%)", // 第2天：綠青
    "linear(135deg, orange.500 0%, red.600 100%)", // 第3天：橙紅
    "linear(135deg, purple.500 0%, pink.600 100%)", // 第4天：紫粉
    "linear(135deg, teal.500 0%, blue.600 100%)", // 第5天：青藍
    "linear(135deg, pink.500 0%, purple.600 100%)", // 第6天：粉紫
    "linear(135deg, yellow.500 0%, orange.600 100%)", // 第7天：黃橙
    "linear(135deg, indigo.500 0%, purple.600 100%)", // 第8天：靛紫
  ],

  // 透明度配置
  alpha: {
    overlay: "whiteAlpha.200",
    text: "whiteAlpha.900",
    border: "whiteAlpha.300",
    background: "whiteAlpha.800",
  },
} as const;

// 整合的響應式樣式配置
export const ITINERARY_RESPONSIVE_STYLES = {
  fontSizes: ITINERARY_FONT_SIZES,
  spacing: ITINERARY_SPACING,
  components: ITINERARY_COMPONENTS,
  layout: ITINERARY_LAYOUT,
  animations: ITINERARY_ANIMATIONS,
  colors: ITINERARY_COLORS,
} as const;

// 輔助函數
export const getItineraryResponsiveStyles = () => ITINERARY_RESPONSIVE_STYLES;

// 獲取每日漸層背景色
export const getDailyGradient = (dayNumber: number) => {
  const gradients = ITINERARY_COLORS.dailyGradients;
  return gradients[(dayNumber - 1) % gradients.length];
};

// 獲取響應式字體大小
export const getResponsiveFontSize = (
  sizeKey: keyof typeof ITINERARY_FONT_SIZES,
) => {
  return ITINERARY_FONT_SIZES[sizeKey];
};

// 獲取響應式間距
export const getResponsiveSpacing = (
  spacingKey: keyof typeof ITINERARY_SPACING,
) => {
  return ITINERARY_SPACING[spacingKey];
};

// 獲取響應式組件配置
export const getResponsiveComponent = (
  componentKey: keyof typeof ITINERARY_COMPONENTS,
) => {
  return ITINERARY_COMPONENTS[componentKey];
};

// 類型定義
export type ItineraryFontSizeKeys = keyof typeof ITINERARY_FONT_SIZES;
export type ItinerarySpacingKeys = keyof typeof ITINERARY_SPACING;
export type ItineraryComponentKeys = keyof typeof ITINERARY_COMPONENTS;
export type ItineraryIconSizeType = "small" | "medium" | "large";

// 預設匯出
export default ITINERARY_RESPONSIVE_STYLES;
