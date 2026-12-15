# Tour Quotation & Itinerary Platform (`WanderTour`)

[English](#english) | [繁體中文](#繁體中文)

---

## English

A full-stack travel agency itinerary planning, resource database, cost estimation, and quotation platform supporting B2C/B2B pricing, instant PDF quotation & confirmation sheet generation, login-free public itinerary views, and a modular Python ETL pipeline for batch data ingestion.

### About This Project & My Contributions

> This repository is a **sanitized team collaboration portfolio** (all real business figures, credentials, and client identifiers have been removed) showcasing cross-functional technical support, automation scripting, and system troubleshooting capabilities.

My primary responsibilities focused on **data ingestion automation, REST API troubleshooting, and frontend maintenance**:

- **Python ETL Batch Ingestion Pipeline (Primary Ownership)**: Designed and refactored the 4-stage CLI toolchain under [`tools/`](tools/) ([`tools/etl/`](tools/etl/)) to automate regional Excel pricing sheet transformation, region code mapping, idempotent Strapi REST API upserts, pre-fetched media deduplication, and regex-based image-to-attraction linking — complete with `--dry-run` offline simulation, `urllib3.Retry` backoff retries, and a 29-test `pytest` unit/E2E suite. 👉 **Reviewers & interviewers: please start with [`tools/README.md`](tools/README.md)**.
- **Frontend Collaboration & Testing Maintenance**: Assisted with itinerary/customer UI display adjustments, search/filter logic updates, form validation troubleshooting, and component test maintenance.

### Key Features

- **Itinerary Management**: Multi-day itinerary planning (attractions, meals, hotels, transportations), flight schedules, template cloning, order status tracking (`draft` / `published` / `booked` / `closed`), and customer linking.
- **Resource Database**: CRUD management with search, pagination, region code filtering, and multi-image uploads for attractions, meals, hotels, and vehicles (daily rate, overtime, extra mileage, and driver allowance).
- **Customer Management**: Customer directory CRUD with direct navigation to linked itineraries.
- **Cost & Quotation Engine**: Automated cost aggregation (transportation, accommodation, meals, tickets, insurance), JPY-to-TWD exchange rate conversion, and B2C (direct) / B2B (wholesale) margin calculation.
- **PDF Export & Public Sharing**: Client-ready Quotation & Confirmation Sheet PDF generation via `@react-pdf/renderer`, plus token-scoped public view pages.
- **Python ETL Toolchain**: 4-stage modular CLI pipeline with offline synthetic sample data generator and automated test coverage (`tools/`).

### Tech Stack

- **Frontend**: Next.js 15 (App Router), React 18, TypeScript, Chakra UI, Tailwind CSS, Framer Motion, Swiper
- **State & Data Fetching**: SWR (list fetching, caching & revalidation) + Zustand (`useItineraryEditorStore` & `useAuthStore`)
- **Backend / CMS**: Strapi CMS (JWT auth stored in `auth_token` cookie)
- **Forms & PDF**: `react-hook-form`, `@react-pdf/renderer`, `react-markdown`, `date-fns`, `qs`
- **Testing & Quality**: Jest 30, React Testing Library, ESLint, Prettier, Husky + `lint-staged`
- **Data Engineering**: Python 3, `pandas`, `openpyxl`, `requests` (with `urllib3.Retry`), `pytest`, `Pillow`

### Routes

- **Auth (`src/app/(auth)/`)**: `/login`
- **Dashboard (`src/app/(main)/`)**:
  - `/itineraries`, `/itineraries/[id]` (itinerary list & editor)
  - `/items`, `/items/attractions`, `/items/meals`, `/items/hotels`, `/items/transportations`
  - `/customers`
- **Public Views (`src/app/(public)/`)**:
  - `/view-itinerary/[id]`, `/view-itinerary2/[id]`
  - `/view-itinerary-quotation/[id]`
  - `/view-itinerary-confirmation-sheet/[id]`

### Project Structure

```text
.
├── src/
│   ├── app/                  # Next.js App Router pages & layouts
│   │   ├── (auth)/           # Authentication pages
│   │   ├── (main)/           # Authenticated workspace pages
│   │   └── (public)/         # Public shareable views
│   ├── components/           # Feature UI components (incl. pdf/ & __tests__/)
│   ├── hooks/                # Custom React hooks (useItemList, useItinerary, useUser)
│   ├── lib/                  # Shared utilities
│   ├── services/strapi/      # Strapi API service layer & mappers
│   ├── store/                # Zustand stores
│   ├── styles/               # Chakra UI theme, design tokens & business config
│   └── types/models/         # TypeScript domain models
├── public/                   # Static assets & sanitized demo brand logos
├── tools/                    # Modular Python ETL pipeline & pytest suite
├── doc/                      # Architecture, API, business logic, PlantUML & deployment docs
├── docs/                     # Supplemental feature specifications
└── ecosystem.config.js       # PM2 process configuration
```

### Getting Started

#### Prerequisites

- Node.js >= 18.0.0
- Yarn >= 1.22
- A running Strapi CMS backend instance (for full web app usage; Python ETL `--dry-run` & tests run offline)

#### Installation & Setup

1. Clone and install dependencies:

```bash
git clone https://github.com/Json105/tour-quotation-app.git
cd tour-quotation-app
yarn install
```

2. Configure environment variables:

```bash
cp .env.example .env.local
```

Update `.env.local` with your Strapi endpoints and tokens:

| Variable                               | Description                      | Example                                 |
| -------------------------------------- | -------------------------------- | --------------------------------------- |
| `NEXT_PUBLIC_STRAPI_API_URL`           | Strapi REST API base URL         | `http://localhost:1337/api`             |
| `NEXT_PUBLIC_STRAPI_MEDIA_URL`         | Strapi media server URL          | `http://localhost:1337`                 |
| `NEXT_PUBLIC_STRAPI_API_TOKEN`         | Strapi API Token                 | `your_strapi_api_token_here`            |
| `NEXT_PUBLIC_VIEW_ITINERARY_API_TOKEN` | Read-only token for public views | `your_public_view_itinerary_token_here` |

3. Start the development server at `http://localhost:3000`:

```bash
yarn dev
```

#### Common Commands

| Command                   | Description                                                            |
| ------------------------- | ---------------------------------------------------------------------- |
| `yarn dev`                | Start Next.js development server                                       |
| `yarn build`              | Run Jest tests and build production bundle (`yarn test && next build`) |
| `yarn start`              | Start production server                                                |
| `yarn test`               | Run Jest frontend test suite                                           |
| `yarn test -- --watch`    | Run Jest in watch mode                                                 |
| `yarn test -- --coverage` | Generate test coverage report                                          |
| `yarn lint`               | Run ESLint checks                                                      |
| `yarn format`             | Format codebase with Prettier                                          |

### Python ETL Batch Importer (`tools/`)

`tools/` provides a testable Excel cleaning, Strapi idempotent sync, and media linking CLI along with a synthetic sample generator:

```bash
# Install Python dependencies and run the ETL test suite
pip install -r tools/requirements.txt
python -m pytest tools/tests -v

# Generate synthetic sample data and preview offline with --dry-run
python tools/sample_data/generate_sample_data.py
python tools/1_excel_importer_create.py --file tools/sample_data/output/item_database_template.xlsx --all-sheets --dry-run
```

See [tools/README.md](tools/README.md) for architecture diagrams and full CLI documentation.

### Deployment

```bash
# Direct build & start
yarn build
yarn start

# Or run via PM2
yarn build
pm2 start ecosystem.config.js
```

### Documentation

Additional design and business documentation in `doc/`:

- [System Overview](doc/system-overview.md)
- [Architecture](doc/architecture.md)
- [API Specification](doc/api-specification.md)
- [Business Logic](doc/business-logic.md)
- [Cost Calculation](doc/成本計算.md)
- [Deployment Guide](doc/deployment-guide.md)

---

## 繁體中文

一套為旅行社設計的全端行程規劃、資源資料庫管理、成本試算與報價平台，支援直客／同業雙模式報價、PDF 報價單與確認單即時輸出、免登入公開檢視頁面，並內建模組化的 Python ETL 資料批次匯入工具鏈。

### 關於此專案與我的貢獻

> 本專案為**已完成資料脫敏之團隊協作系統作品集**（移除所有真實商業資訊、憑證與客戶資料），旨在展示跨團隊技術支援、自動化腳本開發與系統問題排查能力。

我在本專案中主要負責**資料導入自動化、API 除錯與前端協作維護**：

- **Python ETL 資料批次匯入工具鏈（主要開發）**：設計並重構 [`tools/`](tools/) 四階段 CLI 工具（[`tools/etl/`](tools/etl/)），自動化處理區域 Excel 料金表清洗、地區編碼映射、Strapi REST API 冪等同步、Media Library 預取去重上傳與正規表示式圖片關聯；支援 `--dry-run` 離線預演、`urllib3.Retry` 退避重試與 `pytest` 單元／端對端測試（29 項測試）。👉 **面試官請優先檢閱 [`tools/README.md`](tools/README.md)**。
- **前端功能協作與測試維護**：參與既有行程／客戶管理介面的資料顯示調整、搜尋篩選邏輯修改與元件測試補充，協助排查表單驗證與 API 串接問題。

### 核心功能

#### 行程管理

- 多天數行程規劃與每日細項編排（景點、餐食、飯店、交通）
- 航班資訊維護與行程範本複製
- 行程狀態追蹤：草稿（`draft`）、已發布（`published`）、已下訂（`booked`）、已結案（`closed`）
- 行程發布控制與客戶資料關聯

#### 項目資料庫

- **景點管理**：景點資訊、門票成本、官網連結、地區編碼與多圖管理
- **餐食管理**：餐廳資訊、餐點成本、地區編碼與備註管理
- **飯店管理**：住宿資訊、房型與價格設定
- **交通管理**：車型設定、每日車價、超時費、超公里費與司機餐宿費用
- 支援關鍵字搜尋、分頁與即時資料更新

#### 客戶管理

- 客戶資料新增、編輯、刪除與查詢
- 與現有行程關聯，並支援從客戶列表直接跳轉至對應行程編輯頁面

#### 成本計算與報價

- 自動彙整各項成本：交通費（基本車資、超時費、超公里費、司機餐宿）、住宿、餐食、景點門票與保險費用
- 支援匯率轉換與直客／同業雙模式報價計算

#### 文件輸出與公開檢視

- 使用 `@react-pdf/renderer` 匯出**報價單 PDF** 與**確認單 PDF**
- 提供免登入的公開檢視頁面（行程展示、報價單檢視、確認單檢視）

#### Python ETL 資料批次匯入工具鏈

- 提供 4 階段 CLI 工具（`tools/0_*.py` ~ `tools/3_*.py`）與核心套件 `tools/etl/`，支援區域料金 Excel 轉檔、冪等 Upsert、Media Library 預取去重上傳、正規表示式檔名自動關聯、`--dry-run` 離線模擬與 `pytest` 自動化測試。
- 詳細架構與執行範例請見 [tools/README.md](tools/README.md)。

### 技術架構

- **Frontend**：Next.js 15 (App Router)、React 18、TypeScript、Chakra UI、Tailwind CSS、Framer Motion、Swiper
- **狀態與資料管理**：
  - **SWR**：列表資料抓取、快取與背景重新驗證
  - **Zustand**：行程編輯器狀態（`useItineraryEditorStore`）與認證狀態（`useAuthStore`）
- **Backend / CMS**：Strapi CMS（JWT 認證，Token 儲存於 Cookie `auth_token`）
- **表單與文件輸出**：`react-hook-form`、`@react-pdf/renderer`、`react-markdown`、`date-fns`、`qs`
- **測試與程式碼品質**：Jest 30、React Testing Library、ESLint、Prettier、Husky + `lint-staged`
- **資料工程工具鏈**：Python 3、`pandas`、`openpyxl`、`requests`（含 `urllib3.Retry` 退避重試）、`pytest`

### 路由結構

- **認證頁面 (`src/app/(auth)/`)**
  - `/login`：使用者登入頁
- **後台管理頁面 (`src/app/(main)/`)**
  - `/itineraries`：行程列表
  - `/itineraries/[id]`：行程編輯與報價計算頁
  - `/items`：項目總覽
  - `/items/attractions`：景點管理
  - `/items/meals`：餐食管理
  - `/items/hotels`：飯店管理
  - `/items/transportations`：交通管理
  - `/customers`：客戶管理
- **公開檢視頁面 (`src/app/(public)/`)**
  - `/view-itinerary/[id]`：公開行程展示頁
  - `/view-itinerary2/[id]`：公開行程展示頁（新版版型）
  - `/view-itinerary-quotation/[id]`：公開報價單檢視頁
  - `/view-itinerary-confirmation-sheet/[id]`：公開確認單檢視頁

### 專案目錄結構

```text
.
├── src/
│   ├── app/                  # Next.js App Router 頁面與全域設定
│   │   ├── (auth)/           # 登入相關頁面
│   │   ├── (main)/           # 需登入的主功能頁面
│   │   └── (public)/         # 免登入公開檢視頁面
│   ├── components/           # 依模組拆分的 UI 元件（含 pdf/ 與 __tests__/）
│   ├── hooks/                # 自定義 React Hooks（useItemList, useItinerary, useUser）
│   ├── lib/                  # 共用工具函式
│   ├── services/strapi/      # Strapi API 服務層與資料映射
│   ├── store/                # Zustand 狀態管理
│   ├── styles/               # Chakra UI 主題、Design Tokens 與業務狀態設定
│   └── types/models/         # TypeScript 資料模型型別定義
├── public/                   # 靜態資源與示範品牌圖片
├── tools/                    # Python ETL 模組化工具鏈與 pytest 測試套件
├── doc/                      # 系統架構、API、業務邏輯、成本計算與 PlantUML 文件
├── docs/                     # 功能規格補充文件
└── ecosystem.config.js       # PM2 啟動設定
```

### 開發環境設置

#### 環境需求

- Node.js >= 18.0.0
- Yarn >= 1.22
- 可連線的 Strapi CMS 後端服務

#### 安裝與啟動

1. 複製專案並安裝依賴：

```bash
git clone https://github.com/Json105/tour-quotation-app.git
cd tour-quotation-app
yarn install
```

2. 設定環境變數：

```bash
cp .env.example .env.local
```

編輯 `.env.local`，填入對應的 Strapi API 位址與 Token：

| 變數名稱                               | 說明                             | 範例值                                  |
| -------------------------------------- | -------------------------------- | --------------------------------------- |
| `NEXT_PUBLIC_STRAPI_API_URL`           | Strapi REST API 基礎位址         | `http://localhost:1337/api`             |
| `NEXT_PUBLIC_STRAPI_MEDIA_URL`         | Strapi 媒體檔案伺服器位址        | `http://localhost:1337`                 |
| `NEXT_PUBLIC_STRAPI_API_TOKEN`         | Strapi API Token                 | `your_strapi_api_token_here`            |
| `NEXT_PUBLIC_VIEW_ITINERARY_API_TOKEN` | 公開行程檢視頁專用唯讀 API Token | `your_public_view_itinerary_token_here` |

3. 啟動開發伺服器：

```bash
yarn dev
```

開啟瀏覽器訪問 `http://localhost:3000`。

#### 常用指令

| 指令                      | 說明                                                    |
| ------------------------- | ------------------------------------------------------- |
| `yarn dev`                | 啟動 Next.js 開發伺服器                                 |
| `yarn build`              | 執行單元測試並建置生產版本（`yarn test && next build`） |
| `yarn start`              | 啟動生產環境伺服器                                      |
| `yarn test`               | 執行 Jest 前端測試套件                                  |
| `yarn test -- --watch`    | 以 Watch 模式執行測試                                   |
| `yarn test -- --coverage` | 產生測試覆蓋率報告                                      |
| `yarn lint`               | 執行 ESLint 檢查                                        |
| `yarn format`             | 使用 Prettier 格式化程式碼                              |

### 資料批次匯入工具 (`tools/`)

`tools/` 提供完整的 Excel 清洗、Strapi 冪等匯入與圖片關聯 CLI，亦內建脫敏示範資料產生器供離線驗證：

```bash
# 安裝 Python 依賴與執行 ETL 單元/端對端測試
pip install -r tools/requirements.txt
python -m pytest tools/tests -v

# 產生示範資料並離線測試 --dry-run
python tools/sample_data/generate_sample_data.py
python tools/1_excel_importer_create.py --file tools/sample_data/output/item_database_template.xlsx --all-sheets --dry-run
```

完整設計細節與指令參數請參閱 [tools/README.md](tools/README.md)。

### 部署

#### 直接建置啟動

```bash
yarn build
yarn start
```

#### 使用 PM2

專案根目錄已附帶 `ecosystem.config.js`：

```bash
yarn build
pm2 start ecosystem.config.js
```

### 相關文件

更多架構設計與業務邏輯細節請參閱 `doc/` 目錄：

- [系統概覽](doc/system-overview.md)
- [系統架構](doc/architecture.md)
- [API 規格](doc/api-specification.md)
- [業務邏輯](doc/business-logic.md)
- [成本計算說明](doc/成本計算.md)
- [部署指南](doc/deployment-guide.md)
