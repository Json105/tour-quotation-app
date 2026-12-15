# 旅遊行程報價系統 - PlantUML 架構圖表

這個資料夾包含了 旅遊行程報價系統的完整架構圖表，使用 PlantUML 格式繪製，用於說明系統的資料流程、架構設計和元件關係。

## 圖表清單

### 1. 系統架構圖 (01_system_architecture.puml)

- **目的**: 展示整體系統架構
- **內容**: 前端技術棧、狀態管理層、服務層、後端整合
- **重點**: 區分 Store 模式 vs SWR 模式的使用場景

### 2. Itinerary 編輯流程序列圖 (02_itinerary_edit_sequence.puml)

- **目的**: 展示行程編輯的完整資料流程
- **模式**: 使用 Zustand Store 管理狀態
- **重點**: 持久化編輯狀態、isDirty 追蹤、智慧圖片篩選

### 3. SWR CRUD 流程序列圖 (03_swr_crud_sequence.puml)

- **目的**: 展示 Attractions/Hotels/Meals/Transportations 的 CRUD 操作
- **模式**: 使用 SWR Hook 管理快取和資料訂閱
- **重點**: 自動快取管理、背景重新驗證、錯誤重試

### 4. 認證流程序列圖 (04_authentication_sequence.puml)

- **目的**: 展示使用者認證、權限檢查、Token 管理
- **內容**: 登入、登出、路由保護、API 認證、公開頁面訪問
- **重點**: Cookie 管理、自動登出、權限分級

### 5. 資料模型類別圖 (05_data_models_class.puml)

- **目的**: 展示所有 TypeScript 型別定義和關係
- **內容**: 核心模型、查詢參數、表單資料、列舉型別
- **重點**: 型別繼承關係、資料結構設計

### 6. 錯誤處理流程圖 (06_error_handling_flow.puml)

- **目的**: 展示不同場景下的錯誤處理策略
- **內容**: Store 錯誤、SWR 錯誤、直接 API 錯誤
- **重點**: 錯誤分類、重試機制、使用者體驗

### 7. 元件架構圖 (07_component_architecture.puml)

- **目的**: 展示頁面元件如何訂閱不同的資料來源
- **內容**: 頁面層、狀態管理層、API 服務層的連接關係
- **重點**: 資料訂閱模式的區分和應用

### 8. 共用搜尋篩選分頁流程圖 (08_shared_search_pagination_flow.puml)

- **目的**: 展示 Items 頁面與行程編輯器中共用的搜尋篩選分頁流程
- **內容**: useItemList Hook、Items 頁面、ItineraryItemsPanel、ItemSearchDialog 的完整互動流程
- **重點**: 共用資料邏輯、不同使用場景的配置差異、搜尋狀態管理

### 9. 搜尋組件架構圖 (09_search_components_architecture.puml)

- **目的**: 展示搜尋篩選相關組件的架構關係和資料流向
- **內容**: 頁面層、共用組件層、資料管理層的依賴關係和配置差異
- **重點**: 組件重用、外部/內部搜尋控制模式、型別定義關係

## 資料流程模式總結

### Store 模式 (Zustand)

**使用場景**: 僅用於 Itinerary 編輯

- `itineraryStore`: 行程列表和詳細資料
- `itineraryEditorStore`: 行程編輯專用
- `authStore`: 認證狀態管理

**特點**:

- 持久化編輯狀態
- 支援離線編輯
- 追蹤 isDirty 狀態
- 手動重試機制

### SWR 模式

**使用場景**: 所有列表及 CRUD 操作

- Attractions (景點)
- Hotels (飯店)
- Meals (餐食)
- Transportations (交通)

**特點**:

- 自動快取管理
- 背景重新驗證
- 重複請求去除
- 自動錯誤重試
- 離線支援

### 直接 API 模式

**使用場景**: 公開頁面

- 公開行程檢視
- 確認單檢視
- 報價單檢視

**特點**:

- 無需認證 (使用公開 Token)
- 即時載入
- 簡化的錯誤處理

## 共用搜尋篩選架構說明

系統設計了統一的搜尋篩選分頁架構，通過 `useItemList` Hook 提供一致的使用體驗：

### 核心組件

#### useItemList Hook (共用資料邏輯)

- **狀態管理**: 搜尋輸入、實際搜尋參數、分頁狀態、載入狀態
- **SWR 整合**: 自動快取、背景重新驗證、錯誤處理
- **配置靈活性**: 支援標準分頁模式和選擇器模式

#### 標準頁面模式 (Items 管理)

- **頁面**: AttractionsPage, HotelsPage, MealsPage, TransportationsPage
- **配置**: `{defaultLimit: 10, enablePagination: true, suspense: true}`
- **特點**: 完整的 CRUD 操作、表格顯示、後端分頁

#### 選擇器模式 (行程編輯)

- **組件**: ItineraryItemsPanel → ItemSearchDialog
- **配置**: `{defaultLimit: 100, enablePagination: false, suspense: false}`
- **特點**: 大量載入、前端分頁、項目選擇

### 搜尋控制模式

#### 外部控制模式 (推薦)

- **使用場景**: ItineraryItemsPanel
- **實作方式**: 父組件透過 useItemList Hook 管理狀態，傳遞 props 給 ItemSearchDialog
- **優點**: API 層面搜尋、更好的性能、統一的狀態管理

#### 內部控制模式 (相容)

- **使用場景**: ItemSearchDialog 獨立使用
- **實作方式**: 組件內部管理搜尋狀態，使用前端過濾
- **優點**: 向下相容、組件獨立性

### 組件重用設計

所有搜尋篩選相關的 UI 組件都可以跨場景重用：

- **SearchInputGroup**: 搜尋輸入框組件
- **PaginationControls**: 分頁控制組件
- **SuspenseTableWrapper**: 表格載入包裝組件
- **ItemSearchDialog**: 項目選擇對話框

## 技術架構說明

### 前端技術棧

- **框架**: Next.js 15 (App Router)
- **語言**: TypeScript
- **UI 庫**: Chakra UI
- **狀態管理**: Zustand + SWR
- **HTTP 客戶端**: fetch API (原生)
- **認證**: Cookie + JWT

### 後端整合

- **CMS**: Strapi
- **資料庫**: (由 Strapi 管理)
- **檔案儲存**: (由 Strapi 管理)
- **認證**: Strapi 內建認證系統

### 資料流程層級

1. **展示層**: React 元件
2. **狀態管理層**: Zustand Store + SWR Cache
3. **服務層**: API Services (型別轉換、錯誤處理)
4. **通訊層**: HTTP 請求
5. **後端層**: Strapi CMS

## 如何閱讀圖表

1. **從架構圖開始**: 了解整體系統結構
2. **查看序列圖**: 理解特定操作的詳細流程
3. **參考類別圖**: 了解資料結構設計
4. **檢視元件圖**: 理解元件間的連接關係
5. **參考錯誤處理圖**: 了解異常情況的處理策略

## 圖表工具

這些圖表使用 PlantUML 格式，可以透過以下方式檢視：

1. **VS Code**: 安裝 PlantUML 擴充套件
2. **線上工具**: [PlantUML Online Server](http://www.plantuml.com/plantuml/uml/)
3. **本地工具**: 安裝 PlantUML CLI 工具

## 維護說明

當系統架構或資料流程發生變更時，請相應更新這些圖表：

- **新增功能**: 更新相關的序列圖和架構圖
- **修改資料模型**: 更新類別圖
- **變更錯誤處理**: 更新錯誤處理流程圖
- **調整元件結構**: 更新元件架構圖

每次更新後，請確認圖表與實際實作保持一致。
