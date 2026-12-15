# 旅遊行程報價系統 - AI 助手開發規則

> 這份文件為 AI 助手（如 Cursor、GitHub Copilot 等）提供專案架構指導，確保生成的程式碼符合既定的系統設計模式。

## 🏗️ 系統架構原則

### 技術棧限制

- **前端框架**: Next.js 15 (App Router) + TypeScript
- **UI 庫**: Chakra UI (不要建議其他 UI 框架)
- **狀態管理**: Zustand + SWR (嚴格區分使用場景)
- **HTTP 請求**: 使用原生 fetch API (不要建議 axios)
- **後端**: Strapi CMS (所有 API 都必須符合 Strapi 格式)

### 資料夾結構約定

```
src/
  ├── app/                    # Next.js App Router 頁面
  │   ├── (auth)/            # 認證相關頁面
  │   ├── (main)/            # 主功能頁面
  │   └── (public)/          # 公開檢視頁面
  ├── components/            # UI 元件
  ├── services/strapi/       # API 服務層
  ├── store/                 # Zustand Store
  ├── types/models/          # TypeScript 型別定義
  └── hooks/                 # Custom Hooks
```

## 📊 資料流程模式規則

### 🔵 Store 模式 (僅限以下場景)

**使用時機**:

- Itinerary 相關功能 (行程編輯、詳細檢視)
- 需要持久化編輯狀態的場景
- 需要追蹤 isDirty 狀態的表單

**相關檔案**:

- `src/store/itineraryStore.ts`
- `src/store/itineraryEditorStore.ts`
- `src/store/authStore.ts`

**程式碼模式**:

```typescript
// ✅ 正確：行程編輯使用 Store
const { data, updateMainSettings, isDirty } = useItineraryEditorStore()

// ❌ 錯誤：不要為其他資源建立新的 Store
const useNewResourceStore = create(...)
```

### 🟡 SWR 模式 (主要資料訂閱方式)

**使用時機**:

- 所有列表頁面 (Attractions、Hotels、Meals、Transportations)
- 一般 CRUD 操作
- 需要自動快取和背景重新驗證的場景

**程式碼模式**:

```typescript
// ✅ 正確：使用 SWR 訂閱資料
const { data, error, isValidating, mutate } = useSWR(
  ["attractions", { search, page, limit }],
  ([, params]) => {
    const token = Cookies.get("auth_token") || "";
    return fetchAttractions(token, params);
  },
  { suspense: true },
);

// ✅ 正確：CRUD 操作後觸發重新驗證
await createAttraction(token, formData);
mutate(); // 重新驗證快取
```

### 🔷 直接 API 模式 (特殊場景)

**使用時機**:

- 公開頁面 (無需認證)
- 一次性資料載入
- 不需要快取的場景

## 🔐 認證系統規則

### 認證架構

- **系統**: 使用 Strapi CMS 內建認證 (不要建議外部認證服務)
- **Token**: JWT 儲存在 Cookie 中
- **API**: 所有請求使用 `Bearer ${token}` 認證

### 程式碼模式

```typescript
// ✅ 正確：認證 API 呼叫
const token = Cookies.get("auth_token") || "";
const response = await fetch(`${strapiUrl}/attractions`, {
  headers: {
    Authorization: `Bearer ${token}`,
  },
});

// ❌ 錯誤：不要建議其他認證方式
// 不要使用 localStorage、sessionStorage
// 不要建議 Auth0、Firebase Auth 等外部服務
```

## 📝 資料模型規則

### 型別定義位置

- 所有型別定義必須放在 `src/types/models/`
- 每個資源一個檔案 (attraction.ts, hotel.ts, etc.)
- 使用一致的命名模式

### 必須包含的型別

```typescript
// ✅ 每個資源都要有這些型別
interface Resource {
  id: string;
  documentId: string;
  // ... 其他屬性
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
}

interface ResourceFormData
  extends Omit<Resource, "id" | "createdAt" | "updatedAt" | "publishedAt"> {}

interface ResourceQueryParams {
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}
```

### Strapi 資料轉換

```typescript
// ✅ 必須包含 mapResource 函數
function mapResource(data: any): Resource {
  if (!data) throw new Error("資料為空，無法轉換為 Resource");
  return {
    id: String(data.id),
    documentId: data.documentId,
    // ... 其他屬性映射
  };
}
```

## ⚠️ 錯誤處理規則

### Store 模式錯誤處理

```typescript
// ✅ Store 中的錯誤處理
try {
  const result = await apiCall();
  set({ data: result, error: null });
} catch (error) {
  const errorMessage = error instanceof Error ? error.message : "操作失敗";
  set({ error: errorMessage });
  throw error; // 重新拋出讓元件處理
}
```

### SWR 模式錯誤處理

```typescript
// ✅ SWR 錯誤處理
const { data, error } = useSWR(key, fetcher, {
  onError: (error) => {
    // SWR 自動處理重試
    console.error('SWR Error:', error)
  }
})

if (error) {
  return <ErrorComponent message={error.message} />
}
```

## 🎨 UI 元件規則

### Chakra UI 使用原則

```typescript
// ✅ 正確：使用 Chakra UI 元件
import { Box, Button, Table, useToast } from "@chakra-ui/react";

// ✅ 正確：使用 useColorModeValue 支援深色模式
const bgColor = useColorModeValue("gray.50", "gray.900");

// ❌ 錯誤：不要建議其他 UI 庫
// 不要使用 Material-UI、Ant Design、Tailwind Components
```

### 響應式設計

```typescript
// ✅ 使用 Chakra UI 響應式語法
<Box
  display={{ base: 'block', md: 'flex' }}
  maxW={{ base: 'full', lg: '7xl' }}
/>
```

## 🔧 AI 協助開發驗證規則

### 驗證指令使用原則

**⚠️ 重要約定**: AI 協助開發時不要自動執行以下指令，必須詢問用戶：

- ❌ `yarn dev` - 開發服務器 (佔用資源、長時間運行)
- ❌ `yarn build` - 建置指令 (耗時且不必要用於快速驗證)
- ❌ `yarn start` - 生產環境啟動

### 建議的驗證方式

**✅ 優先使用的驗證指令**:

- `yarn lint` - ESLint 程式碼品質檢查
- `yarn test` - 執行測試套件
- `yarn type-check` - TypeScript 型別檢查

### 驗證時機

```typescript
// ✅ 程式碼修改後的驗證流程
1. 修改程式碼
2. 執行 yarn lint (檢查程式碼品質)
3. 執行 yarn test (確保功能正常)
4. 詢問用戶是否需要 yarn build 或 yarn dev
```

### AI 協助規範

- **主動詢問**: 需要執行耗時指令前先詢問
- **說明原因**: 解釋為什麼需要特定的驗證指令
- **替代方案**: 優先建議輕量的驗證方式

## 📋 開發檢查清單

### 新增功能時必須確認

1. **資料流程**: 選擇正確的模式 (Store vs SWR vs 直接 API)
2. **型別定義**: 在 `types/models/` 中定義完整型別
3. **API 服務**: 在 `services/strapi/` 中實作 CRUD 函數
4. **錯誤處理**: 根據選擇的模式實作對應的錯誤處理
5. **UI 一致性**: 使用 Chakra UI 並支援深色模式
6. **認證**: 確保 API 請求包含正確的 Bearer Token
7. **驗證**: 使用 `yarn lint` 和 `yarn test` 進行基本驗證

### 程式碼審查要點

1. **不要混用模式**: 同一個資源不要同時使用 Store 和 SWR
2. **型別安全**: 所有 API 回應都要經過型別轉換
3. **錯誤回饋**: 必須提供使用者友善的錯誤訊息
4. **載入狀態**: 提供適當的載入指示器
5. **快取管理**: SWR 操作後要觸發 mutate()

## 🚫 絕對不要建議的內容

### 技術選擇

- ❌ 不要建議更換技術棧 (React Query、Redux、Zustand 以外的狀態管理)
- ❌ 不要建議外部認證服務 (Auth0、Firebase、NextAuth.js)
- ❌ 不要建議其他 HTTP 客戶端 (axios、ky)
- ❌ 不要建議其他 UI 框架 (Material-UI、Ant Design)

### 架構模式

- ❌ 不要為非 Itinerary 資源建立 Store
- ❌ 不要混用 Store 和 SWR 訂閱同一份資料
- ❌ 不要直接操作 DOM (使用 Chakra UI 元件)
- ❌ 不要使用 localStorage/sessionStorage (使用 Cookie)

### 程式碼風格

- ❌ 不要使用 var (使用 const/let)
- ❌ 不要使用 function declarations (使用 arrow functions)
- ❌ 不要省略型別定義
- ❌ 不要使用 any 型別 (除非必要)

## 💡 常見問題回應模板

### Q: 需要新增一個資源的 CRUD 功能

**A**: 請參考現有的 Attraction 模式：

1. 在 `types/models/` 定義型別
2. 在 `services/strapi/` 實作 API 函數
3. 頁面使用 SWR 訂閱資料
4. 建立對應的 Store 僅供 CRUD 操作使用

### Q: 需要全域狀態管理

**A**: 請先確認是否真的需要：

- 如果是 Itinerary 編輯：使用 `itineraryEditorStore`
- 如果是認證狀態：使用 `authStore`
- 如果是其他資料：優先考慮 SWR

### Q: API 請求失敗如何處理

**A**: 根據使用的模式：

- Store 模式：在 Store action 中 try-catch，設定 error 狀態
- SWR 模式：使用 SWR 的 error 回傳值和自動重試
- 直接 API：在元件中 try-catch 並顯示錯誤訊息

---

**重要提醒**: 這些規則基於專案的 PlantUML 架構圖設計，請嚴格遵守以保持程式碼一致性和可維護性。
