# 架構模式與開發流程

## 核心設計模式

### 1. 資料流程雙軌制

- **Store 模式 (Zustand)**: 用於複雜、需持久化的狀態，如行程編輯。
- **SWR 模式**: 用於標準 CRUD 和列表資料，實現自動快取與重新驗證。
- **直接 API 模式**: 用於公開頁面和一次性資料載入。

### 2. 服務層模式 (Service Layer)

- 所有對 Strapi 後端的 API 呼叫都必須封裝在 `src/services/strapi/` 目錄下的服務函式中。
- **職責**:
  - 處理 `Bearer ${token}` 的認證標頭。
  - 進行資料轉換，將 Strapi 的回應格式 (`data.attributes`) 轉換為前端應用的標準 TypeScript 型別。
  - 統一處理 API 錯誤。

### 3. 共用 Hook 模式

- 將可重用的業務邏輯提取到 `src/hooks/` 中。
- **`useItemList`**: 這是最重要的共用 Hook，封裝了所有資源列表的搜尋、篩選、分頁和 SWR 資料獲取邏輯，並支援不同場景（如標準分頁列表、項目選擇器）的配置。

### 4. 容器/展示元件模式 (Container/Presentational)

- **頁面元件 (`app/`):** 作為容器，負責處理資料獲取、狀態管理訂閱和業務邏輯。
- **UI 元件 (`components/`):** 作為展示元件，接收 props 並渲染 UI，應盡量保持無狀態。

## Git 工作流程 (Git Flow)

專案採用基於功能分支的開發模型：

1. **主分支**:

   - `main`: 正式發布版本，受保護。
   - `develop`: 開發主線，所有功能分支的來源和合併目標。

2. **開發流程**:

   ```bash
   # 1. 從 develop 分支建立新的功能分支
   git checkout develop
   git pull origin develop
   git checkout -b feature/your-feature-name

   # 2. 進行開發...

   # 3. 完成後，提交並推送
   git add .
   git commit -m "feat: 實作新功能"
   git push origin feature/your-feature-name

   # 4. 在 GitHub 上建立 Pull Request，合併到 develop 分支
   ```

## 測試策略

- **測試框架**: Jest + React Testing Library。
- **測試類型**:
  - **單元測試**: 針對獨立的函式 (libs)、Hooks、Store actions。
  - **元件測試**: 測試元件的渲染和基本互動。
  - **API 服務測試**: Mock `fetch` 來測試 API 服務層的資料轉換和錯誤處理。
- **執行時機**:
  - **pre-commit hook**: 強制執行 ESLint 和相關測試，確保提交的程式碼品質。
  - **CI/CD**: 在合併到 `develop` 或 `main` 分支前，執行完整的測試套件。
- **測試檔案位置**: 測試檔案應與被測試的原始碼放在同一層級的 `__tests__` 目錄下。

## AI 協作規則

- **AI 的主要參考**: `doc/PlantUML/` 目錄下的架構圖和 `AI_ASSISTANT_RULES.md` 是最高指導原則。
- **提示詞 (Prompts)**: `doc/PlantUML/AI_PROMPTS.md` 提供了針對此專案的最佳化提示詞，應多加利用。
- **禁止建議**: AI 助手被嚴格禁止建議不符合技術棧和架構模式的方案（如 Redux, React Query, Axios, Material-UI 等）。
