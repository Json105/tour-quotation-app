# 專案架構與結構

## 整體架構

旅遊行程報價系統採用現代化的前端架構，基於 Next.js 15 App Router 設計，提供高效能與優秀的開發者體驗。

## 技術棧

### 核心技術

- **Next.js 15**: React 框架，使用 App Router
- **TypeScript**: 靜態型別檢查
- **React 18**: 前端函式庫

### UI 與樣式

- **Chakra UI**: 元件函式庫
- **Tailwind CSS**: 實用類別 CSS 框架
- **Framer Motion**: 動畫函式庫
- **React Icons**: 圖示函式庫

### 狀態管理與資料獲取

- **Zustand**: 輕量級狀態管理
- **SWR**: 資料獲取與快取
- **Axios**: HTTP 客戶端

### 其他工具

- **@react-pdf/renderer**: PDF 產生
- **Swiper**: 輪播元件
- **js-cookie**: Cookie 管理
- **lodash**: 實用函式

## 資料夾結構

```
tour-quotation-app/
├── public/                    # 靜態資源
│   └── images/               # 圖片資源
├── src/                      # 原始碼
│   ├── app/                  # Next.js App Router
│   │   ├── (auth)/          # 認證相關頁面群組
│   │   │   └── login/       # 登入頁面
│   │   ├── (main)/          # 主要功能頁面群組
│   │   │   ├── items/       # 元件管理頁面
│   │   │   │   ├── attractions/  # 景點管理
│   │   │   │   ├── hotels/       # 飯店管理
│   │   │   │   ├── meals/        # 餐食管理
│   │   │   │   └── transportations/ # 交通管理
│   │   │   └── itineraries/ # 行程管理頁面
│   │   └── (public)/        # 公開頁面群組
│   │       └── view-itinerary*/  # 行程檢視頁面
│   ├── components/           # React 元件
│   │   ├── attractions/     # 景點相關元件
│   │   ├── common/          # 共用元件
│   │   ├── features/        # 功能性元件
│   │   ├── hotels/          # 飯店相關元件
│   │   ├── icons/           # 圖示元件
│   │   ├── itineraries/     # 行程相關元件
│   │   ├── layout/          # 版面配置元件
│   │   ├── meals/           # 餐食相關元件
│   │   ├── pdf/             # PDF 相關元件
│   │   └── transportations/ # 交通相關元件
│   ├── config/              # 設定檔
│   ├── hooks/               # 自訂 React Hooks
│   ├── lib/                 # 函式庫配置
│   ├── services/            # API 服務層
│   │   ├── components/      # 元件 API 服務
│   │   └── strapi/          # Strapi 整合服務
│   ├── store/               # Zustand 狀態管理
│   ├── styles/              # 樣式配置
│   │   ├── theme.ts         # 純 Chakra UI 主題配置
│   │   ├── design-tokens.ts # 設計令牌 (投影片漸層、快速資訊等)
│   │   ├── business-config.ts # 業務配置 (狀態、行程項目等)
│   │   ├── icon-system.ts   # 圖標系統 (映射表、輔助函數)
│   │   └── index.ts         # 統一導出入口
│   └── types/               # TypeScript 型別定義
│       └── models/          # 資料模型型別
└── doc/                     # 專案文件
```

## 路由架構

### 認證路由 `(auth)`

- `/login` - 使用者登入頁面

### 主要功能路由 `(main)`

- `/` - 首頁儀表板
- `/itineraries` - 行程列表頁面
- `/itineraries/[id]` - 行程編輯頁面
- `/items` - 元件管理首頁
- `/items/attractions` - 景點管理
- `/items/hotels` - 飯店管理
- `/items/meals` - 餐食管理
- `/items/transportations` - 交通管理

### 公開路由 `(public)`

- `/view-itinerary/[id]` - 行程公開檢視頁面
- `/view-itinerary-confirmation-sheet/[id]` - 確認單檢視頁面
- `/view-itinerary-quotation/[id]` - 報價單檢視頁面

## 元件架構

### 通用元件 `components/common/`

- `Button` - 統一按鈕元件
- `Card` - 卡片容器元件
- `Input` - 表單輸入元件
- `ConfirmationDialog` - 確認對話框
- `PaginationControls` - 分頁控制元件

### 版面配置 `components/layout/`

- `MainLayout` - 主要版面配置
- `Header` - 頁面標題列
- `Sidebar` - 側邊選單
- `Navbar` - 導覽列

### 功能元件 `components/features/`

- `ItineraryForm` - 行程表單
- `DailyItineraryEditor` - 每日行程編輯器
- `ComponentTable` - 元件管理表格

## 狀態管理架構

### 全域狀態 Store

- `authStore` - 認證狀態管理
- `itineraryStore` - 行程列表狀態
- `itineraryEditorStore` - 行程編輯狀態
- `attractionStore` - 景點管理狀態
- `hotelStore` - 飯店管理狀態
- `mealStore` - 餐食管理狀態
- `transportationStore` - 交通管理狀態
- `uiStore` - UI 狀態管理

## 服務層架構

### API 服務

- `auth.ts` - 認證服務
- `itineraries.ts` - 行程 API 服務
- `public.ts` - 公開頁面 API 服務

### 元件服務 `services/components/`

- `attractions.ts` - 景點 API 服務
- `hotels.ts` - 飯店 API 服務
- `meals.ts` - 餐食 API 服務
- `transportations.ts` - 交通 API 服務

### Strapi 整合 `services/strapi/`

- 各種資料模型的 Strapi API 封裝

## 樣式架構

### 模組化樣式組織 `styles/`

樣式系統採用關注點分離的設計，將不同職責的配置分散到獨立檔案：

- `theme.ts` - **純 Chakra UI 主題配置**

  - 色彩系統定義
  - 字型與字重設定
  - 間距與斷點規範
  - 組件樣式覆寫

- `design-tokens.ts` - **設計令牌與視覺元素**

  - 投影片漸層配置
  - 快速資訊配色方案
  - 側邊欄導覽配色
  - 輔助函數 (getSlideGradient, getSectionTitle)

- `business-config.ts` - **業務邏輯配置**

  - 訂單狀態配置 (draft, published, booked, closed)
  - 報價類型設定 (direct, wholesale)
  - 行程項目配置 (attractions, meals, hotels, transportations)
  - 交通費用項目定義
  - 輔助函數 (getOrderStatusConfig, getItineraryItemConfig)

- `icon-system.ts` - **圖標系統管理**

  - 圖標映射表 (iconMap, itineraryIconMap)
  - React Icons 整合
  - 輔助函數 (getIconComponent, getOrderStatusConfigWithIcon)

- `index.ts` - **統一導出入口**
  - 單一導入點，簡化使用方式
  - 集中管理所有樣式相關的導出

### 樣式使用模式

```typescript
// 推薦的導入方式
import {
  theme,
  slideGradients,
  orderStatusConfig,
  getIconComponent,
} from "@/styles";

// 或按需導入
import { theme } from "@/styles/theme";
import { orderStatusConfig } from "@/styles/business-config";
```

### 重構優點

1. **關注點分離**: UI 主題與業務配置獨立管理
2. **更好的維護性**: 修改業務邏輯不影響 UI 樣式
3. **型別安全**: 各模組有完整的 TypeScript 型別定義
4. **可重用性**: 設計令牌與業務配置可跨組件重用
5. **性能優化**: 按需導入，避免載入不必要的代碼

## 型別定義架構

### 資料模型 `types/models/`

- `itinerary.ts` - 行程相關型別
- `attraction.ts` - 景點型別
- `hotel.ts` - 飯店型別
- `meal.ts` - 餐食型別
- `transportation.ts` - 交通型別
- `flight.ts` - 航班型別
- `auth.ts` - 認證型別

## 設計原則

### 模組化設計

- 按功能領域分離模組
- 每個模組有獨立的狀態管理
- 元件可重用性最大化

### 型別安全

- 完整的 TypeScript 型別定義
- 嚴格模式啟用
- API 回應型別驗證

### 效能優化

- 程式碼分割與懶載入
- 圖片最佳化
- 快取策略實作

### 可維護性

- 清晰的檔案組織結構
- 一致的命名慣例
- 詳細的型別註解
