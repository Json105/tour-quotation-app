/**
 * 客戶資料模型
 */

/**
 * 客戶關聯的行程（僅部分資訊）
 */
interface CustomerItinerary {
  id: string;
  documentId: string;
  name: string;
  departureDate?: string; // 新增 departureDate 屬性
}

/**
 * 客戶基本介面
 */
export interface Customer {
  id: string;
  documentId: string;
  name: string;
  mobile: string;
  address?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
  itineraries?: CustomerItinerary[];
}

/**
 * 用於新增/編輯客戶的表單資料介面
 * 排除了系統自動產生的欄位，並明確定義關聯的型別
 */
export type CustomerFormData = Omit<
  Customer,
  | "id"
  | "documentId"
  | "createdAt"
  | "updatedAt"
  | "publishedAt"
  | "itineraries"
> & {
  itineraries?: string[]; // 關聯的行程 ID 列表
};

/**
 * 獲取客戶列表的查詢參數介面
 */
export interface CustomerQueryParams {
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}
