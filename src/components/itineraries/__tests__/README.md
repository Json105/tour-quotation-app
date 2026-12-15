# 行程相關組件測試指南

本目錄包含針對行程管理相關組件的完整測試套件，包含重複選擇功能、客戶連結功能等核心功能。

## 📋 **測試覆蓋範圍**

### 1. **ItineraryItemsPanel.test.tsx**

- ✅ 餐食重複選擇功能
- ✅ 交通重複選擇功能
- ✅ 景點不重複選擇驗證
- ✅ React Key 唯一性
- ✅ 按索引移除功能
- ✅ 餐食順序標示（早/中/晚/其他）
- ✅ 編輯狀態禁用功能

### 2. **ItemSearchDialog.test.tsx**

- ✅ 餐食重複點擊添加
- ✅ 交通重複點擊添加
- ✅ 景點切換選擇狀態
- ✅ 單選模式功能
- ✅ 搜尋功能
- ✅ 載入狀態顯示
- ✅ 錯誤處理

### 3. **TransportationDetails.test.tsx**

- ✅ 重複添加邏輯
- ✅ 數量計算正確性
- ✅ 唯一 ID 生成
- ✅ 按索引刪除
- ✅ 成本計算
- ✅ 編輯功能
- ✅ UI 交互

### 4. **CustomerLinkModal.test.tsx**

- ✅ Modal 開關狀態控制
- ✅ 客戶搜尋功能 (SWR 整合)
- ✅ 客戶選擇與取消選擇
- ✅ 客戶連結與取消連結
- ✅ 新建客戶功能
- ✅ Tab 切換功能
- ✅ 載入與錯誤狀態顯示
- ✅ Toast 通知功能
- ✅ 表單狀態重置
- ✅ 邊界情況處理

### 5. **ItemSelector.test.tsx**

- ✅ 基本項目選擇功能
- ✅ 項目類型切換
- ✅ 顯示欄位配置
- ✅ 選擇狀態管理

### 6. **CostPanel.test.tsx**

- ✅ 成本計算功能
- ✅ 利潤率設定
- ✅ 匯率轉換
- ✅ 成本明細顯示

### 7. **ItinerarySidebar.test.tsx**

- ✅ 基礎組件渲染測試
- ✅ 行程基本資訊顯示
- ✅ 客戶與聯絡人資訊切換
- ✅ 導航選單功能
- ✅ 活躍狀態視覺效果
- ✅ 保存/建立按鈕功能
- ✅ 載入狀態處理
- ✅ 路由導航功能
- ✅ 三點菜單操作
- ✅ 重新整理項目資料功能
- ✅ 客戶連結/取消連結功能
- ✅ 結案功能與確認流程
- ✅ 權限控制與編輯狀態管理
- ✅ 錯誤處理與用戶通知
- ✅ Store 狀態同步整合

## 🚀 **執行測試**

### **運行所有行程相關測試**

```bash
yarn test src/components/itineraries/__tests__
```

### **運行特定測試文件**

```bash
# 測試 ItineraryItemsPanel 重複選擇
yarn test ItineraryItemsPanel.test.tsx

# 測試 ItemSearchDialog 重複點擊
yarn test ItemSearchDialog.test.tsx

# 測試 TransportationDetails 數量計算
yarn test TransportationDetails.test.tsx

# 測試 CustomerLinkModal 客戶連結功能
yarn test CustomerLinkModal.test.tsx

# 測試 ItemSelector 項目選擇
yarn test ItemSelector.test.tsx

# 測試 CostPanel 成本計算
yarn test CostPanel.test.tsx

# 測試 ItinerarySidebar 側邊欄功能
yarn test ItinerarySidebar.test.tsx
```

### **運行特定測試案例**

```bash
# 只測試餐食重複選擇
yarn test --testNamePattern="餐食重複選擇功能"

# 只測試交通重複選擇
yarn test --testNamePattern="交通重複選擇功能"

# 只測試數量計算邏輯
yarn test --testNamePattern="數量計算正確性"

# 只測試客戶搜尋功能
yarn test --testNamePattern="搜尋功能測試"

# 只測試客戶連結功能
yarn test --testNamePattern="客戶選擇功能測試"

# 只測試新建客戶功能
yarn test --testNamePattern="新建客戶功能測試"

# 只測試側邊欄基礎渲染
yarn test --testNamePattern="基礎渲染測試"

# 只測試側邊欄導航功能
yarn test --testNamePattern="導航功能測試"

# 只測試權限控制功能
yarn test --testNamePattern="權限控制測試"
```

### **監聽模式運行測試**

```bash
yarn test --watch src/components/itineraries/__tests__
```

## 📊 **測試覆蓋率**

### **生成覆蓋率報告**

```bash
yarn test --coverage src/components/itineraries/__tests__
```

### **查看具體組件覆蓋率**

```bash
yarn test --coverage --collectCoverageFrom="src/components/itineraries/*.tsx"
```

## 🔍 **測試重點驗證項目**

### **餐食重複選擇**

- [x] 可以選擇兩個相同餐廳（例如：兩個"溫暖的家"）
- [x] React Key 使用 `${type}-${index}-${item.id}` 格式
- [x] 移除功能按索引正確移除
- [x] 順序標示保持"早/中/晚/其他N"邏輯

### **交通重複選擇**

- [x] 可以選擇兩個相同交通工具
- [x] 數量計算不會重複累積
- [x] TransportationDetails 只接收新選擇項目
- [x] 生成唯一的 TransportationDetail ID

### **不重複類型驗證**

- [x] 景點和飯店維持原有過濾重複邏輯
- [x] 已選擇項目顯示正確的視覺狀態

## 🐛 **常見測試問題處理**

### **Mock 問題**

如果遇到 Hook mock 問題：

```bash
# 清除 Jest 快取
yarn test --clearCache
```

### **DOM 測試問題**

如果遇到 Chakra UI 渲染問題：

- 確保所有測試都包含 `<ChakraProvider>` 包裝
- 檢查 `jest.setup.js` 配置是否正確

### **異步測試問題**

如果遇到異步操作測試失敗：

- 使用 `waitFor()` 等待狀態更新
- 確保 mock 函數正確設置

## 📝 **測試擴展指南**

### **新增測試案例**

1. 在相應的測試文件中新增 `describe` 或 `it` 區塊
2. 使用現有的 mock 設定和測試數據
3. 確保測試案例名稱使用繁體中文

### **更新測試數據**

如果組件介面有變更：

1. 更新 mock 數據結構
2. 調整 props 傳遞
3. 更新測試斷言

### **測試性能**

對於大量重複項目的性能測試：

```javascript
it("大量重複項目渲染性能測試", () => {
  const manyItems = Array(100).fill(mockMeals[0]);
  const start = performance.now();

  render(
    <TestWrapper>
      <ItineraryItemsPanel
        type="meals"
        selectedItems={manyItems}
        onChange={jest.fn()}
        displayField="name"
      />
    </TestWrapper>,
  );

  const end = performance.now();
  expect(end - start).toBeLessThan(1000); // 應該在 1 秒內完成
});
```

## ✅ **驗收標準**

所有測試通過時，代表重複選擇功能：

- ✅ 餐食和交通可以正確重複選擇
- ✅ React Key 衝突問題已解決
- ✅ 移除功能按預期工作
- ✅ 數量計算邏輯正確
- ✅ UI 交互正常運作
- ✅ 錯誤處理完善
- ✅ 編輯狀態控制有效

## 🔗 **相關文件**

- `src/components/itineraries/ItineraryItemsPanel.tsx` - 主要邏輯組件
- `src/components/itineraries/ItemSearchDialog.tsx` - 選擇對話框
- `src/components/itineraries/TransportationDetails.tsx` - 交通詳情組件
- `src/components/itineraries/CustomerLinkModal.tsx` - 客戶連結 Modal 組件
- `src/components/itineraries/ItemSelector.tsx` - 項目選擇器組件
- `src/components/itineraries/ItinerarySidebar.tsx` - 行程側邊欄組件
- `src/components/customers/CustomerForm.tsx` - 客戶表單組件
- `src/services/strapi/customer.ts` - 客戶 API 服務
- `src/types/models/customer.ts` - 客戶資料型別定義
- `jest.config.js` - Jest 配置
- `jest.setup.js` - 測試環境設置
