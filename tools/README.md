# Strapi Excel & Media ETL Pipeline (`tools/`)

[English](#english) | [繁體中文](#繁體中文)

---

## English

A modular, tested Python CLI toolchain that ingests regional travel attraction pricing Excel workbooks and local image assets into Strapi CMS — handling cleaning, standardization, idempotent upserts, and automated media linking.

### 4-Stage ETL Workflow

```mermaid
flowchart LR
    S0["0_transfer_data.py<br/>Excel Pricing Transform + Region Code Mapping"] --> S1["1_excel_importer_create.py<br/>Idempotent Upsert (Attractions/Meals/Transport/Hotels)"]
    S1 --> S2["2_excel_upload_pics.py<br/>Pre-fetched Cache Dedup + Batch Upload"]
    S2 --> S3["3_excel_importer_image.py<br/>Regex Filename Parsing + Auto Relation Link"]
```

### Engineering Highlights

- **Layered Architecture & Pure Transformers**: Decouples env config (`etl/config.py`), data cleaning & transformations (`etl/transformers.py`), HTTP client (`etl/strapi_client.py`), and structured reporting (`etl/reporting.py`), enabling full offline unit testing.
- **Resilient HTTP & Backoff Retries**: `StrapiClient` leverages `requests.Session` connection pooling with `urllib3.Retry` exponential backoff on `429 / 500 / 502 / 503 / 504`, plus URL-encoded `params` for names containing `&` or `#`.
- **N+1 Query Elimination & Full Pagination**: Pre-fetches the entire Strapi Media Library into a `set` cache for O(1) duplicate checks prior to uploading, and paginates through all media pages during image linking.
- **Defensive Data Cleaning**: Safely normalizes multi-line Excel headers, `NaN` / `inf`, comma-formatted numeric strings (e.g., `"1,500"`), and half/full-width parenthetical suffixes (`Spot(Spring).jpg`, `Spot（Winter）.png`).
- **Dry-Run Mode & Unified Exit Codes**: Every stage supports `--dry-run` offline preview and emits an `ExecutionReport` summary with proper exit status (`0` on success, `1` on failure) for CI/CD integration.

### Directory Structure

```text
tools/
├── 0_transfer_data.py              # Stage 0 CLI: Regional pricing transform & region mapping
├── 1_excel_importer_create.py      # Stage 1 CLI: Multi-sheet idempotent sync to Strapi
├── 2_excel_upload_pics.py          # Stage 2 CLI: Recursive image scan & dedup upload
├── 3_excel_importer_image.py       # Stage 3 CLI: Filename parsing & media relation update
├── etl/                            # Shared core package
│   ├── config.py                   # Env validation, region map & logging setup
│   ├── reporting.py                # Outcome counters & formatted summary report
│   ├── strapi_client.py            # Session-backed Strapi client with retry & pagination
│   └── transformers.py             # Pure cleaners, payload builders & Excel transfer
├── sample_data/
│   └── generate_sample_data.py     # Sanitized synthetic Excel & sample image generator
├── tests/                          # pytest unit & end-to-end test suite
├── requirements.txt
└── .env.example
```

### Quick Local Demo (Works Offline Without Strapi)

```bash
# 1. Install dependencies
pip install -r tools/requirements.txt

# 2. Generate synthetic sample data (saved to tools/sample_data/output/)
python tools/sample_data/generate_sample_data.py

# 3. Run Stage 0 Excel transformation
python tools/0_transfer_data.py \
  --source tools/sample_data/output/source_attractions_pricing.xlsx \
  --target tools/sample_data/output/item_database_template.xlsx \
  --output tools/sample_data/output/merged_items.xlsx

# 4. Preview Stages 1–3 offline with --dry-run
python tools/1_excel_importer_create.py --file tools/sample_data/output/merged_items.xlsx --all-sheets --dry-run
python tools/2_excel_upload_pics.py --images-dir tools/sample_data/output/images --dry-run
python tools/3_excel_importer_image.py --images-dir tools/sample_data/output/images --dry-run

# 5. Run the full pytest suite (29 tests)
python -m pytest tools/tests -v
```

### Production Configuration & Usage

```bash
cp tools/.env.example tools/.env
# Edit tools/.env with your STRAPI_URL and API_TOKEN
```

- Sync a single worksheet: `python tools/1_excel_importer_create.py --file your_data.xlsx --sheet 景點`
- Sync all supported worksheets: `python tools/1_excel_importer_create.py --file your_data.xlsx --all-sheets`
- Batch upload images: `python tools/2_excel_upload_pics.py --images-dir ./images`
- Link media to attractions: `python tools/3_excel_importer_image.py --endpoint attractions --image-field images`

---

## 繁體中文

本目錄提供一組模組化、可測試的 Python CLI 工具鏈，負責將旅行社的區域景點料金 Excel 與本地圖片庫，歷經清洗、標準化、冪等同步與自動關聯後匯入至 Strapi CMS。

### 四階段 ETL 資料流

```mermaid
flowchart LR
    S0["0_transfer_data.py<br/>Excel 料金轉檔 + 地區編碼對應"] --> S1["1_excel_importer_create.py<br/>景點/餐食/交通/住宿 冪等 Upsert"]
    S1 --> S2["2_excel_upload_pics.py<br/>預取快取去重 + 批次圖片上傳"]
    S2 --> S3["3_excel_importer_image.py<br/>正規表示式解析檔名 + 自動關聯"]
```

### 工程設計亮點

- **分層架構與純函式轉換**：將設定驗證（`etl/config.py`）、數據清洗與轉換（`etl/transformers.py`）、HTTP 客戶端（`etl/strapi_client.py`）與摘要報表（`etl/reporting.py`）解耦，核心邏輯皆可離線單元測試。
- **彈性網路與重試策略**：`StrapiClient` 使用 `requests.Session` 連線池搭配 `urllib3.Retry`，針對 `429 / 500 / 502 / 503 / 504` 自動執行指數退避（Exponential Backoff）重試，並使用 `params` 安全編碼含 `&`、`#` 等特殊字元的查詢字串。
- **消除 N+1 查詢與完整分頁**：圖片上傳前預先分頁拉取 Media Library 建立 `set` 檔名快取（O(1) 查重），並於媒體關聯階段自動遍歷全部分頁結果。
- **防禦性資料清洗**：統一處理 Excel 多行標頭、`NaN` / `inf`、千分位字串（如 `"1,500"`）與全形／半形括號檔名（`景點(春).jpg`、`景點（冬）.png`），避免送出非法 JSON。
- **Dry-Run 與統一 Exit Code**：所有階段皆支援 `--dry-run` 離線預覽，執行結束輸出處理統計摘要與正確 Exit Code（`0` 成功／`1` 有錯誤），便於整合 CI/CD。

### 目錄結構

```text
tools/
├── 0_transfer_data.py              # Stage 0 CLI：區域料金表轉換與地區編碼映射
├── 1_excel_importer_create.py      # Stage 1 CLI：多工作表冪等同步至 Strapi
├── 2_excel_upload_pics.py          # Stage 2 CLI：圖片目錄遞迴掃描與去重上傳
├── 3_excel_importer_image.py       # Stage 3 CLI：媒體檔名解析與景點關聯
├── etl/                            # 共用核心套件
│   ├── config.py                   # 環境變數驗證、地區對照表與 Logging 設定
│   ├── reporting.py                # 執行計數器與摘要輸出
│   ├── strapi_client.py            # 具 Retry 與分頁機制的 Strapi API Client
│   └── transformers.py             # 純函式清洗、Payload Builder 與 Excel 轉換
├── sample_data/
│   └── generate_sample_data.py     # 脫敏示範 Excel 與測試圖片產生器
├── tests/                          # pytest 單元與端對端測試
├── requirements.txt
└── .env.example
```

### 快速本地 Demo（不需 Strapi 即可驗證）

```bash
# 1. 安裝依賴
pip install -r tools/requirements.txt

# 2. 產生脫敏示範資料（輸出至 tools/sample_data/output/）
python tools/sample_data/generate_sample_data.py

# 3. 執行 Stage 0 轉檔
python tools/0_transfer_data.py \
  --source tools/sample_data/output/source_attractions_pricing.xlsx \
  --target tools/sample_data/output/item_database_template.xlsx \
  --output tools/sample_data/output/merged_items.xlsx

# 4. 以 --dry-run 預覽 Stage 1 ~ 3 同步流程
python tools/1_excel_importer_create.py --file tools/sample_data/output/merged_items.xlsx --all-sheets --dry-run
python tools/2_excel_upload_pics.py --images-dir tools/sample_data/output/images --dry-run
python tools/3_excel_importer_image.py --images-dir tools/sample_data/output/images --dry-run

# 5. 執行完整測試套件
python -m pytest tools/tests -v
```

### 正式環境設定與指令

```bash
cp tools/.env.example tools/.env
# 編輯 tools/.env 填入 STRAPI_URL 與 API_TOKEN
```

- 同步單一工作表：`python tools/1_excel_importer_create.py --file your_data.xlsx --sheet 景點`
- 同步全部工作表：`python tools/1_excel_importer_create.py --file your_data.xlsx --all-sheets`
- 批次上傳圖片：`python tools/2_excel_upload_pics.py --images-dir ./images`
- 關聯媒體至景點：`python tools/3_excel_importer_image.py --endpoint attractions --image-field images`
