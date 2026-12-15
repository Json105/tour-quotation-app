# 元件規格文件

## 元件設計原則

旅遊行程報價系統的元件設計遵循以下核心原則：

- **可重用性**: 元件設計為可在多個場景重複使用
- **一致性**: 統一的設計語言與互動模式
- **可存取性**: 支援無障礙設計
- **響應式**: 適應不同螢幕尺寸
- **型別安全**: 完整的 TypeScript 支援

## 設計系統基礎

### 主題配置

基於 Chakra UI 主題系統，定義統一的設計語言：

```typescript
// 使用新的模組化樣式系統
import { theme, orderStatusConfig, getIconComponent } from '@/styles';

// 主題配置現在從統一入口導入
export const componentTheme = {
  colors: theme.colors,
  fonts: theme.fonts,
  // 結合業務配置
  statusColors: orderStatusConfig,
};

// 範例：在元件中使用
const StatusBadge = ({ status }: { status: string }) => {
  const config = orderStatusConfig[status];
  const IconComponent = getIconComponent(config?.icon);

  return (
    <Badge colorScheme={config?.color}>
      {IconComponent && <IconComponent />}
      {config?.label}
    </Badge>
  );
};
```

### 間距系統

使用 8px 基準的間距系統：

- xs: 4px
- sm: 8px
- md: 16px
- lg: 24px
- xl: 32px
- 2xl: 48px

## 通用元件規格

### Button 元件

**位置**: `src/components/common/Button.tsx`

**功能**: 統一的按鈕元件，支援多種樣式與狀態

**Props 介面**:

```typescript
interface ButtonProps extends ChakraButtonProps {
  variant?: "solid" | "outline" | "ghost" | "link";
  size?: "xs" | "sm" | "md" | "lg";
  colorScheme?: "primary" | "secondary" | "success" | "danger";
  isLoading?: boolean;
  leftIcon?: React.ReactElement;
  rightIcon?: React.ReactElement;
}
```

**使用範例**:

```tsx
<Button
  variant="solid"
  colorScheme="primary"
  leftIcon={<AddIcon />}
  onClick={handleClick}
>
  新增項目
</Button>
```

### Card 元件

**位置**: `src/components/common/Card.tsx`

**功能**: 卡片容器元件，提供統一的視覺框架

**Props 介面**:

```typescript
interface CardProps extends BoxProps {
  variant?: "elevated" | "outlined" | "filled";
  padding?: string | number;
  children: React.ReactNode;
}
```

### Input 元件

**位置**: `src/components/common/Input.tsx`

**功能**: 表單輸入元件，支援驗證與錯誤顯示

**Props 介面**:

```typescript
interface InputProps extends ChakraInputProps {
  label?: string;
  error?: string;
  helper?: string;
  required?: boolean;
  leftElement?: React.ReactElement;
  rightElement?: React.ReactElement;
}
```

### ConfirmationDialog 元件

**位置**: `src/components/common/ConfirmationDialog.tsx`

**功能**: 確認對話框元件

**Props 介面**:

```typescript
interface ConfirmationDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: "danger" | "warning" | "info";
}
```

## 版面配置元件

### MainLayout 元件

**位置**: `src/components/layout/MainLayout.tsx`

**功能**: 主要版面配置，包含標題列、側邊選單與內容區域

**特色**:

- 響應式設計
- 側邊選單可收合
- 支援深色/淺色主題切換

### Header 元件

**位置**: `src/components/layout/Header.tsx`

**功能**: 頁面標題列，包含標題、麵包屑與使用者選單

### Sidebar 元件

**位置**: `src/components/layout/Sidebar.tsx`

**功能**: 側邊導覽選單

**特色**:

- 多層級選單支援
- 選單項目圖示
- 收合狀態記憶

## 業務邏輯元件

### ItineraryForm 元件

**位置**: `src/components/features/ItineraryForm.tsx`

**功能**: 行程建立與編輯表單

**主要功能**:

- 基本資訊設定 (名稱、出發日期、天數等)
- 旅客人數設定
- 報價類型選擇
- 表單驗證與錯誤處理

**Props 介面**:

```typescript
interface ItineraryFormProps {
  initialData?: Partial<ItineraryFormData>;
  onSubmit: (data: ItineraryFormData) => void;
  onCancel: () => void;
  isLoading?: boolean;
}
```

### DailyItineraryEditor 元件

**位置**: `src/components/features/DailyItineraryEditor.tsx`

**功能**: 每日行程編輯器

**主要功能**:

- 每日行程內容編輯
- 景點、餐食、飯店選擇
- 時間軸式呈現
- 拖拉排序功能

### ComponentTable 元件

**位置**: `src/components/features/ComponentTable.tsx`

**功能**: 通用的元件管理表格

**主要功能**:

- 資料表格顯示
- 搜尋與篩選
- 分頁控制
- 批次操作
- 自定義欄位支援

**Props 介面**:

```typescript
interface ComponentTableProps<T> {
  data: T[];
  columns: ColumnDef<T>[];
  isLoading?: boolean;
  pagination?: PaginationConfig;
  onSearch?: (keyword: string) => void;
  onSort?: (field: string, direction: "asc" | "desc") => void;
  onRowClick?: (item: T) => void;
  actions?: ActionConfig<T>[];
}
```

## 行程相關元件

### ItineraryPanel 元件

**位置**: `src/components/itineraries/ItineraryPanel.tsx`

**功能**: 行程概覽面板

### ItinerarySidebar 元件

**位置**: `src/components/itineraries/ItinerarySidebar.tsx`

**功能**: 行程編輯側邊欄

### CostPanel 元件

**位置**: `src/components/itineraries/CostPanel.tsx`

**功能**: 成本計算面板

**主要功能**:

- 各項成本明細顯示
- 自動計算總成本
- 利潤率設定
- 報價建議

### ItemSelector 元件

**位置**: `src/components/itineraries/ItemSelector.tsx`

**功能**: 項目選擇器 (景點、餐食、飯店)

**主要功能**:

- 彈窗式選擇介面
- 搜尋與篩選功能
- 多選支援
- 預覽功能

### FlightInfoPanel 元件

**位置**: `src/components/itineraries/FlightInfoPanel.tsx`

**功能**: 航班資訊面板

**主要功能**:

- 航班資訊顯示與編輯
- 去程/回程航班管理
- 機票價格計算

## PDF 相關元件

### QuotationPDF 元件

**位置**: `src/components/pdf/QuotationPDF.tsx`

**功能**: 報價單 PDF 產生

**特色**:

- 專業的報價單版面
- 支援直客/同業兩種格式
- 公司 Logo 與聯絡資訊
- 詳細的行程與價格明細

### ConfirmationSheetPDF 元件

**位置**: `src/components/pdf/ConfirmationSheetPDF.tsx`

**功能**: 確認單 PDF 產生

**特色**:

- 詳細的行程安排
- 注意事項與準備清單
- 緊急聯絡資訊

### PDFDownloadButton 元件

**位置**: `src/components/pdf/PDFDownloadButton.tsx`

**功能**: PDF 下載按鈕

**主要功能**:

- 一鍵下載 PDF
- 下載進度顯示
- 錯誤處理

## 響應式設計規範

### 斷點定義

- Mobile: 0-767px
- Tablet: 768-1023px
- Desktop: 1024px+

### 元件響應式行為

- **表格**: 行動裝置改為卡片式呈現
- **側邊選單**: 小螢幕時收合為漢堡選單
- **表單**: 行動裝置採用全寬度設計
- **按鈕**: 行動裝置增大點擊區域

## 無障礙設計

### 鍵盤導覽

- 所有互動元件支援 Tab 導覽
- 明確的焦點指示器
- 快捷鍵支援

### 螢幕閱讀器支援

- 適當的 ARIA 標籤
- 語意化的 HTML 結構
- 圖片 alt 文字

### 色彩對比

- 符合 WCAG 2.1 AA 標準
- 不僅依賴色彩傳達資訊
- 支援深色模式

## 效能優化

### 程式碼分割

- 路由層級的程式碼分割
- 元件懶載入
- 第三方函式庫按需載入

### 圖片優化

- Next.js Image 元件
- 自動格式轉換
- 響應式圖片支援

### 快取策略

- 靜態資產快取
- API 回應快取
- 組件狀態快取

## 測試規範

### 單元測試

- Jest + React Testing Library
- 元件行為測試
- 快照測試

### 整合測試

- API 整合測試
- 使用者流程測試
