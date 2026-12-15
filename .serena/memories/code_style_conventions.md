# 程式碼風格與慣例

## TypeScript 設定

- 使用嚴格模式 (`"strict": true`)
- 路徑別名：`@/*` 對應 `./src/*`
- 完整的型別定義在 `src/types/models/` 目錄

## 程式碼風格

- **ESLint**: 使用 Next.js 推薦配置
- **Prettier**: 自動格式化程式碼
- **命名慣例**:
  - 檔案名：kebab-case (如 `itinerary-store.ts`)
  - 組件名：PascalCase (如 `ItineraryForm`)
  - 變數/函數：camelCase (如 `handleSubmit`)
  - 常數：UPPER_SNAKE_CASE (如 `ITINERARY_SPACING`)

## 組件架構

- 使用 Chakra UI 設計系統
- 響應式設計優先
- 支援深色/淺色主題
- 組件按功能模組分類組織

## 狀態管理

- 使用 Zustand 進行狀態管理
- 每個功能模組有獨立的 store (如 `authStore`, `itineraryStore`)
- 使用 cookies 存儲認證資訊

## 註解要求

- 所有程式碼都需要繁體中文註解
- 複雜邏輯需要詳細說明
- 介面定義需要完整的 TypeScript 類型註解
