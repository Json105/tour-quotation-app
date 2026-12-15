# 旅遊行程報價系統 - 開發團隊規範

## AI 協助開發規範

### 🤖 AI 工具驗證指令約定

**⚠️ 重要規範**：使用 AI 工具（Cursor、GitHub Copilot 等）協助開發時，請遵守以下約定：

#### 🚫 不自動執行的指令

AI 工具**不應自動執行**以下指令，必須詢問開發者：

- ❌ `yarn dev` - 開發服務器（佔用資源、長時間運行）
- ❌ `yarn build` - 建置指令（耗時且不適合快速驗證）
- ❌ `yarn start` - 生產環境啟動
- ❌ `yarn install` - 安裝依賴（可能影響依賴版本）
- ❌ `yarn add <package>` - 新增套件（需要開發者確認）
- ❌ `yarn lint` - ESLint 程式碼品質檢查（pre-commit hook 會自動執行）
- ❌ `yarn test` - 執行測試套件（pre-commit hook 會自動執行）
- ❌ `yarn type-check` - TypeScript 型別檢查（pre-commit hook 會自動執行）

#### ✅ 信任 Pre-commit Hook

**重要原則**：除非特別提示，否則 AI 工具不需要自動執行驗證指令，因為：

- 🔒 **Pre-commit Hook** 會自動執行 `yarn lint-staged` 和 `yarn test`
- ⚡ **效率優先** - 避免重複執行相同的檢查
- 🎯 **專注開發** - 讓開發者專注於程式邏輯，交由工具處理品質檢查

#### 🔄 標準工作流程

```mermaid
graph TD
    A[程式碼修改] --> B[完成開發]
    B --> C[Git Commit]
    C --> D[Pre-commit Hook 自動執行]
    D --> E{Hook 通過?}
    E -->|是| F[Commit 成功]
    E -->|否| G[修正錯誤]
    G --> B
    F --> H[可選：詢問是否需要 build/dev]
```

#### 📋 AI 協助最佳實踐

1. **信任自動化**：相信 pre-commit hook 會處理品質檢查
2. **主動詢問**：僅在用戶要求時執行驗證指令
3. **專注開發**：將精力放在程式邏輯而非重複檢查
4. **效率優先**：避免不必要的指令執行

#### 🎯 實際應用範例

```typescript
// ✅ 新的 AI 協助流程
AI: "我已完成程式碼修改，程式邏輯實作完成。";
AI: "Pre-commit hook 會自動執行 lint 和 test 檢查。";
AI: "如果您需要，我可以執行 yarn build 來確認建置結果？";

// ❌ 舊的做法（不再建議）
AI: "修改完成，正在執行 yarn lint 檢查程式碼品質...";
AI: "Lint 檢查通過！接下來執行 yarn test 驗證功能...";
AI: "正在執行 yarn build 進行建置...";
```

## 包管理器規範

### ⚠️ 重要：統一使用 Yarn

本專案**強制使用 Yarn**作為包管理器，**禁止使用 npm**。

#### 為什麼選擇 Yarn？

1. **一致性保證**：確保所有開發者使用相同的依賴版本
2. **效能優化**：更快的安裝速度和更好的快取機制
3. **lock 檔案管理**：yarn.lock 提供更精確的版本鎖定
4. **專案配置**：專案已配置 `"packageManager": "yarn@1.22.19"`

### 📋 必須使用的指令

| 功能         | **使用指令**            | ❌ 禁止使用                        |
| ------------ | ----------------------- | ---------------------------------- |
| 安裝依賴     | `yarn install`          | `npm install`                      |
| 新增套件     | `yarn add <package>`    | `npm install <package>`            |
| 新增開發依賴 | `yarn add -D <package>` | `npm install --save-dev <package>` |
| 移除套件     | `yarn remove <package>` | `npm uninstall <package>`          |
| 啟動開發環境 | `yarn dev`              | `npm run dev`                      |
| 建置專案     | `yarn build`            | `npm run build`                    |
| 啟動生產環境 | `yarn start`            | `npm run start`                    |
| 執行測試     | `yarn test`             | `npm test`                         |
| 程式碼檢查   | `yarn lint`             | `npm run lint`                     |
| 程式碼格式化 | `yarn format`           | `npm run format`                   |

### 🚫 嚴格禁止

1. **不要使用 npm 指令**：任何 `npm install`、`npm run` 等指令
2. **不要提交 package-lock.json**：如果意外產生，請立即刪除
3. **不要混用包管理器**：一個專案只能有一種包管理器

### ✅ Git Hooks 檢查

專案已配置 Git hooks 確保：

- **Pre-commit**: 自動執行 `yarn lint-staged` 和 `yarn test`
- **Package.json scripts**: 所有腳本都使用 `yarn` 指令
- **CI/CD**: 部署流程統一使用 `yarn build`

### 🔧 開發環境檢查

請確認您的開發環境：

```bash
# 檢查 Yarn 版本（應為 1.22.19+）
yarn --version

# 檢查是否有 npm lock 檔案（不應該存在）
ls -la | grep package-lock.json

# 檢查 yarn.lock 是否存在（應該存在）
ls -la | grep yarn.lock
```

### 📦 新開發者設置

1. **安裝 Yarn**（如果尚未安裝）：

```bash
npm install -g yarn
```

2. **Clone 專案後**：

```bash
cd tour-quotation-app
yarn install  # 不要使用 npm install
```

3. **啟動開發**：

```bash
yarn dev  # 不要使用 npm run dev
```

### 🚨 常見錯誤處理

#### 如果意外使用了 npm

1. **刪除錯誤檔案**：

```bash
rm package-lock.json
rm -rf node_modules
```

2. **重新安裝**：

```bash
yarn install
```

#### 依賴版本衝突

```bash
# 清除快取並重新安裝
yarn cache clean
rm -rf node_modules yarn.lock
yarn install
```

### 📚 相關文件

- [Yarn 官方文檔](https://classic.yarnpkg.com/docs)
- [專案 package.json](../package.json)
- [部署指南](./deployment-guide.md)

### 🤝 團隊協作

- **Code Review**：檢查 PR 中是否有 npm 相關指令
- **文件更新**：所有技術文件都應使用 yarn 指令
- **問題回報**：遇到包管理相關問題請先檢查是否正確使用 yarn

---

**記住：一致性是團隊開發的關鍵！**
