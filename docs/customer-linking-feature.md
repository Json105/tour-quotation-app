# 客戶連結功能技術文件

## 概述

客戶連結功能允許用戶將行程與現有客戶關聯，或建立新客戶並自動連結。此功能提供了統一的客戶資訊管理和直觀的用戶介面。

## 架構設計

### 組件結構

```
ItinerarySidebar
├── CustomerLinkModal
│   ├── CustomerForm (新建客戶)
│   └── 客戶搜尋與選擇
└── MainSettingsPanel
    └── 客戶資訊顯示
```

### 資料流程

```mermaid
graph TD
    A[ItinerarySidebar] --> B[CustomerLinkModal]
    B --> C[搜尋現有客戶]
    B --> D[新建客戶]
    C --> E[選擇客戶]
    D --> F[CustomerForm]
    E --> G[連結客戶]
    F --> H[自動連結新客戶]
    G --> I[更新 Store]
    H --> I
    I --> J[MainSettingsPanel 顯示]
    I --> K[ItinerarySidebar 顯示]
```

## 核心功能

### 1. 客戶連結流程

#### 手動連結現有客戶

```typescript
// 流程：搜尋 → 選擇 → 連結
const handleLinkCustomer = async (customer: Customer) => {
  updateMainSettings({
    customer: customer,
    contactName: customer.name,
  });
  // 只有 ItinerarySidebar 顯示 Toast
};
```

#### 新建客戶並自動連結

```typescript
// 流程：新建 → 自動連結 → 關閉 Modal
const handleCreateCustomer = async (formData: CustomerFormData) => {
  const newCustomer = await createCustomer(token, formData);
  onLinkCustomer(newCustomer); // 自動連結
  onClose(); // 自動關閉
  // 顯示新建成功 Toast
};
```

### 2. Strapi v5 關聯處理

#### 連結客戶

```typescript
transformedData.customer = {
  connect: [customer.documentId],
};
```

#### 取消連結

```typescript
transformedData.customer = {
  disconnect: [currentCustomer.documentId],
};
```

### 3. UI 顯示邏輯

#### MainSettingsPanel 客戶顯示

```typescript
{customer ? (
  // 橘色主題資訊卡片
  <Box bg="orange.50" borderColor="orange.200">
    <HStack>
      <Icon as={FaUser} color="orange.500" />
      <Text color="orange.700">{customer.name}</Text>
    </HStack>
    <HStack>
      <Icon as={FaPhone} color="orange.500" />
      <Text color="orange.600">{customer.mobile}</Text>
    </HStack>
  </Box>
) : (
  // 一般輸入欄位
  <Input />
)}
```

#### ItinerarySidebar 客戶顯示

```typescript
<HStack>
  <Icon as={FaUser} color="orange.500" />
  <VStack>
    <Text>{linkedCustomer ? "客戶" : "聯絡人"}</Text>
    <Text>{linkedCustomer ? linkedCustomer.name : itinerary.contactName}</Text>
    {linkedCustomer && (
      <HStack>
        <Icon as={FaPhone} color="orange.500" />
        <Text>{linkedCustomer.mobile}</Text>
      </HStack>
    )}
  </VStack>
</HStack>
```

## 設計系統整合

### 色彩規範

- **主色**: `orange.500` (符合 `quickInfo.contact.color`)
- **背景**: `orange.50`
- **邊框**: `orange.200`
- **文字**: `orange.700` / `orange.600`

### 圖標規範

- **客戶/聯絡人**: `FaUser`
- **聯絡電話**: `FaPhone`

## 錯誤處理

### Toast 提示管理

```typescript
// 責任分離原則
// CustomerLinkModal: 僅顯示新建客戶相關提示
// ItinerarySidebar: 顯示連結/取消連結提示
```

### TypeScript 型別處理

```typescript
// 允許 Strapi 關聯操作的型別定義
const transformedData: any = { ...data };
// 避免與 Customer 型別衝突
```

## API 整合

### 查詢時載入客戶關聯

```typescript
const queryString = qs.stringify({
  populate: {
    customer: true, // 明確指定載入客戶關聯
  },
});
```

### 更新客戶關聯

```typescript
// 需要先取得當前行程資料（用於 disconnect）
if ("customer" in data && data.customer === undefined) {
  currentItinerary = await getItinerary(token, id);
}
```

## 測試策略

### 單元測試

- **CustomerForm**: 按鈕顯示、表單驗證
- **CustomerLinkModal**: 連結流程、Toast 管理
- **MainSettingsPanel**: 客戶資訊顯示切換
- **Itinerary Service**: Strapi 關聯處理

### 整合測試

- 完整客戶連結流程
- UI 一致性驗證
- Toast 提示去重

### 測試覆蓋重點

```typescript
describe("客戶連結功能", () => {
  it("不應出現重複 Toast");
  it("新建客戶後自動連結");
  it("UI 使用統一橘色主題");
  it("正確處理 Strapi v5 關聯格式");
});
```

## 效能考量

### 資料載入優化

- 使用 `populate: { customer: true }` 一次載入關聯資料
- 避免額外的 API 請求

### 狀態管理

- Store 模式：客戶連結狀態
- 本地狀態同步：`useEffect` 監聽變化

## 維護指南

### 常見問題

1. **客戶資訊不顯示**: 檢查 `populate.customer` 設定
2. **重複 Toast**: 確認只有 ItinerarySidebar 顯示提示
3. **型別錯誤**: 確認 `transformedData: any` 宣告

### 擴展建議

1. **客戶搜尋快取**: 減少重複 API 請求
2. **連結歷史**: 記錄客戶連結變更
3. **批量操作**: 支援多個行程的客戶連結

---

## 更新記錄

- **2024-12-19**: 初版文件，涵蓋完整功能架構和實作細節
