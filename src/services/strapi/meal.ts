// src/services/strapi/meal.ts
// Service for handling meal-related API requests to Strapi
import { Meal, MealFormData, MealQueryParams } from "@/types/models/meal";
import qs from "qs";

// Get Strapi API URL from environment variables
const strapiUrl = process.env.NEXT_PUBLIC_STRAPI_API_URL as string;

// Helper function to map Strapi API response data to the Meal type
function mapMeal(data: any): Meal {
  if (!data) throw new Error("Data is empty, cannot map to Meal type");
  // Strapi returns custom fields under 'attributes', while 'id' is at the top level
  const attributes = data.attributes || data;
  return {
    id: String(data.id),
    documentId: data.documentId,
    name: data.name,
    cost: data.cost,
    websiteUrl: data.websiteUrl,
    description: data.description,
    regionCode: data.regionCode,
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
    publishedAt: data.publishedAt,
  };
}

// Helper function to build the query string for Strapi API requests using 'qs' library
function buildQuery(params: MealQueryParams = {}): string {
  const query: any = {
    filters: {},
    pagination: {},
    sort: [],
  };

  // Apply search filters if a search term is provided
  if (params.search) {
    query.filters.$or = [
      { name: { $contains: params.search } },
      { description: { $contains: params.search } },
      { regionCode: { $contains: params.search } },
    ];
  }
  // Apply specific filters for regionCode, status, mealType
  if (params.regionCode) {
    query.filters.regionCode = { $eq: params.regionCode };
  }

  // Apply sorting if sortBy and sortOrder are provided
  if (params.sortBy && params.sortOrder) {
    query.sort.push(`${params.sortBy}:${params.sortOrder}`);
  } else {
    // Default sort order if not specified
    query.sort.push("name:asc");
  }

  // Apply pagination if page or limit are provided
  if (params.page) {
    query.pagination.page = params.page;
  }
  if (params.limit) {
    query.pagination.pageSize = params.limit;
  }

  // Remove empty filter/pagination/sort objects if no parameters were applied to them
  if (Object.keys(query.filters).length === 0) {
    delete query.filters;
  }
  if (Object.keys(query.pagination).length === 0) {
    delete query.pagination;
  }
  if (query.sort.length === 0) {
    delete query.sort;
  }

  // Stringify the query object, encoding values only
  return qs.stringify(query, { encodeValuesOnly: true });
}

// Fetch a list of meals from Strapi with query parameters
export async function fetchMeals(
  token: string,
  params: MealQueryParams = {},
): Promise<{ data: Meal[]; meta: any }> {
  const queryString = buildQuery(params);

  try {
    // Add 'populate=*' to ensure all fields, including relations and components, are fetched
    const res = await fetch(`${strapiUrl}/meals?populate=*&${queryString}`, {
      headers: {
        Authorization: `Bearer ${token}`, // Authorization token for Strapi
      },
    });

    // Handle non-OK responses
    if (!res.ok) {
      let errorMessage = "未知錯誤";

      try {
        const errorData = await res.json();
        console.error("Failed to fetch meals list:", errorData);

        // 嘗試多種錯誤格式
        if (errorData.error?.message) {
          errorMessage = errorData.error.message;
        } else if (errorData.message) {
          errorMessage = errorData.message;
        } else if (errorData.details) {
          errorMessage = JSON.stringify(errorData.details);
        } else if (res.statusText) {
          errorMessage = res.statusText;
        } else {
          errorMessage = `HTTP ${res.status} 錯誤`;
        }
      } catch (parseError) {
        // 如果無法解析錯誤響應，使用狀態資訊
        errorMessage = res.statusText || `HTTP ${res.status} 錯誤`;
      }

      throw new Error(`無法載入餐食列表: ${errorMessage}`);
    }

    const data = await res.json();

    // 驗證響應格式
    if (!data || !Array.isArray(data.data)) {
      console.error("Invalid response format:", data);
      throw new Error("伺服器回傳格式錯誤");
    }

    // Map the Strapi response data to our Meal type
    return {
      data: data.data.map(mapMeal), // Strapi wraps array results in a 'data' property
      meta: data.meta || {
        pagination: { page: 1, pageSize: 10, pageCount: 1, total: 0 },
      }, // Strapi provides pagination and other metadata in 'meta'
    };
  } catch (error) {
    // 處理網路錯誤或其他異常
    if (error instanceof Error) {
      throw error; // 重新拋出已知錯誤
    } else {
      throw new Error("網路連線錯誤，請檢查網路狀態");
    }
  }
}

// Fetch a single meal by its ID from Strapi
export async function getMeal(token: string, id: string): Promise<Meal | null> {
  // Add 'populate=*' for single entries as well
  const res = await fetch(`${strapiUrl}/meals/${id}?populate=*`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) return null; // Return null if meal not found or error occurs
  const responseData = await res.json();
  return mapMeal(responseData.data); // Strapi wraps single entry results in a 'data' property
}

// Create a new meal in Strapi
export async function createMealApi(
  token: string,
  mealData: MealFormData,
): Promise<Meal> {
  const res = await fetch(`${strapiUrl}/meals`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    // Strapi expects the payload for create/update to be nested under a "data" key
    body: JSON.stringify({ data: mealData }),
  });
  if (!res.ok) {
    let errorMessage = "未知錯誤";
    try {
      const errorData = await res.json();
      console.error("Failed to create meal:", errorData);
      errorMessage =
        errorData.error?.message ||
        errorData.message ||
        res.statusText ||
        `HTTP ${res.status} 錯誤`;
    } catch (parseError) {
      errorMessage = res.statusText || `HTTP ${res.status} 錯誤`;
    }
    throw new Error(`無法建立餐食: ${errorMessage}`);
  }
  const result = await res.json();
  return mapMeal(result.data);
}

// Update an existing meal in Strapi by its ID
export async function updateMealApi(
  token: string,
  id: string,
  mealData: MealFormData,
): Promise<Meal> {
  const res = await fetch(`${strapiUrl}/meals/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ data: mealData }),
  });
  if (!res.ok) {
    let errorMessage = "未知錯誤";
    try {
      const errorData = await res.json();
      console.error("Failed to update meal:", errorData);
      errorMessage =
        errorData.error?.message ||
        errorData.message ||
        res.statusText ||
        `HTTP ${res.status} 錯誤`;
    } catch (parseError) {
      errorMessage = res.statusText || `HTTP ${res.status} 錯誤`;
    }
    throw new Error(`無法更新餐食: ${errorMessage}`);
  }
  const result = await res.json();
  return mapMeal(result.data);
}

// Delete a meal from Strapi by its ID
export async function deleteMealApi(token: string, id: string): Promise<void> {
  const res = await fetch(`${strapiUrl}/meals/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) {
    let errorMessage = "未知錯誤";
    try {
      const errorData = await res.json();
      console.error("Failed to delete meal:", errorData);
      errorMessage =
        errorData.error?.message ||
        errorData.message ||
        res.statusText ||
        `HTTP ${res.status} 錯誤`;
    } catch (parseError) {
      errorMessage = res.statusText || `HTTP ${res.status} 錯誤`;
    }
    throw new Error(`無法刪除餐食: ${errorMessage}`);
  }
}
