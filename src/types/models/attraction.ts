export interface AttractionImage {
  id: string; // 圖片 ID
  url: string; // 原始圖片 URL
  name: string; // 原始檔案名稱
}

// 景點類型
// Attraction type for frontend, matches Strapi response
export interface Attraction {
  id: string; // Unique identifier from Strapi
  documentId: string; // Document ID from Strapi
  name: string; // Name of the attraction
  cost: number; // Cost of the attraction
  websiteUrl: string; // Official website URL
  description: string; // Description of the attraction
  regionCode: string; // Region code
  images: AttractionImage[]; // 景點圖片陣列
  createdAt: string; // Creation timestamp
  updatedAt: string; // Update timestamp
  publishedAt: string; // Publish timestamp
}

// 景點列表查詢參數
export interface AttractionQueryParams {
  search?: string; // Search keyword
  regionCode?: string; // Filter by region code
  sortBy?: "name" | "cost" | "createdAt"; // Sort field
  sortOrder?: "asc" | "desc"; // Sort order
  page?: number; // Page number
  limit?: number; // Page size
}

// 景點表單數據
// Attraction form data for create/update (omit id, createdAt, updatedAt, publishedAt)
export interface AttractionFormData
  extends Omit<Attraction, "id" | "createdAt" | "updatedAt" | "publishedAt"> {}
