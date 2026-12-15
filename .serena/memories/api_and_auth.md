# API 規格與認證流程

## API 設計原則

- **後端**: 由 Strapi CMS 提供 RESTful API。
- **認證**: 所有需要權限的 API 端點都通過 JWT (JSON Web Token) 進行保護。
- **服務層**: 前端的所有 API 請求都必須通過 `src/services/strapi/` 中的服務函式進行封裝，禁止在元件中直接使用 `fetch` 呼叫 API 端點。

## 認證流程

1.  **登入**:

    - 使用者在登入頁面提交帳號密碼。
    - 前端呼叫 Strapi 的 `/api/auth/local` 端點。
    - 成功後，Strapi 回傳 `{ jwt: string, user: object }`。

2.  **Token 儲存**:

    - **嚴格規定**: JWT 必須儲存在 `HttpOnly`、`Secure`、`SameSite=Strict` 的 Cookie 中 (`auth_token`)。
    - **禁止**: 絕對禁止使用 `localStorage` 或 `sessionStorage` 儲存 JWT。
    - 使用者基本資訊可以儲存在另一個常規 Cookie 中 (`user_info`) 以便前端快速讀取。

3.  **API 請求**:

    - 前端 API 服務層在每次請求時，從 Cookie 中讀取 `auth_token`。
    - 將 Token 加入到 `Authorization` 標頭中：`Authorization: Bearer ${token}`。

4.  **登出**:

    - 呼叫 `authStore` 的 `logout` action。
    - 清除 `auth_token` 和 `user_info` Cookie。
    - 重置 `authStore` 的狀態。

5.  **Token 過期與 401 錯誤處理**:
    - 如果 API 請求回傳 `401 Unauthorized` 錯誤，表示 Token 無效或已過期。
    - API 服務層應捕獲此錯誤，並自動觸發 `authStore.logout()` 流程，將使用者導向登入頁面，提供無縫的重新認證體驗。

## API 服務層 (`src/services/strapi/`)

### 職責

- **封裝 `fetch`**: 提供具語意的函式，如 `fetchAttractions`, `createHotel`。
- **建構查詢**: `buildQuery` 函式負責將 `QueryParams` 物件轉換為 Strapi API 可接受的查詢字串 (包含 `filters`, `populate`, `sort`, `pagination`)。
- **資料轉換**: 呼叫 `mapResource` 函式將 Strapi 的回應轉換為前端的 TypeScript 模型。
- **錯誤處理**: 統一處理網路錯誤、伺服器錯誤和業務邏輯錯誤，並拋出標準化的 `Error` 物件。

### 範例：`fetchAttractions`

```typescript
// services/strapi/attraction.ts

export async function fetchAttractions(
  token: string,
  params: AttractionQueryParams = {},
): Promise<{ data: Attraction[]; meta: Pagination | null }> {
  const query = buildQuery(params);
  const response = await fetch(`${STRAPI_URL}/api/attractions?${query}`, {
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    // ... 錯誤處理邏輯
    throw new Error("Failed to fetch attractions");
  }

  const result = await response.json();
  return {
    data: result.data.map(mapAttraction),
    meta: result.meta ? result.meta.pagination : null,
  };
}
```

## 公開 API

- 對於公開檢視頁面（如分享給客戶的行程連結），使用一個獨立的、權限受限的 `Public API Token`。
- 這個 Token 在環境變數 (`NEXT_PUBLIC_VIEW_ITINERARY_API_TOKEN`) 中設定，並且只能讀取已發布的行程資料。
