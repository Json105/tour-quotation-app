// 餐食類型
// This interface should reflect the structure returned by mapMeal in meal.ts service
export interface Meal {
  id: string; // Unique identifier from Strapi
  documentId: string; // Document ID from Strapi, added based on user's mapMeal change
  name: string; // Name of the meal
  cost: number; // Cost of the meal
  websiteUrl: string; // Official website URL
  description: string; // Description of the meal
  regionCode: string; // Region code
  createdAt: string; // Creation timestamp
  updatedAt: string; // Update timestamp
  publishedAt: string; // Publish timestamp, added based on user's mapMeal change
  // Removed fields based on user's mapMeal change and linter errors:
  // images: { spring: string[]; summer: string[]; autumn: string[]; winter: string[]; };
  // currency: string;
  // status: 'active' | 'inactive';
  // mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  // cuisine: string;
  // dietaryRestrictions: string[];
  // notes: string[];
}

// 餐食列表查詢參數
export interface MealQueryParams {
  search?: string; // Search keyword
  regionCode?: string; // Filter by region code
  // status?: 'active' | 'inactive' // Removed as status is no longer in Meal type
  // mealType?: 'breakfast' | 'lunch' | 'dinner' | 'snack' // Removed
  // cuisine?: string // Removed
  sortBy?: "name" | "cost" | "createdAt"; // Sort field
  sortOrder?: "asc" | "desc"; // Sort order
  page?: number; // Page number
  limit?: number; // Page size
}

// 餐食表單數據
// Omit id, createdAt, updatedAt, and publishedAt (and documentId as it's likely system-assigned like id)
export interface MealFormData
  extends Omit<
    Meal,
    "id" | "documentId" | "createdAt" | "updatedAt" | "publishedAt"
  > {}
