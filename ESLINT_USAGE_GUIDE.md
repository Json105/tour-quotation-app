# ESLint 使用指導

## 概述

本專案已配置完整的 ESLint + Prettier 代碼品質控制系統，包含自動化的 pre-commit hook 檢查。

## 基本命令

### 執行 ESLint 檢查

```bash
# 檢查所有檔案
yarn lint

# 檢查特定檔案
npx eslint src/components/MyComponent.tsx

# 檢查並自動修復
npx eslint src/components/MyComponent.tsx --fix
```

### 執行 Prettier 格式化

```bash
# 格式化所有檔案
yarn format

# 格式化特定檔案
npx prettier --write src/components/MyComponent.tsx
```

## Pre-commit Hook 流程

每次 commit 時會自動執行：

1. **lint-staged**: 只檢查暫存的檔案

   - 對 `*.{js,jsx,ts,tsx}` 檔案執行 `eslint --fix` 和 `prettier --write`
   - 對 `*.{json,md,css}` 檔案執行 `prettier --write`

2. **測試執行**: 執行所有單元測試，確保沒有回歸

## 常見 ESLint 錯誤及修復

### 1. 未使用的變數 (`@typescript-eslint/no-unused-vars`)

```typescript
// ❌ 錯誤
import { Button, Text } from '@chakra-ui/react';
export default function MyComponent() {
  return <Button>Click me</Button>; // Text 未使用
}

// ✅ 修復：移除未使用的 import
import { Button } from '@chakra-ui/react';
export default function MyComponent() {
  return <Button>Click me</Button>;
}
```

### 2. 缺少函數返回型別 (`@typescript-eslint/explicit-function-return-type`)

```typescript
// ❌ 錯誤
export default function MyComponent() {
  return <div>Hello</div>;
}

// ✅ 修復：添加返回型別
export default function MyComponent(): JSX.Element {
  return <div>Hello</div>;
}
```

### 3. 使用 any 型別 (`@typescript-eslint/no-explicit-any`)

```typescript
// ❌ 錯誤
function handleData(data: any) {
  return data.something;
}

// ✅ 修復：使用具體型別
interface DataType {
  something: string;
}

function handleData(data: DataType) {
  return data.something;
}
```

### 4. React Hooks 使用錯誤 (`react-hooks/rules-of-hooks`)

```typescript
// ❌ 錯誤：在條件語句中使用 Hook
function MyComponent({ condition }: { condition: boolean }) {
  if (condition) {
    const [state, setState] = useState(0); // 錯誤！
  }
  return <div>Component</div>;
}

// ✅ 修復：Hook 必須在最頂層調用
function MyComponent({ condition }: { condition: boolean }) {
  const [state, setState] = useState(0);

  if (condition) {
    // 使用 state
  }
  return <div>Component</div>;
}
```

## 配置檔案說明

### .eslintrc.json

- 基於 Next.js 推薦配置
- 整合 TypeScript 和 Prettier 規則
- 設定適合的解析選項和環境

### .eslintignore

忽略不需要檢查的檔案：

- `node_modules/`
- `.next/`
- `dist/`
- `*.config.js`

### lint-staged 配置 (package.json)

```json
{
  "lint-staged": {
    "*.{js,jsx,ts,tsx}": ["eslint --fix", "prettier --write"],
    "*.{json,md,css}": ["prettier --write"]
  }
}
```

## 故障排除

### 1. ESLint 找不到配置檔案

```bash
# 確認 .eslintrc.json 檔案存在
ls -la .eslintrc.json

# 重新安裝依賴
yarn install
```

### 2. Pre-commit hook 沒有執行

```bash
# 確認 Husky 已安裝
npx husky install

# 檢查 .husky/pre-commit 檔案權限
chmod +x .husky/pre-commit
```

### 3. lint-staged 沒有找到檔案

```bash
# 確認檔案已暫存
git add .

# 手動執行 lint-staged
npx lint-staged --verbose
```

### 4. ESLint 規則太嚴格

如需暫時停用某些規則，可在檔案頂部添加：

```typescript
/* eslint-disable @typescript-eslint/explicit-function-return-type */
```

或針對特定行：

```typescript
const data: any = getData(); // eslint-disable-line @typescript-eslint/no-explicit-any
```

## 推薦工作流程

1. **開發時**：使用 IDE 的 ESLint 插件即時檢查
2. **提交前**：執行 `yarn lint` 檢查整個專案
3. **修復問題**：使用 `--fix` 自動修復可修復的問題
4. **提交代碼**：pre-commit hook 會自動執行檢查

## IDE 設定建議

### VS Code

安裝擴展：

- ESLint
- Prettier - Code formatter

settings.json 配置：

```json
{
  "eslint.format.enable": true,
  "editor.formatOnSave": true,
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  }
}
```

這樣可以在保存檔案時自動執行 ESLint 修復和 Prettier 格式化。
