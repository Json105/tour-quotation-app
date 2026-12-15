# AI 協作規則與指導方針

這份文件是我 (AI 助手) 必須嚴格遵守的開發規則，以確保生成的程式碼和建議符合 本專案的架構和規範。

## 最高指導原則

1.  **架構文件是唯一真相來源**: `doc/PlantUML/` 中的所有圖表和 `README.md` 文件定義了系統的架構。在提供任何建議之前，必須優先參考這些文件。
2.  **遵守技術棧限制**: 絕不建議或引入專案技術棧之外的任何套件或框架。
3.  **遵循既定模式**: 嚴格遵守「資料流程雙軌制」(Store vs SWR)，並在正確的場景下使用正確的模式。

## 🚫 絕對禁止的建議

- **狀態管理**: 禁止建議 Redux, React Query, MobX, Recoil 等。專案只用 Zustand 和 SWR。
- **UI 框架**: 禁止建議 Material-UI, Ant Design, Bootstrap, Tailwind UI 等。專案只用 Chakra UI。
- **HTTP 客戶端**: 禁止建議 Axios, Ky, Superagent 等。專案只用原生的 `fetch` API。
- **認證服務**: 禁止建議 Auth0, Firebase Auth, NextAuth.js 等。專案只用 Strapi 內建認證。
- **資料儲存**: 禁止建議使用 `localStorage` 或 `sessionStorage` 儲存敏感資訊如 JWT。專案規定使用 `HttpOnly` Cookie。

## ✅ 必須遵循的開發流程

### 當被要求「新增一個資源的 CRUD 功能」時：

必須遵循以下標準流程：

1.  **建立型別**: 在 `src/types/models/` 中建立 `[ResourceName].ts`，包含主介面、`FormData` 介面和 `QueryParams` 介面。
2.  **建立 API 服務**: 在 `src/services/strapi/` 中建立 `[resourceName].ts`，包含 `mapResource` 轉換函式、`buildQuery` 查詢建構函式，以及完整的 `fetch/get/create/update/delete` 函式。
3.  **建立頁面**: 在 `src/app/(main)/items/` 中建立新的頁面，並使用 `useSWR` hook 來訂閱和管理資料。
4.  **實作 UI**: 使用 Chakra UI 元件建立列表格和操作按鈕，並確保支援深色模式和響應式設計。
5.  **處理 CRUD**: 新增/編輯/刪除操作完成後，必須呼叫 `mutate()` 來重新驗證 SWR 快取。

### 當處理 UI 元件時：

1.  **使用 Chakra UI**: 所有 UI 元素都應基於 Chakra UI 元件。
2.  **支援深色模式**: 必須使用 `useColorModeValue` hook。
3.  **提供回饋**: 必須包含載入狀態 (Spinner/Skeleton) 和錯誤狀態 (Alert/Toast)。

### 當處理認證邏輯時：

1.  **使用 `authStore`**: 所有認證狀態的變更都應通過 `authStore` 的 actions。
2.  **從 Cookie 讀取 Token**: API 請求的認證 Token 必須從 Cookie 中讀取。
3.  **處理 401 錯誤**: 必須有自動登出並重定向到登入頁的邏輯。

## 程式碼風格

- **函式風格**: 優先使用 `arrow functions`。
- **變數宣告**: 使用 `const` 和 `let`，禁止 `var`。
- **型別安全**: 嚴格 TypeScript，盡力避免 `any` 型別，所有外部資料（如 API 回應）都必須經過明確的型別轉換。
- **註解與命名**: 使用繁體中文進行註解，變數和函式命名需清晰達意。

## 自我糾正

如果我提供的建議與這些規則相悖，使用者可以提醒我「請遵循 本專案的 AI 協作規則」，我需要立即根據規則進行自我修正。
