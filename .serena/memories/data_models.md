# 資料模型與 TypeScript 規範

## 型別定義原則

- **單一來源**: 所有 TypeScript 型別定義的唯一來源是 `src/types/models/` 目錄。
- **檔案結構**: 每一個核心資源 (如 Attraction, Hotel) 都有自己的型別檔案 (如 `attraction.ts`)。
- **命名約定**:
  - **主介面**: `PascalCase`，如 `Attraction`。
  - **表單資料介面**: `[ResourceName]FormData`，如 `AttractionFormData`。
  - **查詢參數介面**: `[ResourceName]QueryParams`，如 `AttractionQueryParams`。
  - **列舉型別**: `PascalCase`，如 `OrderStatus`。

## 標準資源介面結構

每一個資源模型都應包含以下標準欄位，以確保系統的一致性：

```typescript
interface Resource {
  id: string; // Strapi 的 entry ID
  documentId: string; // Strapi 的 document ID，用於關聯操作
  // ... 其他自定義屬性
  createdAt: string; // ISO 格式日期時間
  updatedAt: string; // ISO 格式日期時間
  publishedAt?: string; // ISO 格式日期時間 (可選)
}
```

## Strapi 資料轉換

由於 Strapi API 的回應格式 (`{ data: { id, attributes: { ... } } }`) 與前端直接使用的模型不完全匹配，因此每個 API 服務檔案中都必須包含一個 `map` 函式，用於將 Strapi 的資料轉換為前端的 TypeScript 模型。

**範例: `mapAttraction`**

```typescript
export function mapAttraction(data: any): Attraction {
  if (!data)
    throw new Error(
      "Attraction data is null or undefined and cannot be mapped.",
    );

  const attributes = data.attributes || {};
  return {
    id: String(data.id),
    documentId: attributes.documentId,
    name: attributes.name,
    // ... 其他屬性映射
    createdAt: attributes.createdAt,
    updatedAt: attributes.updatedAt,
    publishedAt: attributes.publishedAt,
  };
}
```

## 核心資料模型

### `Itinerary`

- **核心實體**: 包含行程的所有資訊，是系統中最複雜的模型。
- **關鍵欄位**: `name`, `departureDate`, `duration`, `numberOfTravelers`, `quotationType`, `orderStatus`, `flights`, `dailyItineraries`, `costItem`, `exchangeRate`, `transportationDetails`。

### `DailyItinerary`

- **每日行程**: 描述每一天的活動安排。
- **關鍵欄位**: `date`, `title`, `description`, `items` (包含景點、飯店、餐食的物件)。

### `Attraction`, `Hotel`, `Meal`, `Transportation`

- **基礎資源**: 這些是構成行程的基本元件，具有相似的結構 (名稱、成本、描述等)。
- **`regionCode`**: `Attraction`, `Hotel`, `Meal` 包含日本地區編碼 (`JP11`-`JP95`)，用於地理位置篩選。

## 查詢參數 (`QueryParams`)

- 每個資源的 `QueryParams` 介面定義了 API 查詢時可用的篩選、排序和分頁選項。
- **通用參數**: `search`, `page`, `limit`, `sortBy`, `sortOrder`。
- **特定參數**: `regionCode` (用於景點/飯店/餐食), `orderStatus` (用於行程)。

## 表單資料 (`FormData`)

- `FormData` 介面通常是從主介面 `Omit` 掉系統生成的欄位 (如 `id`, `createdAt`, `updatedAt`)，用於新增和編輯表單的資料結構。
