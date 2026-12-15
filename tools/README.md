# Strapi Excel & Media ETL Pipeline (`tools/`)

**English** | [繁體中文](README.zh-TW.md)

A modular, tested Python CLI toolchain that ingests regional travel attraction pricing Excel workbooks and local image assets into Strapi CMS — handling cleaning, standardization, idempotent upserts, and automated media linking.

## 4-Stage ETL Workflow

```mermaid
flowchart LR
    S0["0_transfer_data.py<br/>Excel Pricing Transform + Region Code Mapping"] --> S1["1_excel_importer_create.py<br/>Idempotent Upsert (Attractions/Meals/Transport/Hotels)"]
    S1 --> S2["2_excel_upload_pics.py<br/>Pre-fetched Cache Dedup + Batch Upload"]
    S2 --> S3["3_excel_importer_image.py<br/>Regex Filename Parsing + Auto Relation Link"]
```

## Engineering Highlights

- **Layered Architecture & Pure Transformers**: Decouples env config (`etl/config.py`), data cleaning & transformations (`etl/transformers.py`), HTTP client (`etl/strapi_client.py`), and structured reporting (`etl/reporting.py`), enabling full offline unit testing.
- **Resilient HTTP & Backoff Retries**: `StrapiClient` leverages `requests.Session` connection pooling with `urllib3.Retry` exponential backoff on `429 / 500 / 502 / 503 / 504`, plus URL-encoded `params` for names containing `&` or `#`.
- **N+1 Query Elimination & Full Pagination**: Pre-fetches the entire Strapi Media Library into a `set` cache for O(1) duplicate checks prior to uploading, and paginates through all media pages during image linking.
- **Defensive Data Cleaning**: Safely normalizes multi-line Excel headers, `NaN` / `inf`, comma-formatted numeric strings (e.g., `"1,500"`), and half/full-width parenthetical suffixes (`Spot(Spring).jpg`, `Spot（Winter）.png`).
- **Dry-Run Mode & Unified Exit Codes**: Every stage supports `--dry-run` offline preview and emits an `ExecutionReport` summary with proper exit status (`0` on success, `1` on failure) for CI/CD integration.

## Directory Structure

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

## Quick Local Demo (Works Offline Without Strapi)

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

## Production Configuration & Usage

```bash
cp tools/.env.example tools/.env
# Edit tools/.env with your STRAPI_URL and API_TOKEN
```

- Sync a single worksheet: `python tools/1_excel_importer_create.py --file your_data.xlsx --sheet 景點`
- Sync all supported worksheets: `python tools/1_excel_importer_create.py --file your_data.xlsx --all-sheets`
- Batch upload images: `python tools/2_excel_upload_pics.py --images-dir ./images`
- Link media to attractions: `python tools/3_excel_importer_image.py --endpoint attractions --image-field images`
