// 飯店類型
export interface Hotel {
  id: string; // Unique identifier from Strapi
  documentId: string; // Document ID from Strapi
  name: string; // Name of the hotel
  description: string; // Description of the hotel
  websiteUrl: string; // Official website URL
  regionCode: string; // Region code
  createdAt: string; // Creation timestamp
  updatedAt: string; // Update timestamp
  publishedAt: string; // Publish timestamp
  // Potentially other hotel-specific fields might be added here later from Strapi
  // e.g., address, phone, starRating, amenities etc. For now, align with user provided fields.
}

// 飯店列表查詢參數
export interface HotelQueryParams {
  search?: string; // Search keyword for name, regionCode
  regionCode?: string; // Filter by region code
  // status?: 'active' | 'inactive' // Removed as status is not in the simplified Hotel interface
  sortBy?: "name" | "createdAt"; // Sort field (cost might not be applicable directly to hotel as it is for meal/attraction)
  sortOrder?: "asc" | "desc"; // Sort order
  page?: number; // Page number
  limit?: number; // Page size
}

// 飯店表單數據
// Omit system-generated fields including documentId
export interface HotelFormData
  extends Omit<
    Hotel,
    "id" | "documentId" | "createdAt" | "updatedAt" | "publishedAt"
  > {}
