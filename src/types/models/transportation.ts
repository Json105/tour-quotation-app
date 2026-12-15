// 交通類型
export interface Transportation {
  id: string; // Unique identifier from Strapi
  name: string; // Name of the transportation
  displayName: string; // Display name of the transportation
  documentId: string; // Document ID from Strapi, new field
  dailyRate: number; // Cost per day
  overtimeFee: number; // Fee for overtime usage
  extraMileageFee: number; // Fee for exceeding mileage limits
  driverLunchFee: number; // Lunch fee for the driver, if applicable
  driverDinnerFee: number; // Dinner fee for the driver, if applicable
  driverAccommodationFee: number; // Accommodation fee for the driver, if applicable
  createdAt: string; // Creation timestamp from Strapi
  updatedAt: string; // Update timestamp from Strapi
}

// 交通列表查詢參數
export interface TransportationQueryParams {
  search?: string; // Search by name, displayName or regionCode
  regionCode?: string;
  sortBy?: "name" | "dailyRate" | "createdAt";
  sortOrder?: "asc" | "desc";
  page?: number;
  limit?: number;
}

// 交通表單數據
// documentId is included, id, createdAt, and updatedAt are excluded.
export type TransportationFormData = Omit<
  Transportation,
  "id" | "createdAt" | "updatedAt"
>;
