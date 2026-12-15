# API 規格文件

## API 架構設計

旅遊行程報價系統採用 RESTful API 設計原則，提供清晰、一致的介面規範。目前使用 Mock API 實作，未來將整合 Strapi CMS 作為後端服務。

## 基礎設定

### Base URL

```
開發環境: http://localhost:3000/api
正式環境: https://your-domain.com/api
```

### 認證方式

使用 JWT Token 進行認證，透過 HTTP Header 傳遞：

```
Authorization: Bearer <jwt_token>
```

### 回應格式

所有 API 回應均採用統一的 JSON 格式：

#### 成功回應

```json
{
  "success": true,
  "data": {...},
  "message": "操作成功"
}
```

#### 錯誤回應

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "錯誤描述",
    "details": {...}
  }
}
```

## 認證 API

### 登入

```http
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

**回應:**

```json
{
  "success": true,
  "data": {
    "user": {
      "id": 1,
      "email": "user@example.com",
      "name": "使用者名稱"
    },
    "token": "jwt_token_here"
  }
}
```

### 驗證 Token

```http
GET /auth/me
Authorization: Bearer <jwt_token>
```

## 行程管理 API

### 取得行程列表

```http
GET /itineraries?page=1&limit=10&search=keyword
Authorization: Bearer <jwt_token>
```

**查詢參數:**

- `page`: 頁碼 (預設: 1)
- `limit`: 每頁筆數 (預設: 10)
- `search`: 搜尋關鍵字
- `status`: 行程狀態篩選

**回應:**

```json
{
  "success": true,
  "data": {
    "itineraries": [...],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 100,
      "totalPages": 10
    }
  }
}
```

### 取得單一行程

```http
GET /itineraries/{id}
Authorization: Bearer <jwt_token>
```

### 建立行程

```http
POST /itineraries
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "name": "行程名稱",
  "departureDate": "2024-03-01",
  "days": 5,
  "travelers": 10,
  "quotationType": "B2C",
  "dailyItineraries": [...],
  "transportation": {...},
  "costs": {...}
}
```

### 更新行程

```http
PUT /itineraries/{id}
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  // 更新的行程資料
}
```

### 刪除行程

```http
DELETE /itineraries/{id}
Authorization: Bearer <jwt_token>
```

## 元件管理 API

### 景點 API

#### 取得景點列表

```http
GET /attractions?page=1&limit=10&search=keyword&category=文化歷史
```

#### 建立景點

```http
POST /attractions
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "name": "景點名稱",
  "category": "文化歷史",
  "address": "景點地址",
  "description": "景點描述",
  "price": 500,
  "images": [...]
}
```

### 飯店 API

#### 取得飯店列表

```http
GET /hotels?page=1&limit=10&search=keyword&area=東京
```

#### 建立飯店

```http
POST /hotels
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "name": "飯店名稱",
  "area": "東京",
  "address": "飯店地址",
  "description": "飯店描述",
  "roomTypes": [...],
  "mealPlans": [...]
}
```

### 餐食 API

#### 取得餐食列表

```http
GET /meals?page=1&limit=10&search=keyword&cuisine=日式
```

#### 建立餐食

```http
POST /meals
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "name": "餐廳名稱",
  "cuisine": "日式",
  "mealType": "晚餐",
  "address": "餐廳地址",
  "description": "餐廳描述",
  "price": 1500
}
```

### 交通 API

#### 取得交通工具列表

```http
GET /transportations?page=1&limit=10&search=keyword&vehicleType=巴士
```

#### 建立交通工具

```http
POST /transportations
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "vehicleType": "巴士",
  "capacity": 45,
  "dailyRate": 15000,
  "overtimeRate": 2000,
  "driverFee": 8000,
  "description": "車輛描述"
}
```

## 公開檢視 API

### 取得公開行程資訊

```http
GET /public/itineraries/{id}
```

### 取得確認單資訊

```http
GET /public/confirmation-sheet/{id}
```

### 取得報價單資訊

```http
GET /public/quotation/{id}
```

## 檔案上傳 API

### 上傳圖片

```http
POST /upload/images
Authorization: Bearer <jwt_token>
Content-Type: multipart/form-data

files: [File, File, ...]
```

**回應:**

```json
{
  "success": true,
  "data": {
    "images": [
      {
        "id": 1,
        "url": "https://example.com/image1.jpg",
        "alt": "圖片描述"
      }
    ]
  }
}
```

## 錯誤碼定義

| 錯誤碼           | HTTP 狀態碼 | 描述           |
| ---------------- | ----------- | -------------- |
| AUTH_REQUIRED    | 401         | 需要認證       |
| AUTH_INVALID     | 401         | 認證無效       |
| ACCESS_DENIED    | 403         | 權限不足       |
| NOT_FOUND        | 404         | 資源不存在     |
| VALIDATION_ERROR | 422         | 資料驗證錯誤   |
| SERVER_ERROR     | 500         | 伺服器內部錯誤 |

## 資料驗證規則

### 行程資料驗證

- `name`: 必填，長度 1-100 字元
- `departureDate`: 必填，日期格式 YYYY-MM-DD
- `days`: 必填，數字範圍 1-30
- `travelers`: 必填，數字範圍 1-200

### 元件資料驗證

- `name`: 必填，長度 1-100 字元
- `price`: 選填，非負數
- `description`: 選填，長度不超過 1000 字元

## API 版本控制

目前版本: v1

- 向後相容性保證
- 重大變更將發布新版本
- 舊版本將有 6 個月的支援期

## 速率限制

- 一般 API: 每分鐘 100 次請求
- 上傳 API: 每分鐘 10 次請求
- 超過限制將回傳 429 狀態碼

## 快取策略

- GET 請求支援 ETag 快取
- 建議使用 Cache-Control 標頭
- 靜態資源支援 CDN 快取
