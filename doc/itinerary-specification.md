# 行程規格文件

## 行程系統概覽

行程管理是 旅遊報價系統的核心功能，提供完整的旅遊行程建立、編輯、管理與報價功能。系統支援多日行程規劃，包含景點安排、餐食預訂、住宿安排、交通規劃等完整服務。

## 資料模型定義

### 主行程 (Itinerary)

```typescript
interface Itinerary {
  id: number;
  name: string; // 行程名稱
  departureDate: string; // 出發日期 (YYYY-MM-DD)
  days: number; // 行程天數
  travelers: number; // 旅客人數
  quotationType: QuotationType; // 報價類型 (B2C/B2B)
  dailyItineraries: DailyItinerary[]; // 每日行程陣列
  transportation: TransportationDetail; // 交通安排
  costs: CostItem[]; // 成本項目
  flight: FlightInfo; // 航班資訊
  exchangeRate: number; // 匯率
  profitMargin: number; // 利潤率
  orderStatus: string; // 訂單狀態
  createdAt: string; // 建立時間
  updatedAt: string; // 更新時間
}
```

### 每日行程 (DailyItinerary)

```typescript
interface DailyItinerary {
  id: number;
  day: number; // 第幾天
  date: string; // 日期 (YYYY-MM-DD)
  title: string; // 當日標題
  description?: string; // 當日描述
  attractions: Attraction[]; // 景點陣列
  meals: Meal[]; // 餐食陣列
  hotel: DailyHotel; // 住宿安排
  notes?: string; // 備註事項
}
```

### 每日住宿 (DailyHotel)

```typescript
interface DailyHotel {
  hotelId: number; // 飯店 ID
  hotel: Hotel; // 飯店資訊
  roomType: string; // 房型
  rooms: number; // 房間數
  nights: number; // 住宿夜數
  mealPlan: string; // 餐食計畫
  totalPrice: number; // 總價格
}
```

### 交通安排 (TransportationDetail)

```typescript
interface TransportationDetail {
  transportationId: number; // 交通工具 ID
  transportation: Transportation; // 交通工具資訊
  usageDays: number; // 用車天數
  overtimeHours: number; // 超時時數
  extraKilometers: number; // 超公里數
  driverMeals: number; // 司機餐費天數
  driverAccommodation: number; // 司機住宿天數
  totalCost: number; // 總成本
}
```

### 成本項目 (CostItem)

```typescript
interface CostItem {
  id: number;
  category: string; // 成本類別
  name: string; // 項目名稱
  quantity: number; // 數量
  unitPrice: number; // 單價
  totalPrice: number; // 總價
  currency: string; // 幣別
  notes?: string; // 備註
}
```

### 航班資訊 (FlightInfo)

```typescript
interface FlightInfo {
  outbound: Flight; // 去程航班
  inbound: Flight; // 回程航班
  totalPrice: number; // 總機票價格
}
```

### 報價類型 (QuotationType)

```typescript
type QuotationType = "B2C" | "B2B";
// B2C: 直客報價
// B2B: 同業報價
```

## 業務邏輯規則

### 行程建立流程

1. **基本資訊設定**

   - 輸入行程名稱
   - 選擇出發日期
   - 設定行程天數 (1-30天)
   - 輸入旅客人數 (1-200人)
   - 選擇報價類型 (直客/同業)

2. **每日行程安排**

   - 系統根據天數自動產生每日行程框架
   - 設定每日標題與描述
   - 安排景點參觀順序
   - 規劃餐食時間與地點
   - 選擇住宿飯店與房型

3. **交通安排**

   - 選擇適合的交通工具
   - 設定用車天數
   - 計算超時與超公里費用
   - 安排司機餐宿費用

4. **航班規劃**
   - 設定去程航班資訊
   - 設定回程航班資訊
   - 計算機票總費用

### 成本計算邏輯

#### 住宿成本計算

```
住宿總成本 = Σ(每日飯店價格 × 房間數 × 住宿夜數)
```

#### 餐食成本計算

```
餐食總成本 = Σ(餐廳價格 × 旅客人數)
```

#### 景點成本計算

```
景點總成本 = Σ(景點門票 × 旅客人數)
```

#### 交通成本計算

```
交通總成本 = (每日車價 × 用車天數) +
            (超時費 × 超時時數) +
            (超公里費 × 超公里數) +
            (司機餐費 × 天數) +
            (司機住宿費 × 夜數)
```

#### 機票成本計算

```
機票總成本 = (去程票價 + 回程票價) × 旅客人數
```

#### 其他成本

- 保險費用
- 簽證費用
- 導遊費用
- 小費建議
- 行政費用

### 報價計算邏輯

#### 直客報價 (B2C)

```
直客售價 = (總成本 × (1 + 利潤率)) × 匯率
```

#### 同業報價 (B2B)

```
同業售價 = 總成本 × 匯率
```

### 狀態管理

#### 行程狀態

- `draft`: 草稿
- `quoted`: 已報價
- `confirmed`: 已確認
- `cancelled`: 已取消
- `completed`: 已完成

#### 狀態轉換規則

```
draft → quoted → confirmed → completed
  ↓       ↓         ↓
cancelled cancelled cancelled
```

## 資料驗證規則

### 行程基本資訊驗證

- **名稱**: 必填，長度 1-100 字元
- **出發日期**: 必填，不可早於今日
- **天數**: 必填，範圍 1-30
- **旅客人數**: 必填，範圍 1-200
- **報價類型**: 必填，B2C 或 B2B

### 每日行程驗證

- **日期**: 必須連續且符合行程天數
- **標題**: 必填，長度 1-50 字元
- **景點**: 至少一個景點
- **餐食**: 每日至少一餐
- **住宿**: 除最後一天外必須有住宿

### 成本驗證

- **單價**: 必須為非負數
- **數量**: 必須為正整數
- **幣別**: 必須為有效的貨幣代碼

## API 介面規格

### 取得行程列表

```http
GET /api/itineraries
Parameters:
  - page: 頁碼
  - limit: 每頁筆數
  - search: 搜尋關鍵字
  - status: 狀態篩選
  - quotationType: 報價類型篩選
```

### 取得單一行程

```http
GET /api/itineraries/{id}
Response: 完整的行程資料
```

### 建立行程

```http
POST /api/itineraries
Body: ItineraryFormData
Response: 建立的行程資料
```

### 更新行程

```http
PUT /api/itineraries/{id}
Body: 部分或完整的行程資料
Response: 更新後的行程資料
```

### 複製行程

```http
POST /api/itineraries/{id}/duplicate
Response: 複製的新行程資料
```

### 計算行程成本

```http
POST /api/itineraries/{id}/calculate-cost
Response: 計算後的成本明細
```

### 產生報價單

```http
GET /api/itineraries/{id}/quotation
Response: 報價單資料
```

### 產生確認單

```http
GET /api/itineraries/{id}/confirmation
Response: 確認單資料
```

## 使用者介面規格

### 行程列表頁面

- 表格式呈現行程資訊
- 支援搜尋與篩選
- 分頁瀏覽
- 快速操作按鈕 (編輯、複製、刪除)

### 行程編輯頁面

- 左側: 編輯表單
- 右側: 即時預覽
- 底部: 成本計算面板
- 頂部: 操作按鈕列

### 每日行程編輯

- 時間軸式呈現
- 拖拉排序功能
- 即時新增/移除項目
- 視覺化時間安排

### 成本計算面板

- 分類成本明細
- 即時計算更新
- 利潤率調整
- 報價建議顯示

## 權限控制

### 操作權限

- **查看**: 所有使用者
- **建立**: 登入使用者
- **編輯**: 行程建立者或管理員
- **刪除**: 行程建立者或管理員
- **報價**: 登入使用者

### 資料存取權限

- 使用者只能存取自己建立的行程
- 管理員可存取所有行程
- 公開頁面不需認證

## 快取策略

### 資料快取

- 行程列表: 5分鐘快取
- 行程詳細: 1分鐘快取
- 成本計算: 即時計算，不快取

### 靜態資源快取

- 圖片: 1天快取
- CSS/JS: 1小時快取
- PDF: 30分鐘快取

## 效能優化

### 載入優化

- 分頁載入行程列表
- 懶載入行程詳細資料
- 圖片延遲載入

### 計算優化

- 成本計算快取
- 批次更新機制
- 非同步處理重計算

### 儲存優化

- 定期自動儲存
- 變更追蹤機制
- 樂觀鎖定防衝突
