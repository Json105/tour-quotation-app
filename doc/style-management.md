# 樣式管理系統

## 樣式架構概覽

旅遊行程報價系統採用現代化的樣式管理架構，結合 Chakra UI 設計系統與 Tailwind CSS 實用工具類，提供一致、高效且易維護的樣式解決方案。

## 技術棧組合

### 主要樣式技術

1. **Chakra UI**: 主要組件庫與設計系統
2. **Tailwind CSS**: 實用工具類與快速開發
3. **Emotion**: CSS-in-JS 解決方案 (Chakra UI 依賴)
4. **Framer Motion**: 動畫與過渡效果

### 架構優勢

- **一致性**: 統一的設計語言與視覺風格
- **可維護性**: 模組化的樣式結構
- **開發效率**: 豐富的預建組件與工具類
- **主題支援**: 內建深色/淺色主題切換
- **響應式**: 完整的響應式設計支援

## 主題系統設計

### 主題檔案結構

為了更好地組織樣式代碼，我們將原本的單一 `theme.ts` 檔案重構為模組化的檔案結構：

```
src/styles/
├── theme.ts              # 純 Chakra UI 主題配置
├── design-tokens.ts      # 設計令牌 (投影片漸層、快速資訊等)
├── business-config.ts    # 業務配置 (狀態、行程項目等)
├── icon-system.ts        # 圖標系統 (映射表、輔助函數)
└── index.ts              # 統一導出入口
```

#### 核心主題檔案 (theme.ts)

純 Chakra UI 主題配置，僅包含 UI 相關的樣式定義：

```typescript
// src/styles/theme.ts
import { extendTheme } from "@chakra-ui/react";

export const theme = extendTheme({
  colors: {
    /* 色彩定義 */
  },
  fonts: {
    /* 字型定義 */
  },
  fontSizes: {
    /* 字型大小 */
  },
  space: {
    /* 間距定義 */
  },
  breakpoints: {
    /* 響應式斷點 */
  },
  components: {
    /* 組件樣式覆寫 */
  },
});
```

#### 設計令牌檔案 (design-tokens.ts)

包含所有設計相關的配置，如投影片漸層、快速資訊配色等：

```typescript
// src/styles/design-tokens.ts
export const slideGradients = {
  hero: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
  secondary: "linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)",
  // ...更多漸層定義
};

export const quickInfoConfig = {
  日期: { bg: "blue.50", color: "blue.600" },
  天數: { bg: "green.50", color: "green.600" },
  // ...更多配置
};

// 輔助函數
export const getSlideGradient = (type: string) => slideGradients[type];
export const getSectionTitle = (section: string) => quickInfoConfig[section];
```

#### 業務配置檔案 (business-config.ts)

包含所有業務邏輯相關的配置：

```typescript
// src/styles/business-config.ts
export const orderStatusConfig = {
  draft: { label: "草稿", color: "gray" },
  published: { label: "已發布", color: "blue" },
  booked: { label: "已預訂", color: "green" },
  closed: { label: "已結案", color: "red" },
};

export const itineraryItemsConfig = {
  attractions: { label: "景點", icon: "attraction" },
  meals: { label: "餐食", icon: "meal" },
  hotels: { label: "住宿", icon: "hotel" },
  transportations: { label: "交通", icon: "transportation" },
};

// 輔助函數
export const getOrderStatusConfig = (status: string) =>
  orderStatusConfig[status];
export const getItineraryItemConfig = (type: string) =>
  itineraryItemsConfig[type];
```

#### 圖標系統檔案 (icon-system.ts)

統一管理所有圖標映射和相關函數：

```typescript
// src/styles/icon-system.ts
import { IconType } from "react-icons";
import { FaMapMarkerAlt, FaUtensils, FaBed, FaCar } from "react-icons/fa";

export const iconMap: Record<string, IconType> = {
  attraction: FaMapMarkerAlt,
  meal: FaUtensils,
  hotel: FaBed,
  transportation: FaCar,
};

export const itineraryIconMap: Record<string, IconType> = {
  attractions: FaMapMarkerAlt,
  meals: FaUtensils,
  hotels: FaBed,
  transportations: FaCar,
};

// 輔助函數
export const getIconComponent = (iconName: string): IconType | undefined => {
  return iconMap[iconName];
};
```

#### 統一導出檔案 (index.ts)

提供單一入口點，簡化導入語句：

```typescript
// src/styles/index.ts
export { theme } from "./theme";
export * from "./design-tokens";
export * from "./business-config";
export * from "./icon-system";
```

#### 使用方式

```typescript
// 導入方式（推薦）
import {
  theme,
  slideGradients,
  orderStatusConfig,
  getIconComponent,
} from "@/styles";

// 或者具體導入
import { theme } from "@/styles/theme";
import { slideGradients } from "@/styles/design-tokens";
import { orderStatusConfig } from "@/styles/business-config";
```

#### 重構優點

1. **關注點分離**: 各類配置有明確的職責邊界
2. **更好的維護性**: 修改業務配置不會影響 UI 主題
3. **型別安全**: 各模組有獨立的型別定義
4. **可重用性**: 設計令牌和業務配置可以跨組件重用
5. **性能優化**: 按需導入，減少不必要的程式碼載入

### 色彩系統

#### 主要色彩調色盤

```typescript
const colors = {
  // 品牌主色
  primary: {
    50: "#E3F2FD",
    100: "#BBDEFB",
    200: "#90CAF9",
    300: "#64B5F6",
    400: "#42A5F5",
    500: "#2196F3", // 主要色調
    600: "#1E88E5",
    700: "#1976D2",
    800: "#1565C0",
    900: "#0D47A1",
  },

  // 次要色彩
  secondary: {
    50: "#FFF3E0",
    100: "#FFE0B2",
    200: "#FFCC80",
    300: "#FFB74D",
    400: "#FFA726",
    500: "#FF9800", // 次要色調
    600: "#FB8C00",
    700: "#F57C00",
    800: "#EF6C00",
    900: "#E65100",
  },

  // 語義色彩
  success: {
    50: "#E8F5E8",
    500: "#4CAF50",
    900: "#2E7D32",
  },
  warning: {
    50: "#FFF8E1",
    500: "#FF9800",
    900: "#E65100",
  },
  error: {
    50: "#FFEBEE",
    500: "#F44336",
    900: "#C62828",
  },
  info: {
    50: "#E3F2FD",
    500: "#2196F3",
    900: "#0D47A1",
  },
};
```

#### 色彩使用指南

**主色調 (Primary)**

- 主要按鈕與連結
- 導覽列與重要 UI 元素
- 進度條與載入指示器

**次要色 (Secondary)**

- 次要按鈕與操作
- 標籤與徽章
- 輔助資訊顯示

**語義色彩**

- Success: 成功狀態、確認操作
- Warning: 警告訊息、注意事項
- Error: 錯誤狀態、危險操作
- Info: 一般資訊、提示訊息

### 字型系統

#### 字型家族設定

```typescript
const fonts = {
  heading: '"Noto Sans TC", "Microsoft JhengHei", "PingFang TC", sans-serif',
  body: '"Noto Sans TC", "Microsoft JhengHei", "PingFang TC", sans-serif',
  mono: '"SF Mono", "Monaco", "Cascadia Code", "Roboto Mono", monospace',
};
```

#### 字型大小階層

```typescript
const fontSizes = {
  xs: "0.75rem", // 12px
  sm: "0.875rem", // 14px
  md: "1rem", // 16px (基準)
  lg: "1.125rem", // 18px
  xl: "1.25rem", // 20px
  "2xl": "1.5rem", // 24px
  "3xl": "1.875rem", // 30px
  "4xl": "2.25rem", // 36px
  "5xl": "3rem", // 48px
};
```

#### 字重設定

```typescript
const fontWeights = {
  light: 300,
  normal: 400,
  medium: 500,
  semibold: 600,
  bold: 700,
  extrabold: 800,
};
```

### 間距系統

#### 基準間距 (8px 基準)

```typescript
const space = {
  0: "0",
  0.5: "0.125rem", // 2px
  1: "0.25rem", // 4px
  1.5: "0.375rem", // 6px
  2: "0.5rem", // 8px
  2.5: "0.625rem", // 10px
  3: "0.75rem", // 12px
  3.5: "0.875rem", // 14px
  4: "1rem", // 16px
  5: "1.25rem", // 20px
  6: "1.5rem", // 24px
  7: "1.75rem", // 28px
  8: "2rem", // 32px
  9: "2.25rem", // 36px
  10: "2.5rem", // 40px
  12: "3rem", // 48px
  14: "3.5rem", // 56px
  16: "4rem", // 64px
  20: "5rem", // 80px
  24: "6rem", // 96px
  32: "8rem", // 128px
};
```

### 響應式斷點

#### 斷點定義

```typescript
const breakpoints = {
  sm: "30em", // 480px
  md: "48em", // 768px
  lg: "62em", // 992px
  xl: "80em", // 1280px
  "2xl": "96em", // 1536px
};
```

#### 使用方式

```tsx
// 響應式 props
<Box
  width={{ base: "100%", md: "50%", lg: "33.33%" }}
  padding={{ base: 4, md: 6, lg: 8 }}
>
  內容
</Box>;

// 響應式樣式
const responsiveStyles = {
  fontSize: { base: "sm", md: "md", lg: "lg" },
  margin: { base: 2, md: 4, lg: 6 },
};
```

## 組件樣式系統

### 全域組件樣式覆寫

#### Button 組件自訂

```typescript
const Button = {
  baseStyle: {
    fontWeight: "semibold",
    borderRadius: "md",
    transition: "all 0.2s",
  },

  sizes: {
    sm: {
      fontSize: "sm",
      px: 3,
      py: 2,
      h: 8,
    },
    md: {
      fontSize: "md",
      px: 4,
      py: 2,
      h: 10,
    },
    lg: {
      fontSize: "lg",
      px: 6,
      py: 3,
      h: 12,
    },
  },

  variants: {
    solid: {
      bg: "primary.500",
      color: "white",
      _hover: {
        bg: "primary.600",
      },
    },
    outline: {
      border: "2px solid",
      borderColor: "primary.500",
      color: "primary.500",
      _hover: {
        bg: "primary.50",
      },
    },
  },
};
```

#### Card 組件自訂

```typescript
const Card = {
  baseStyle: {
    p: 6,
    bg: "white",
    borderRadius: "lg",
    boxShadow: "base",
    border: "1px solid",
    borderColor: "gray.200",
  },

  variants: {
    elevated: {
      boxShadow: "lg",
      border: "none",
    },
    outlined: {
      boxShadow: "none",
      borderWidth: "2px",
    },
  },
};
```

### 自訂組件樣式

#### 專案特定樣式

```typescript
// src/styles/itinerary-responsive.ts
export const ITINERARY_SPACING = {
  mobile: {
    container: 4,
    section: 6,
    item: 3,
  },
  tablet: {
    container: 6,
    section: 8,
    item: 4,
  },
  desktop: {
    container: 8,
    section: 12,
    item: 6,
  },
};

export const CARD_STYLES = {
  base: {
    p: 6,
    borderRadius: "lg",
    boxShadow: "md",
    bg: "white",
    border: "1px solid",
    borderColor: "gray.200",
    transition: "all 0.2s ease-in-out",
    _hover: {
      boxShadow: "lg",
      transform: "translateY(-2px)",
    },
  },
};
```

## Tailwind CSS 整合

### 配置檔案

```javascript
// tailwind.config.js
module.exports = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          50: "#E3F2FD",
          500: "#2196F3",
          900: "#0D47A1",
        },
      },
      fontFamily: {
        sans: ["Noto Sans TC", "sans-serif"],
      },
      spacing: {
        18: "4.5rem",
        88: "22rem",
      },
    },
  },
  plugins: [],
};
```

### 實用工具類使用

#### 間距工具類

```tsx
// 使用 Tailwind 工具類
<div className="p-4 m-2 space-y-3">
  <div className="mt-6 mb-4">內容</div>
</div>

// 響應式間距
<div className="p-2 md:p-4 lg:p-6">
  響應式內容
</div>
```

#### 文字樣式工具類

```tsx
// 文字樣式
<h1 className="text-2xl md:text-3xl font-bold text-gray-900">
  標題
</h1>

<p className="text-sm text-gray-600 leading-relaxed">
  內文
</p>
```

## CSS-in-JS 最佳實踐

### Emotion 樣式寫法

#### 樣式物件

```tsx
import { css } from '@emotion/react'

const cardStyles = css`
  padding: 1.5rem;
  border-radius: 0.75rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  background: white;
  border: 1px solid #e2e8f0;

  &:hover {
    box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
    transform: translateY(-2px);
  }
`

// 使用
<div css={cardStyles}>
  卡片內容
</div>
```

#### 主題化樣式

```tsx
import { useTheme } from "@chakra-ui/react";

const MyComponent = () => {
  const theme = useTheme();

  const styles = {
    container: {
      bg: theme.colors.white,
      color: theme.colors.gray[800],
      borderRadius: theme.radii.lg,
      p: theme.space[6],
    },
  };

  return <Box sx={styles.container}>內容</Box>;
};
```

## 動畫與過渡效果

### Framer Motion 整合

#### 基礎動畫

```tsx
import { motion } from 'framer-motion'

const fadeIn = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.3 }
}

<motion.div {...fadeIn}>
  動畫內容
</motion.div>
```

#### 列表動畫

```tsx
const listVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
}

const itemVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: { opacity: 1, x: 0 }
}

<motion.ul variants={listVariants} initial="hidden" animate="visible">
  {items.map(item => (
    <motion.li key={item.id} variants={itemVariants}>
      {item.content}
    </motion.li>
  ))}
</motion.ul>
```

### CSS 過渡效果

#### 標準過渡

```css
.smooth-transition {
  transition: all 0.2s ease-in-out;
}

.hover-lift {
  transition: transform 0.2s ease-in-out;
}

.hover-lift:hover {
  transform: translateY(-2px);
}
```

## 響應式設計策略

### Mobile-First 方法

#### 基礎響應式結構

```tsx
// 行動優先的設計
<Box
  // 預設 (行動裝置)
  fontSize="sm"
  p={4}
  flexDirection="column"
  // 平板以上
  md={{
    fontSize: "md",
    p: 6,
    flexDirection: "row",
  }}
  // 桌面以上
  lg={{
    fontSize: "lg",
    p: 8,
  }}
>
  響應式內容
</Box>
```

#### 條件式渲染

```tsx
import { useBreakpointValue } from "@chakra-ui/react";

const MyComponent = () => {
  const isMobile = useBreakpointValue({ base: true, md: false });

  return <>{isMobile ? <MobileLayout /> : <DesktopLayout />}</>;
};
```

## 深色模式支援

### 主題切換實作

#### 顏色模式配置

```typescript
// theme.ts
const config = {
  initialColorMode: "light",
  useSystemColorMode: false,
};

export const theme = extendTheme({
  config,
  colors: {
    // 支援深色模式的色彩
  },
});
```

#### 深色模式樣式

```tsx
import { useColorModeValue } from "@chakra-ui/react";

const MyComponent = () => {
  const bg = useColorModeValue("white", "gray.800");
  const color = useColorModeValue("gray.800", "white");

  return (
    <Box bg={bg} color={color}>
      自適應深色模式的內容
    </Box>
  );
};
```

## 效能優化

### 樣式最佳化策略

#### CSS 分割載入

```typescript
// 動態載入主題
const loadTheme = async () => {
  const { theme } = await import("./styles/theme");
  return theme;
};
```

#### 關鍵 CSS 內聯

```tsx
// 重要樣式內聯
const criticalStyles = `
  body { margin: 0; font-family: system-ui; }
  .loading { display: flex; justify-content: center; }
`;
```

### 運行時優化

#### 樣式快取

```tsx
// 使用 useMemo 快取樣式物件
const memoizedStyles = useMemo(
  () => ({
    container: {
      p: 6,
      bg: "white",
      borderRadius: "lg",
    },
  }),
  [],
);
```

## 維護與除錯

### 開發工具

#### Chakra UI DevTools

```tsx
// 開發環境啟用 DevTools
import { ChakraProvider } from "@chakra-ui/react";

<ChakraProvider theme={theme}>
  <App />
</ChakraProvider>;
```

#### 樣式除錯

```css
/* 除錯邊框 */
.debug * {
  outline: 1px solid red;
}

/* 響應式除錯 */
.debug-responsive::before {
  content: "XS";
}

@media (min-width: 768px) {
  .debug-responsive::before {
    content: "MD";
  }
}
```

### 最佳實踐

#### 組件樣式組織

```
src/
├── styles/
│   ├── theme.ts          # 主題定義
│   ├── globals.css       # 全域樣式
│   └── components/       # 組件專屬樣式
│       ├── Button.ts
│       └── Card.ts
└── components/
    └── common/
        ├── Button.tsx    # 組件實作
        └── Card.tsx
```

#### 命名規範

- **變數命名**: camelCase (如 `primaryColor`)
- **CSS 類別**: kebab-case (如 `btn-primary`)
- **組件樣式**: PascalCase (如 `ButtonStyles`)
- **主題鍵**: camelCase (如 `fontSizes`)

#### 文件化

- 樣式指南文件
- 組件樣式 API 文件
- 主題定製指南
- 響應式設計規範
