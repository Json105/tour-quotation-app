# 建議的開發指令

## 開發環境

```bash
# 安裝依賴
yarn install

# 啟動開發伺服器
yarn dev

# 程式碼檢查
yarn lint

# 程式碼格式化
yarn format
```

## 建構與部署

```bash
# 建構生產版本
yarn build

# 啟動生產環境
yarn start
```

## Windows 系統指令

```powershell
# 檔案系統操作
dir                    # 列出目錄內容
Get-ChildItem         # PowerShell 的 ls 等價物
cd                    # 切換目錄
copy                  # 複製檔案
move                  # 移動檔案
del                   # 刪除檔案
type                  # 顯示檔案內容
find                  # 搜尋文字

# Git 操作
git status
git add .
git commit -m "message"
git push
git pull
git branch
git checkout
```

## 套件管理

- 使用 Yarn 作為套件管理器
- 版本管理：yarn@1.22.19
- 避免使用 npm 以保持一致性
