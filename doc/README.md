# 旅遊行程報價系統技術文件

## 文件總覽

本文件集提供 旅遊行程報價系統的完整技術文件，涵蓋系統架構、開發指南、部署流程等各個層面，為開發團隊和維護人員提供全面的參考資料。

## 文件結構

### 📋 系統概覽

- **[系統總覽](./system-overview.md)** - 專案介紹、核心功能、業務流程概述
- **[專案架構](./project-structure.md)** - 技術棧、資料夾結構、設計原則

### 🔧 技術規格

- **[API 規格文件](./api-specification.md)** - RESTful API 設計、端點定義、資料格式
- **[元件規格文件](./components-specification.md)** - React 元件設計、使用方式、最佳實踐
- **[行程規格文件](./itinerary-specification.md)** - 行程資料模型、業務邏輯、驗證規則

### 💼 業務邏輯

- **[商業邏輯文件](./business-logic.md)** - 核心業務流程、定價策略、風險管理
- **[成本計算系統](./成本計算.md)** - 成本結構、計算邏輯、匯率處理

### 🎨 設計系統

- **[設計原則與規範](./design-principles.md)** - 設計哲學、視覺規範、無障礙設計
- **[樣式管理系統](./style-management.md)** - 主題系統、響應式設計、效能優化
- **[介面流程設計](./workflow-design.md)** - 使用者體驗、工作流程、互動設計

### 🚀 部署運維

- **[部署指南](./deployment-guide.md)** - 環境設定、部署流程、監控維護

## 快速開始指南

### 1. 環境準備

```bash
# 確認 Node.js 版本
node --version  # 需要 18.0+

# 確認 Yarn 版本 (必須使用 Yarn，禁止使用 npm)
yarn --version  # 需要 1.22+
```

> ⚠️ **重要提醒**: 本專案強制使用 Yarn 作為包管理器，禁止使用 npm。詳細規範請參考 [開發團隊規範文檔](./development-guidelines.md)。

### 2. 專案設定

```bash
# 複製專案
git clone <repository-url>
cd tour-quotation-app

# 安裝依賴
yarn install

# 環境變數設定
cp .env.example .env.local
# 編輯 .env.local 設定必要的環境變數

# 啟動開發伺服器
yarn dev
```

### 3. 開發工具設定

```bash
# 安裝建議的 VS Code 擴充套件
code --install-extension bradlc.vscode-tailwindcss
code --install-extension esbenp.prettier-vscode
code --install-extension ms-vscode.vscode-typescript-next

# 設定 Git hooks
yarn husky install
```

## 系統架構概覽

```mermaid
graph TB
    A[前端 Next.js] --> B[API 層]
    B --> C[業務邏輯層]
    C --> D[資料存取層]
    D --> E[Strapi CMS]

    A --> F[狀態管理 Zustand]
    A --> G[UI 組件 Chakra UI]
    A --> H[樣式系統 Tailwind CSS]

    E --> I[PostgreSQL 資料庫]
    E --> J[檔案儲存]

    K[客戶端瀏覽器] --> A
    L[PDF 產生器] --> A
    M[第三方 API] --> B
```

## 核心功能模組

### 🗂️ 行程管理

- 行程建立與編輯
- 每日行程規劃
- 成本計算與報價
- 公開頁面產生

### 📦 元件管理

- 景點資料管理
- 飯店資料管理
- 餐食資料管理
- 交通工具管理

### 💰 財務計算

- 動態成本計算
- 匯率轉換處理
- 利潤率管理
- 報價單產生

### 👥 使用者管理

- 認證與授權
- 權限控制
- 使用者偏好設定

## 開發規範

### 包管理器規範

- **強制使用**: Yarn 包管理器
- **禁止使用**: npm 指令
- **版本要求**: Yarn 1.22+
- **詳細規範**: 請參考 [開發團隊規範文檔](./development-guidelines.md)

### 程式碼風格

- **TypeScript**: 嚴格模式，完整型別定義
- **ESLint**: Next.js 推薦配置
- **Prettier**: 自動格式化
- **註解**: 所有程式碼需要繁體中文註解

### 檔案命名

- **元件**: PascalCase (如 `ItineraryForm.tsx`)
- **頁面**: kebab-case (如 `view-itinerary.tsx`)
- **工具函式**: camelCase (如 `calculateCost.ts`)
- **常數**: UPPER_SNAKE_CASE (如 `API_ENDPOINTS.ts`)

### Git 工作流程

```bash
# 功能開發流程
git checkout develop
git pull origin develop
git checkout -b feature/new-feature-name

# 開發完成後
git add .
git commit -m "feat: 新增功能描述"
git push origin feature/new-feature-name

# 建立 Pull Request 到 develop 分支
```

## 測試策略

### 測試類型

- **單元測試**: Jest + React Testing Library
- **整合測試**: API 端點測試
- **E2E 測試**: Playwright (計劃中)
- **視覺回歸測試**: 元件快照測試

### 測試指令

```bash
# 執行所有測試
yarn test

# 監看模式
yarn test:watch

# 產生覆蓋率報告
yarn test:coverage
```

## 效能指標

### 目標指標

- **首次內容繪製 (FCP)**: < 1.5s
- **最大內容繪製 (LCP)**: < 2.5s
- **累積版面配置偏移 (CLS)**: < 0.1
- **首次輸入延遲 (FID)**: < 100ms

### 監控工具

- **Web Vitals**: 自動收集效能指標
- **Lighthouse**: 定期效能稽核
- **Sentry**: 錯誤監控 (計劃中)

## 資料庫設計

### 主要資料表

- `itineraries`: 行程主檔
- `daily_itineraries`: 每日行程
- `attractions`: 景點資料
- `hotels`: 飯店資料
- `meals`: 餐食資料
- `transportations`: 交通工具
- `users`: 使用者資料

### 關聯設計

```sql
-- 行程與每日行程 (一對多)
itineraries 1:N daily_itineraries

-- 每日行程與景點 (多對多)
daily_itineraries N:M attractions

-- 每日行程與餐食 (多對多)
daily_itineraries N:M meals

-- 每日行程與飯店 (多對一)
daily_itineraries N:1 hotels
```

## 安全性考量

### 認證與授權

- JWT Token 認證
- Cookie 儲存 (HttpOnly, Secure)
- RBAC 權限控制模型

### 資料保護

- 輸入資料驗證
- SQL 注入防護
- XSS 攻擊防護
- CSRF 保護

### 隱私權保護

- 個資加密儲存
- 日誌脫敏處理
- 資料最小化原則

## 國際化支援

### 多語言準備

- React i18next 整合 (計劃中)
- 繁體中文優先
- 界面文字外部化

### 在地化功能

- 貨幣格式化
- 日期時間格式
- 數字格式化

## 第三方整合

### 已整合服務

- **Strapi CMS**: 內容管理後端
- **React PDF**: PDF 文件產生
- **Chakra UI**: UI 元件庫

### 計劃整合

- **Google Maps API**: 地圖服務
- **匯率 API**: 即時匯率查詢
- **電子郵件服務**: 自動郵件發送
- **支付閘道**: 線上付款處理

## 瀏覽器支援

### 支援的瀏覽器

- **桌面端**: Chrome 88+, Firefox 85+, Safari 14+, Edge 88+
- **行動端**: iOS Safari 14+, Chrome Mobile 88+

### 漸進式增強

- 基礎功能保證相容
- 新功能特性偵測
- Polyfill 按需載入

## 故障排除

### 常見問題

1. **建置失敗**:
   ```bash
   rm -rf node_modules yarn.lock
   yarn install
   yarn build
   ```
2. **開發伺服器無法啟動**: 檢查連接埠是否被佔用 (預設 3000)
3. **樣式異常**:
   ```bash
   rm -rf .next
   yarn dev
   ```
4. **TypeScript 錯誤**: 檢查型別定義是否最新，執行 `yarn install` 更新依賴

### 除錯工具

- React DevTools
- Next.js DevTools
- Chakra UI DevTools
- 瀏覽器開發者工具

## 貢獻指南

### 開發流程

1. Fork 專案到個人帳號
2. 建立功能分支
3. 開發並測試新功能
4. 提交 Pull Request
5. 程式碼審查
6. 合併到主分支

### 程式碼審查標準

- 功能完整性
- 程式碼品質
- 效能影響
- 安全性檢查
- 文件更新

## 版本發布

### 版本命名

採用語義化版本控制 (Semantic Versioning):

- **主版本**: 重大變更，不向後相容
- **次版本**: 新功能，向後相容
- **修補版本**: Bug 修復，向後相容

### 發布流程

```bash
# 1. 更新版本號
yarn version --patch|minor|major

# 2. 建置正式版本
yarn build

# 3. 執行測試
yarn test

# 4. 建立發布標籤
git tag -a v1.0.0 -m "Release version 1.0.0"

# 5. 推送到遠端
git push origin main --tags
```

## 聯絡資訊

### 開發團隊

- **專案負責人**: [聯絡方式]
- **技術負責人**: [聯絡方式]
- **UI/UX 設計師**: [聯絡方式]

### 支援管道

- **技術問題**: GitHub Issues
- **功能建議**: GitHub Discussions
- **緊急支援**: [聯絡方式]

---

## 版本資訊

- **文件版本**: 1.0.0
- **最後更新**: 2024-01-XX
- **適用系統版本**: Tour Quotation App v1.0.0

本文件持續更新中，如有疑問或建議請透過 GitHub Issues 回報。
