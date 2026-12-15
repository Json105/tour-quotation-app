import { extendTheme } from "@chakra-ui/react";

// 擴展 Chakra UI 預設主題
export const theme = extendTheme({
  // 擴展字體大小 (增加自定義尺寸)
  fontSizes: {
    // 保留 Chakra 預設值，新增自定義大小
    "hero-sm": "1.75rem", // 28px - 手機主標題
    "hero-md": "2.25rem", // 36px - 平板主標題
    "hero-lg": "3rem", // 48px - 桌面主標題
    "hero-xl": "3.75rem", // 60px - 大桌面主標題
    "subtitle-sm": "1.125rem", // 18px - 手機副標題
    "subtitle-md": "1.25rem", // 20px - 平板副標題
    "subtitle-lg": "1.5rem", // 24px - 桌面副標題
  },

  // 擴展間距 (使用 Chakra 標準方式)
  space: {
    // 保留 Chakra 預設值，可以新增自定義間距
    "18": "4.5rem", // 72px
    "22": "5.5rem", // 88px
    "26": "6.5rem", // 104px
  },

  // 自定義顏色
  colors: {
    brand: {
      50: "#f0f9ff",
      100: "#e0f2fe",
      200: "#bae6fd",
      300: "#7dd3fc",
      400: "#38bdf8",
      500: "#005CC4",
      600: "#0284c7",
      700: "#0369a1",
      800: "#075985",
      900: "#0c4a6e",
    },
  },

  // 組件樣式擴展
  components: {
    Button: {
      defaultProps: {
        colorScheme: "brand",
      },
    },
    // 自定義組件變體
    Box: {
      variants: {
        "attraction-card": {
          borderRadius: { base: "lg", md: "xl", lg: "2xl" },
          border: { base: "2px solid", md: "3px solid", lg: "4px solid" },
          shadow: { base: "md", md: "lg", lg: "xl" },
        },
        "info-card": {
          bg: "whiteAlpha.200",
          backdropFilter: "blur(10px)",
          borderRadius: "xl",
          border: "1px solid",
          borderColor: "whiteAlpha.300",
        },
        "navigation-dot": {
          borderRadius: "full",
          cursor: "pointer",
          transition: "all 0.2s",
          _hover: { transform: "scale(1.2)" },
        },
      },
    },
    Icon: {
      variants: {
        responsive: {
          // 響應式圖標大小
        },
      },
    },
  },

  // 自定義字型
  fonts: {
    heading: "var(--font-noto-sans)",
    body: "var(--font-noto-sans)",
  },

  // 其他主題設定
  config: {
    initialColorMode: "light",
    useSystemColorMode: false,
  },
});
