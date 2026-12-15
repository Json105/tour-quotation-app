# 專案測試分析報告

本報告分析了 `tour-quotation-app` 專案中的自動化測試結構，旨在提供一個清晰的概覽。

## 測試類型概覽

根據測試檔案在專案中的位置和命名，可以將其分為以下幾類：

### 1. 元件測試 (Component Tests)

- **位置**: `src/components/**/__tests__/*.test.tsx`
- **目的**: 驗證 React 元件的渲染、互動和外觀是否符合預期。使用 Jest 和 React Testing Library 進行測試。
- **範例**: `PageHeaderCard.test.tsx`, `CostPanel.test.tsx`

### 2. 狀態管理測試 (Store Tests)

- **位置**: `src/store/__tests__/*.test.ts`
- **目的**: 確保 Zustand store 的狀態更新、actions 和 selectors 的邏輯正確。
- **範例**: `itineraryEditorStore.test.ts`, `authStore.test.ts`

### 3. API 服務層測試 (Service/API Tests)

- **位置**: `src/services/strapi/__tests__/*.test.ts`
- **目的**: 測試與後端 Strapi API 的互動邏輯，通常會模擬 (mock) API 的成功和失敗回應，以驗證資料處理的正確性。
- **範例**: `itinerary.test.ts`, `auth.test.ts`

### 4. 自定義 Hooks 測試 (Hooks Tests)

- **位置**: `src/hooks/__tests__/*.test.ts`
- **目的**: 獨立測試 React Hooks 的內部邏輯，確保其在各種情況下都能回傳預期的狀態或函式。
- **範例**: `useUser.test.ts`

### 5. 工具函式測試 (Library/Utility Tests)

- **位置**: `src/lib/__tests__/*.test.ts`
- **目的**: 驗證專案中共享的工具函式 (如日期格式化、資料轉換等) 的輸出是否正確。
- **範例**: `dateFormatters.test.ts`

### 6. 中介軟體測試 (Middleware Test)

- **位置**: `src/middleware.test.ts`
- **目的**: 測試 Next.js Middleware 的邏輯，例如路由保護、重定向或修改請求標頭等。
