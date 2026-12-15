# Tour Quotation & Itinerary Platform (`WanderTour`)

**English** | [繁體中文](README.zh-TW.md)

A full-stack travel agency itinerary planning, resource database, cost estimation, and quotation platform supporting B2C/B2B pricing, instant PDF quotation & confirmation sheet generation, login-free public itinerary views, and a modular Python ETL pipeline for batch data ingestion.

## About This Project & My Contributions

> This repository is a **sanitized team collaboration portfolio** (all real business figures, credentials, and client identifiers have been removed) showcasing cross-functional technical support, automation scripting, and system troubleshooting capabilities.

My primary responsibilities focused on **data ingestion automation, REST API troubleshooting, and frontend maintenance**:

- **Python ETL Batch Ingestion Pipeline (Primary Ownership)**: Designed and refactored the 4-stage CLI toolchain under [`tools/`](tools/) ([`tools/etl/`](tools/etl/)) to automate regional Excel pricing sheet transformation, region code mapping, idempotent Strapi REST API upserts, pre-fetched media deduplication, and regex-based image-to-attraction linking — complete with `--dry-run` offline simulation, `urllib3.Retry` backoff retries, and a 29-test `pytest` unit/E2E suite. 👉 **Reviewers & interviewers: please start with [`tools/README.md`](tools/README.md)**.
- **Frontend Collaboration & Testing Maintenance**: Assisted with itinerary/customer UI display adjustments, search/filter logic updates, form validation troubleshooting, and component test maintenance.

## Key Features

- **Itinerary Management**: Multi-day itinerary planning (attractions, meals, hotels, transportations), flight schedules, template cloning, order status tracking (`draft` / `published` / `booked` / `closed`), and customer linking.
- **Resource Database**: CRUD management with search, pagination, region code filtering, and multi-image uploads for attractions, meals, hotels, and vehicles (daily rate, overtime, extra mileage, and driver allowance).
- **Customer Management**: Customer directory CRUD with direct navigation to linked itineraries.
- **Cost & Quotation Engine**: Automated cost aggregation (transportation, accommodation, meals, tickets, insurance), JPY-to-TWD exchange rate conversion, and B2C (direct) / B2B (wholesale) margin calculation.
- **PDF Export & Public Sharing**: Client-ready Quotation & Confirmation Sheet PDF generation via `@react-pdf/renderer`, plus token-scoped public view pages.
- **Python ETL Toolchain**: 4-stage modular CLI pipeline with offline synthetic sample data generator and automated test coverage (`tools/`).

## Tech Stack

- **Frontend**: Next.js 15 (App Router), React 18, TypeScript, Chakra UI, Tailwind CSS, Framer Motion, Swiper
- **State & Data Fetching**: SWR (list fetching, caching & revalidation) + Zustand (`useItineraryEditorStore` & `useAuthStore`)
- **Backend / CMS**: Strapi CMS (JWT auth stored in `auth_token` cookie)
- **Forms & PDF**: `react-hook-form`, `@react-pdf/renderer`, `react-markdown`, `date-fns`, `qs`
- **Testing & Quality**: Jest 30, React Testing Library, ESLint, Prettier, Husky + `lint-staged`
- **Data Engineering**: Python 3, `pandas`, `openpyxl`, `requests` (with `urllib3.Retry`), `pytest`, `Pillow`

## Routes

- **Auth (`src/app/(auth)/`)**: `/login`
- **Dashboard (`src/app/(main)/`)**:
  - `/itineraries`, `/itineraries/[id]` (itinerary list & editor)
  - `/items`, `/items/attractions`, `/items/meals`, `/items/hotels`, `/items/transportations`
  - `/customers`
- **Public Views (`src/app/(public)/`)**:
  - `/view-itinerary/[id]`, `/view-itinerary2/[id]`
  - `/view-itinerary-quotation/[id]`
  - `/view-itinerary-confirmation-sheet/[id]`

## Project Structure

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

## Getting Started

### Prerequisites

- Node.js >= 18.0.0
- Yarn >= 1.22
- A running Strapi CMS backend instance (for full web app usage; Python ETL `--dry-run` & tests run offline)

### Installation & Setup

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

### Common Commands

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

## Python ETL Batch Importer (`tools/`)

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

## Deployment

```bash
# Direct build & start
yarn build
yarn start

# Or run via PM2
yarn build
pm2 start ecosystem.config.js
```

## Documentation

Additional design and business documentation in `doc/`:

- [System Overview](doc/system-overview.md)
- [Architecture](doc/architecture.md)
- [API Specification](doc/api-specification.md)
- [Business Logic](doc/business-logic.md)
- [Cost Calculation](doc/成本計算.md)
- [Deployment Guide](doc/deployment-guide.md)
