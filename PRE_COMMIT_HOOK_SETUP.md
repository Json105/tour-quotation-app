# 設定 Pre-commit Hook 計畫

本文件說明如何為專案設定 `pre-commit` Git hook，以在每次提交程式碼前自動執行程式碼檢查與格式化。

## 目標

- 確保提交到版本控制的程式碼符合專案的風格規範。
- 及早發現並修復潛在的語法錯誤。
- (可選) 執行與修改內容相關的單元測試。

## 使用工具

- **Husky**: ([https://typicode.github.io/husky/](https://typicode.github.io/husky/)) - 簡化 Git hooks 的管理。
- **lint-staged**: ([https://github.com/okonet/lint-staged](https://github.com/okonet/lint-staged)) - 僅對 Git 暫存區中的檔案執行 linter 和 formatter。

## 設定步驟

### 1. 安裝依賴套件

使用 Yarn 安裝 `husky` 和 `lint-staged` 作為開發依賴：

```bash
yarn add --dev husky lint-staged
```

### 2. 設定 Husky

首先，在 `package.json` 的 `scripts` 中加入一個 `prepare` 腳本，以便在 `yarn install` 後自動啟用 husky：

```json
{
  "scripts": {
    // ... 其他 scripts
    "prepare": "husky install"
  }
}
```

然後執行 `yarn prepare` 來初始化 Husky。

接著，新增 `pre-commit` hook，並設定其執行 `lint-staged`：

```bash
npx husky add .husky/pre-commit "npx lint-staged"
```

這會在 `.husky` 目錄下建立一個 `pre-commit` 檔案。

### 3. 設定 lint-staged

在 `package.json` 中新增 `lint-staged` 的設定區塊。以下是一個建議的設定：

```json
{
  // ... 其他 package.json 內容
  "lint-staged": {
    "*.{js,jsx,ts,tsx}": [
      "eslint --fix",
      "prettier --write"
      // "jest --bail --findRelatedTests --passWithNoTests" // 可選：執行相關測試
    ],
    "*.{json,md,css}": ["prettier --write"]
  }
}
```

**說明：**

- `"*.{js,jsx,ts,tsx}"`: 指定對這些副檔名的檔案執行的指令。
  - `"eslint --fix"`: 執行 ESLint 並嘗試自動修復問題。
  - `"prettier --write"`: 執行 Prettier 來格式化程式碼。
  - `"jest --bail --findRelatedTests --passWithNoTests"`: (此行為可選，若要啟用請移除註解) 執行與修改檔案相關的 Jest 單元測試。
    - `--bail`: 一旦有測試失敗即停止後續測試。
    - `--findRelatedTests`: Jest 會嘗試找出與暫存區變動檔案相關的測試檔案。
    - `--passWithNoTests`: 如果沒有找到相關的測試檔案，該指令不會因此失敗。
- `"*.{json,md,css}"`: 指定對這些副檔名的檔案僅執行 Prettier 格式化。

### 4. `pre-commit` Hook 腳本內容

由 `husky add` 指令自動產生的 `.husky/pre-commit` 檔案內容應如下：

```sh
#!/usr/bin/env sh
. "$(dirname -- "$0")/_/husky.sh"

npx lint-staged
```

此腳本確保在提交時執行 `lint-staged`。

### 5. 驗證設定

1.  修改專案中的一個或多個檔案 (例如，一個 `.ts` 檔案)。
2.  故意在檔案中引入一個 ESLint 應該會報告的錯誤，或者一個不符合 Prettier 格式的程式碼風格。
3.  執行 `git add <your-modified-file>` 將修改的檔案加入暫存區。
4.  嘗試提交：`git commit -m "測試 pre-commit hook"`。

**預期行為：**

- `lint-staged` 會被觸發。
- ESLint 和 Prettier 會對暫存區的相關檔案執行。
- 如果 ESLint 發現錯誤且無法自動修復，或者 Prettier 格式化失敗，提交將被阻止，並在終端機顯示相關錯誤訊息。
- 如果 ESLint 或 Prettier 自動修復了檔案，這些變更會直接寫入工作目錄的檔案中。您需要重新 `git add` 這些被自動修改的檔案，然後再次嘗試提交。
- (如果啟用了 Jest) 相關的單元測試會被執行。若測試失敗，提交也會被阻止。

## Mermaid 圖表流程

```mermaid
graph TD
    A[開發者修改程式碼] --> B{git commit};
    B -- 觸發 --> C[pre-commit hook (.husky/pre-commit)];
    C -- 執行 --> D[lint-staged];
    D -- 針對暫存區檔案 --> E{執行 ESLint --fix};
    E -- 成功/已修復 --> F{執行 Prettier --write};
    F -- 成功/已格式化 --> G{執行 Jest (可選)};
    G -- 全部成功 --> H[允許 Commit];
    E -- 失敗 (無法修復) --> I[阻止 Commit, 顯示錯誤];
    F -- 失敗 --> I;
    G -- 失敗 --> I;
```

透過以上步驟，專案的 `pre-commit` hook 即可設定完成，有助於提升程式碼品質和開發效率。
