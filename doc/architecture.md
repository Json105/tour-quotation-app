# 系統架構說明（進階版）

本專案為旅遊行程管理平台，採用現代化全端架構，強調模組化、型別安全與自動化測試。

## 架構分層與責任

### 前端

- **Next.js (App Router)**：負責頁面路由、SEO、Server/Client Rendering。
- **Chakra UI**：統一 UI 樣式，支援主題切換與響應式設計。
- **Zustand**：全域狀態管理，資料流單向、易於追蹤。
- **SWR**：資料快取與自動重取，提升效能與體驗。
- **TypeScript**：靜態型別檢查，減少 runtime bug。
- **Jest**：單元測試，確保元件與邏輯正確。

### API 層

- **/src/services/**：以 axios 封裝所有 API 呼叫，集中管理錯誤處理、權限驗證、資料轉換。
- **API 錯誤攔截**：統一處理 401/403/500 等狀態，並自動跳轉登入或顯示錯誤提示。

### 型別定義

- **/src/types/**：所有資料結構集中管理，前後端型別一致，方便維護與擴充。

### 元件化

- **/src/components/common/**：共用元件（按鈕、輸入框、Badge 等）
- **/src/components/itineraries/**：行程相關元件（如 ItineraryPanel、ItemSelector）
- **/src/components/layout/**：頁面佈局與導航

## 資料流與互動流程

1. 使用者操作 UI（如新增行程、選擇景點）
2. 觸發 Zustand action 或 API 請求
3. API 回傳資料後，Zustand 狀態自動更新
4. UI 元件根據狀態自動重新渲染
5. 所有異常皆有 toast/error boundary 處理

## 安全性與權限

- 登入驗證採 JWT，token 儲存於 Cookie
- API 層自動帶入 token，未授權自動跳轉登入
- 重要操作皆有權限檢查

## 測試與品質

- pre-commit hook 強制執行 ESLint、Jest
- CI/CD 可串接自動化測試
- 主要元件皆有單元測試

## 可擴充性

- 新增模組僅需於 components、services、types 增加對應檔案
- 支援多語系、主題切換
- API 路徑與資料結構皆易於擴充

## 參考檔案

- [`src/app/layout.tsx`](../src/app/layout.tsx:1)
- [`src/store/`](../src/store/)
- [`src/services/`](../src/services/)
- [`src/types/`](../src/types/)
