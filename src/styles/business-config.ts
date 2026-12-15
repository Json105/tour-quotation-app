// 業務配置 - 狀態、項目類型等業務邏輯相關配置
export const BUSINESS_CONFIG = {
  // 狀態標籤配置
  status: {
    orderStatus: {
      draft: {
        color: "gray",
        label: "草稿",
        icon: "FaEdit",
        variant: "solid",
        // Chip 樣式配置
        chip: {
          colorScheme: "gray",
          variant: "outline",
          bg: "gray.50",
          borderColor: "gray.200",
          color: "gray.700",
          _hover: {
            bg: "gray.100",
            borderColor: "gray.300",
            transform: "translateY(-2px)",
            shadow: "md",
          },
          _selected: {
            bg: "gray.500",
            borderColor: "gray.500",
            color: "white",
            _hover: {
              bg: "gray.600",
              borderColor: "gray.600",
            },
          },
        },
      },
      published: {
        color: "green",
        label: "已發布",
        icon: "FaCheckCircle",
        variant: "solid",
        // Chip 樣式配置
        chip: {
          colorScheme: "green",
          variant: "outline",
          bg: "green.50",
          borderColor: "green.200",
          color: "green.700",
          _hover: {
            bg: "green.100",
            borderColor: "green.300",
            transform: "translateY(-2px)",
            shadow: "md",
          },
          _selected: {
            bg: "green.500",
            borderColor: "green.500",
            color: "white",
            _hover: {
              bg: "green.600",
              borderColor: "green.600",
            },
          },
        },
      },
      booked: {
        color: "orange",
        label: "已下訂",
        icon: "FaClipboardList",
        variant: "solid",
        // Chip 樣式配置
        chip: {
          colorScheme: "orange",
          variant: "outline",
          bg: "orange.50",
          borderColor: "orange.200",
          color: "orange.700",
          _hover: {
            bg: "orange.100",
            borderColor: "orange.300",
            transform: "translateY(-2px)",
            shadow: "md",
          },
          _selected: {
            bg: "orange.500",
            borderColor: "orange.500",
            color: "white",
            _hover: {
              bg: "orange.600",
              borderColor: "orange.600",
            },
          },
        },
      },
      closed: {
        color: "red",
        label: "已結案",
        icon: "FaFlag",
        variant: "solid",
        // Chip 樣式配置
        chip: {
          colorScheme: "red",
          variant: "outline",
          bg: "red.50",
          borderColor: "red.200",
          color: "red.700",
          _hover: {
            bg: "red.100",
            borderColor: "red.300",
            transform: "translateY(-2px)",
            shadow: "md",
          },
          _selected: {
            bg: "red.500",
            borderColor: "red.500",
            color: "white",
            _hover: {
              bg: "red.600",
              borderColor: "red.600",
            },
          },
        },
      },
    },
    quotationType: {
      direct: {
        color: "blue",
        label: "直客報價",
        icon: "FaUser",
        variant: "outline",
        // Chip 樣式配置
        chip: {
          colorScheme: "blue",
          variant: "outline",
          bg: "blue.50",
          borderColor: "blue.200",
          color: "blue.700",
          _hover: {
            bg: "blue.100",
            borderColor: "blue.300",
            transform: "translateY(-2px)",
            shadow: "md",
          },
          _selected: {
            bg: "blue.500",
            borderColor: "blue.500",
            color: "white",
            _hover: {
              bg: "blue.600",
              borderColor: "blue.600",
            },
          },
        },
      },
      wholesale: {
        color: "purple",
        label: "同業報價",
        icon: "FaBuilding",
        variant: "outline",
        // Chip 樣式配置
        chip: {
          colorScheme: "purple",
          variant: "outline",
          bg: "purple.50",
          borderColor: "purple.200",
          color: "purple.700",
          _hover: {
            bg: "purple.100",
            borderColor: "purple.300",
            transform: "translateY(-2px)",
            shadow: "md",
          },
          _selected: {
            bg: "purple.500",
            borderColor: "purple.500",
            color: "white",
            _hover: {
              bg: "purple.600",
              borderColor: "purple.600",
            },
          },
        },
      },
    },
  },

  // 行程項目配色配置 (統一 ItineraryItemsPanel 和 CostPanel 的配色)
  itineraryItems: {
    attractions: {
      label: "景點",
      colorScheme: "green",
      icon: "FaMapMarkerAlt",
      iconColor: "green.500",
      iconBg: "green.100",
      textColor: "green.700",
      bgColor: "green.50",
      borderColor: "green.200",
    },
    meals: {
      label: "餐食",
      colorScheme: "orange",
      icon: "FaUtensils",
      iconColor: "orange.500",
      iconBg: "orange.100",
      textColor: "orange.700",
      bgColor: "orange.50",
      borderColor: "orange.200",
    },
    hotels: {
      label: "住宿",
      colorScheme: "purple",
      icon: "FaHotel",
      iconColor: "purple.500",
      iconBg: "purple.100",
      textColor: "purple.700",
      bgColor: "purple.50",
      borderColor: "purple.200",
    },
    transportations: {
      label: "交通",
      colorScheme: "teal",
      icon: "FaCarSide",
      iconColor: "teal.500",
      iconBg: "teal.100",
      textColor: "teal.700",
      bgColor: "teal.50",
      borderColor: "teal.200",
    },
  },

  // 交通費用設計配置
  transportation: {
    costItems: {
      baseCost: {
        label: "使用天數",
        icon: "FaCarSide",
        colorScheme: "blue",
        bg: "gray.50",
        borderColor: "gray.200",
        iconBg: "blue.100",
        iconColor: "blue.500",
        textColor: "blue.600",
      },
      overtimeCost: {
        label: "超時費用",
        icon: "FaClock",
        colorScheme: "orange",
        bg: "gray.50",
        borderColor: "gray.200",
        iconBg: "orange.100",
        iconColor: "orange.500",
        textColor: "orange.600",
      },
      extraMileageCost: {
        label: "超公里費用",
        icon: "FaRoad",
        colorScheme: "red",
        bg: "gray.50",
        borderColor: "gray.200",
        iconBg: "red.100",
        iconColor: "red.500",
        textColor: "red.600",
      },
      driverLunchCost: {
        label: "司機午餐費",
        icon: "FaUtensils",
        colorScheme: "green",
        bg: "gray.50",
        borderColor: "gray.200",
        iconBg: "green.100",
        iconColor: "green.500",
        textColor: "green.600",
      },
      driverDinnerCost: {
        label: "司機晚餐費",
        icon: "FaUtensils",
        colorScheme: "purple",
        bg: "gray.50",
        borderColor: "gray.200",
        iconBg: "purple.100",
        iconColor: "purple.500",
        textColor: "purple.600",
      },
      driverAccommodationCost: {
        label: "司機住宿費",
        icon: "FaBed",
        colorScheme: "teal",
        bg: "gray.50",
        borderColor: "gray.200",
        iconBg: "teal.100",
        iconColor: "teal.500",
        textColor: "teal.600",
      },
    },
  },
};

// 狀態標籤配置 - 輔助函數
export const getOrderStatusConfig = (status: string) => {
  const statusConfig = BUSINESS_CONFIG.status.orderStatus;
  return (
    statusConfig[status as keyof typeof statusConfig] ||
    statusConfig.draft || {
      color: "gray",
      label: status,
      icon: "FaEdit",
      variant: "solid",
      chip: {
        colorScheme: "gray",
        variant: "outline",
        bg: "gray.50",
        borderColor: "gray.200",
        color: "gray.700",
        _hover: {
          bg: "gray.100",
          borderColor: "gray.300",
          transform: "translateY(-2px)",
          shadow: "md",
        },
        _selected: {
          bg: "gray.500",
          borderColor: "gray.500",
          color: "white",
          _hover: {
            bg: "gray.600",
            borderColor: "gray.600",
          },
        },
      },
    }
  );
};

export const getQuotationTypeConfig = (type: string) => {
  const quotationConfig = BUSINESS_CONFIG.status.quotationType;
  return (
    quotationConfig[type as keyof typeof quotationConfig] || {
      color: "gray",
      label: type,
      icon: "FaUser",
      variant: "outline",
      chip: {
        colorScheme: "gray",
        variant: "outline",
        bg: "gray.50",
        borderColor: "gray.200",
        color: "gray.700",
        _hover: {
          bg: "gray.100",
          borderColor: "gray.300",
          transform: "translateY(-2px)",
          shadow: "md",
        },
        _selected: {
          bg: "gray.500",
          borderColor: "gray.500",
          color: "white",
          _hover: {
            bg: "gray.600",
            borderColor: "gray.600",
          },
        },
      },
    }
  );
};

// 獲取 Chip 樣式配置的輔助函數
export const getOrderStatusChipConfig = (status: string) => {
  const config = getOrderStatusConfig(status);
  return config.chip || {};
};

export const getQuotationTypeChipConfig = (type: string) => {
  const config = getQuotationTypeConfig(type);
  return config.chip || {};
};

// 獲取所有狀態選項的輔助函數
export const getOrderStatusOptions = () => {
  const statusConfig = BUSINESS_CONFIG.status.orderStatus;
  return Object.keys(statusConfig).map((key) => ({
    value: key,
    label: statusConfig[key as keyof typeof statusConfig].label,
    config: statusConfig[key as keyof typeof statusConfig],
  }));
};

export const getQuotationTypeOptions = () => {
  const quotationConfig = BUSINESS_CONFIG.status.quotationType;
  return Object.keys(quotationConfig).map((key) => ({
    value: key,
    label: quotationConfig[key as keyof typeof quotationConfig].label,
    config: quotationConfig[key as keyof typeof quotationConfig],
  }));
};

// 行程項目配色配置 - 輔助函數
export const getItineraryItemConfig = (itemType: string) => {
  const itineraryConfig = BUSINESS_CONFIG.itineraryItems;
  return (
    itineraryConfig[itemType as keyof typeof itineraryConfig] || {
      label: itemType,
      colorScheme: "gray",
      icon: "FaQuestionCircle",
      iconColor: "gray.500",
      iconBg: "gray.100",
      textColor: "gray.700",
      bgColor: "gray.50",
      borderColor: "gray.200",
    }
  );
};

// 獲取行程項目完整配色方案的輔助函數
export const getItineraryItemColorScheme = (
  itemType: ItineraryItemType,
): string => {
  const config = getItineraryItemConfig(itemType);
  return config.colorScheme;
};

// 交通費用項目設計配置 - 輔助函數
export const getTransportationCostItemConfig = (itemType: string) => {
  const costItems = BUSINESS_CONFIG.transportation.costItems;
  return costItems[itemType as keyof typeof costItems] || null;
};

// 類型定義
export type OrderStatusType = "draft" | "published" | "booked" | "closed";
export type QuotationTypeType = "direct" | "wholesale";
export type ItineraryItemType =
  | "attractions"
  | "meals"
  | "hotels"
  | "transportations";
export type TransportationCostItemType =
  | "baseCost"
  | "overtimeCost"
  | "extraMileageCost"
  | "driverLunchCost"
  | "driverDinnerCost"
  | "driverAccommodationCost";

// 常數導出
export const ITINERARY_ITEM_LABELS = {
  attractions: "景點",
  meals: "餐食",
  hotels: "住宿",
  transportations: "交通",
} as const;

export const TRANSPORTATION_COST_ITEMS = {
  baseCost: "基本車費",
  overtimeCost: "超時費用",
  extraMileageCost: "超公里費用",
  driverLunchCost: "司機午餐費",
  driverDinnerCost: "司機晚餐費",
  driverAccommodationCost: "司機住宿費",
} as const;
