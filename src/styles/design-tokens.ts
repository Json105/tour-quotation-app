// 設計令牌配置 - UI 設計相關的配色方案和視覺配置
export const DESIGN_TOKENS = {
  // 投影片背景漸層配置
  slideGradients: {
    // 色彩陣列，可以循環使用
    colors: [
      { from: "blue.500", to: "blue.600" }, // 藍色系 - 標題頁
      { from: "green.500", to: "teal.600" }, // 綠色系 - 第1天
      { from: "purple.500", to: "pink.600" }, // 紫粉色系 - 第2天
      { from: "orange.500", to: "red.600" }, // 橙紅色系 - 第3天
      { from: "cyan.500", to: "blue.600" }, // 青藍色系 - 第4天
      { from: "pink.500", to: "purple.600" }, // 粉紫色系 - 第5天
      { from: "yellow.500", to: "orange.600" }, // 黃橙色系 - 第6天
      { from: "blue.700", to: "purple.600" }, // 靛紫色系 - 第7天
      { from: "teal.500", to: "green.600" }, // 青綠色系 - 第8天
      { from: "red.500", to: "pink.600" }, // 紅粉色系 - 第9天
      { from: "blue.600", to: "blue.800" }, // 深藍色系 - 第10天
      { from: "purple.600", to: "pink.700" }, // 深紫色系 - 感謝頁
    ],
    // 特殊頁面色彩
    special: {
      title: { from: "blue.500", to: "blue.600" },
      quotation: { from: "pink.500", to: "blue.500" },
      thanks: { from: "purple.500", to: "pink.500" },
    },
  },

  // 快速資訊配置
  quickInfo: {
    items: {
      duration: {
        label: "行程天數",
        icon: "FaClock",
        color: "green.500",
        unit: "天",
      },
      travelers: {
        label: "旅客人數",
        icon: "FaUsers",
        color: "purple.500",
        unit: "人",
      },
      contact: {
        label: "聯絡人",
        icon: "FaUser",
        color: "orange.500",
        unit: "",
      },
    },
  },

  // 側邊欄導航項目配置
  sidebar: {
    navigationItems: {
      settings: {
        id: "settings",
        label: "基本設定",
        icon: "FaCog",
        color: "teal",
        iconColor: "teal.500",
      },
      flights: {
        id: "flights",
        label: "航班資訊",
        icon: "FaPlane",
        color: "teal",
        iconColor: "teal.500",
      },
      itinerary: {
        id: "itinerary",
        label: "行程安排",
        icon: "FaClock",
        color: "teal",
        iconColor: "teal.500",
      },
      transportation: {
        id: "transportation",
        label: "交通規劃",
        icon: "FaCarSide",
        color: "teal",
        iconColor: "teal.500",
      },
      cost: {
        id: "cost",
        label: "成本分析",
        icon: "FaChartLine",
        color: "red",
        iconColor: "red.500",
      },
      publish: {
        id: "publish",
        label: "發布管理",
        icon: "FaCheckCircle",
        color: "green",
        iconColor: "green.500",
      },
    },
  },
};

// 投影片漸層配置 - 輔助函數
export const getSlideGradient = (
  slideIndex: number,
  slideType?: "title" | "quotation" | "thanks",
) => {
  const slideConfig = DESIGN_TOKENS.slideGradients;

  // 如果指定了特殊頁面類型，使用特殊色彩
  if (slideType && slideConfig.special[slideType]) {
    const colors = slideConfig.special[slideType];
    return `linear(135deg, ${colors.from} 0%, ${colors.to} 100%)`;
  }

  // 使用循環色彩陣列
  const colors = slideConfig.colors;

  // 使用模運算實現循環
  const colorIndex = slideIndex % colors.length;
  const selectedColors = colors[colorIndex];

  return `linear(135deg, ${selectedColors.from} 0%, ${selectedColors.to} 100%)`;
};

// 側邊欄導航項目配置 - 輔助函數
export const getSidebarNavigationItems = () => {
  return Object.values(DESIGN_TOKENS.sidebar.navigationItems);
};

// 獲取特定導航項目配置
export const getSidebarNavigationItemConfig = (itemId: string) => {
  return (
    DESIGN_TOKENS.sidebar.navigationItems[
      itemId as keyof typeof DESIGN_TOKENS.sidebar.navigationItems
    ] || null
  );
};

// 快速資訊配置 - 輔助函數
export const getQuickInfoItems = () => {
  return DESIGN_TOKENS.quickInfo.items;
};

export const getQuickInfoItemConfig = (itemKey: string) => {
  return (
    DESIGN_TOKENS.quickInfo.items[
      itemKey as keyof typeof DESIGN_TOKENS.quickInfo.items
    ] || null
  );
};

// 類型定義
export type SidebarNavigationItemType =
  | "settings"
  | "flights"
  | "itinerary"
  | "transportation"
  | "cost"
  | "publish";

export type QuickInfoItemType = "duration" | "travelers" | "contact";

export type SlideGradientType = "title" | "quotation" | "thanks";

export type IconSizeType = "small" | "medium" | "large";

// 常數導出
export const SIDEBAR_NAVIGATION_ITEMS: Record<
  SidebarNavigationItemType,
  string
> = {
  settings: "基本設定",
  flights: "航班資訊",
  itinerary: "行程安排",
  transportation: "交通規劃",
  cost: "成本分析",
  publish: "發布管理",
};

export const SLIDE_GRADIENT_TYPES = {
  title: "標題頁",
  quotation: "報價頁",
  thanks: "感謝頁",
} as const;

// 獲取標題的輔助函數
export const getSectionTitle = (
  sectionId: SidebarNavigationItemType,
): string => {
  return SIDEBAR_NAVIGATION_ITEMS[sectionId] || sectionId;
};
