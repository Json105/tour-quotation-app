# 旅遊報價系統 - AI 助手提示詞集合

> 這些是針對 旅遊行程報價系統的專用提示詞，可以直接複製給 AI 助手使用。

## 🔧 開發相關提示詞

### 新增資源 CRUD 功能

```
請根據 旅遊報價系統的架構規則，為 [資源名稱] 創建完整的 CRUD 功能：

1. 在 src/types/models/ 創建型別定義，包含：
   - 基本介面 (含 id, documentId, createdAt 等)
   - FormData 介面 (排除系統欄位)
   - QueryParams 介面 (搜尋、分頁、排序)

2. 在 src/services/strapi/ 創建 API 服務，包含：
   - mapResource 轉換函數
   - buildQuery 查詢建構函數
   - fetch/get/create/update/delete 函數

3. 頁面使用 SWR 模式：
   - 列表使用 useSWR 訂閱資料
   - CRUD 操作後觸發 mutate()
   - 包含 Suspense 和錯誤處理

4. UI 使用 Chakra UI，支援深色模式，包含繁體中文註解。

參考現有的 Attraction 實作模式。
```

### 修改資料流程

```
請檢查我的程式碼是否符合 旅遊報價系統的資料流程規則：

Store 模式僅限於：
- Itinerary 編輯 (useItineraryEditorStore)
- 認證狀態 (useAuthStore)

SWR 模式用於：
- 所有列表頁面 (Attractions, Hotels, Meals, Transportations)
- 一般 CRUD 操作

請指出任何不符合規則的地方並提供修正建議。
```

### UI 元件開發

```
請使用 Chakra UI 創建 [元件名稱]，需求：

1. 使用 useColorModeValue 支援深色模式
2. 響應式設計 (base, md, lg 斷點)
3. 符合 旅遊報價系統的設計風格
4. 包含適當的載入狀態和錯誤處理
5. 繁體中文介面
6. TypeScript 嚴格型別定義

不要使用其他 UI 庫或 DOM 直接操作。
```

## 🐛 除錯相關提示詞

### 認證問題除錯

```
我遇到認證相關的問題，請檢查：

1. 是否正確使用 Strapi 內建認證 (/auth/local)
2. JWT Token 是否正確儲存在 Cookie 中
3. API 請求是否包含 Bearer ${token} 標頭
4. 是否有自動登出機制處理 401 錯誤

請不要建議外部認證服務，系統使用 Strapi CMS 內建認證。
```

### SWR 快取問題

```
我的 SWR 快取有問題，請檢查：

1. SWR key 是否正確設定 (格式: ['resource', params])
2. CRUD 操作後是否呼叫 mutate() 重新驗證
3. 是否正確處理 error 和 isValidating 狀態
4. suspense 模式是否正確設定

這是 旅遊報價系統，主要資料訂閱使用 SWR，不要建議 React Query。
```

### 型別錯誤除錯

```
請檢查我的 TypeScript 型別定義是否符合 旅遊報價系統規範：

1. 型別檔案是否放在 src/types/models/
2. 是否包含完整的 Resource, ResourceFormData, ResourceQueryParams
3. Strapi 資料轉換是否有 mapResource 函數
4. 是否避免使用 any 型別

請提供符合 系統架構的修正建議。
```

## 🎨 程式碼審查提示詞

### 程式碼風格檢查

```
請檢查我的程式碼是否符合 旅遊報價系統的程式碼風格：

✅ 檢查項目：
- 使用 arrow functions (不用 function declarations)
- 使用 const/let (不用 var)
- 嚴格 TypeScript 型別定義
- Chakra UI 元件 (不用其他 UI 庫)
- 繁體中文註解和錯誤訊息
- 正確的資料流程模式 (Store vs SWR)

❌ 禁止項目：
- Material-UI, Ant Design 等其他 UI 庫
- Redux, React Query 等其他狀態管理
- axios 等其他 HTTP 客戶端
- Auth0, Firebase 等外部認證
- localStorage/sessionStorage (應用 Cookie)

請指出需要改進的地方。
```

### 架構合規性檢查

```
請根據 旅遊報價系統的 PlantUML 架構圖 (doc/PlantUML/) 檢查我的程式碼：

1. 資料流程是否正確 (Store vs SWR vs 直接 API)
2. 檔案結構是否符合約定
3. API 服務層是否正確實作
4. 錯誤處理策略是否適當
5. 是否遵守技術棧限制

這是 Next.js 15 + Zustand + SWR + Chakra UI + Strapi 的專案。
```

## 📚 學習相關提示詞

### 了解專案架構

```
請解釋 旅遊行程報價系統的架構特點：

1. 為什麼 Itinerary 使用 Store 而其他資源使用 SWR？
2. 認證流程是如何設計的？
3. 錯誤處理在不同模式下有什麼差異？
4. 資料模型的設計原則是什麼？

請參考 doc/PlantUML/ 的架構圖進行說明。
```

### 最佳實踐詢問

```
在 旅遊報價系統中，[特定場景] 的最佳實踐是什麼？

請考慮：
1. 符合既定的架構模式
2. 技術棧限制 (Next.js 15 + Zustand + SWR + Chakra UI)
3. 與 Strapi 後端的整合
4. 使用者體驗和效能

請提供具體的程式碼範例。
```

## 🚀 部署相關提示詞

### 環境設定檢查

```
請檢查 旅遊報價系統的環境設定是否正確：

1. 是否設定了 NEXT_PUBLIC_STRAPI_API_URL
2. 是否設定了 NEXT_PUBLIC_VIEW_ITINERARY_API_TOKEN (公開檢視用)
3. Strapi 後端的 CORS 設定是否正確
4. JWT 認證設定是否符合前端期望

這是 Next.js + Strapi 的架構。
```

## 💡 使用技巧

### 1. 組合使用

可以將多個提示詞組合使用，例如：

```
[新增資源 CRUD 功能] + [程式碼風格檢查] + [架構合規性檢查]
```

### 2. 加入具體情境

在提示詞前加入具體情境：

```
我正在開發 旅遊報價系統的 [功能名稱]，[具體提示詞]
```

### 3. 參考現有程式碼

提示詞中可以指定參考現有實作：

```
請參考 src/app/(main)/items/attractions/page.tsx 的實作模式
```

---

**提醒**: 這些提示詞基於專案的 PlantUML 架構圖設計，確保 AI 助手的回應符合系統架構。
