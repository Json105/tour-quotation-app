import {
  Itinerary,
  ItineraryFormData,
  ItineraryQueryParams,
} from "@/types/models/itinerary";
import qs from "qs";

const strapiUrl = process.env.NEXT_PUBLIC_STRAPI_API_URL as string;

// Helper: Map Strapi response to Itinerary type
function mapItinerary(data: any): Itinerary {
  if (!data) throw new Error("資料為空，無法轉換為 Itinerary");

  return {
    id: String(data.id),
    documentId: data.documentId,
    name: data.name,
    subtitle: data.subtitle,
    contactName: data.contactName,
    customer: data.customer, // 映射客戶關聯資料
    departureDate: data.departureDate,
    duration: data.duration,
    numberOfTravelers: data.numberOfTravelers,
    quotationType: data.quotationType,
    flights: data.flights,
    dailyItineraries: data.dailyItineraries,
    costItem: data.costItem,
    orderStatus: data.orderStatus,
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
    transportationDetails: data.transportationDetails,
    sellingPrice: data.sellingPrice,
    exchangeRate: data.exchangeRate,
    destinationCurrency: data.destinationCurrency,
    imageCategory: data.imageCategory,
    confirmationSheet: data.confirmationSheet,
    quotationSheet: data.quotationSheet,
  };
}

// Helper: 組合查詢參數，使用 qs 套件
function buildQuery(params: ItineraryQueryParams = {}): string {
  const query: any = {
    populate: {
      customer: true, // 明確指定載入客戶關聯
    },
  };

  const filterConditions: any[] = [];

  // Keyword search for name, contactName, or customer name
  if (params.search) {
    filterConditions.push({
      $or: [
        { name: { $contains: params.search } },
        { contactName: { $contains: params.search } },
        { customer: { name: { $contains: params.search } } },
      ],
    });
  }

  // DepartureDate filter (using $between for a range of years)
  if (params.departureDate && /^\d{2}-\d{2}$/.test(params.departureDate)) {
    const orConditions: any[] = [];
    const currentYear = new Date().getFullYear();
    // Search 5 years in the past and 5 years in the future
    for (let i = -3; i <= 3; i++) {
      const year = currentYear + i;
      const startDate = `${year}-${params.departureDate}T00:00:00.000Z`;
      const endDate = `${year}-${params.departureDate}T23:59:59.999Z`;
      orConditions.push({
        departureDate: {
          $between: [startDate, endDate],
        },
      });
    }
    filterConditions.push({ $or: orConditions });
  }

  // OrderStatus filter
  if (params.orderStatus) {
    filterConditions.push({
      orderStatus: { $eq: params.orderStatus },
    });
  }

  // QuotationType filter
  if (params.quotationType) {
    filterConditions.push({
      quotationType: { $eq: params.quotationType },
    });
  }

  // Only add the 'filters' key if there are conditions to apply
  if (filterConditions.length > 0) {
    query.filters = { $and: filterConditions };
  }

  // sort
  if (params.sortBy && params.sortOrder) {
    query.sort = [`${params.sortBy}:${params.sortOrder}`];
  } else {
    // 預設按照出發日期降序排序（最新的在上面）
    query.sort = ["departureDate:desc"];
  }
  // pagination
  if (params.page || params.limit) {
    query.pagination = {};
    if (params.page) query.pagination.page = params.page;
    if (params.limit) query.pagination.pageSize = params.limit;
  }
  // 用 qs.stringify 產生 query string
  return qs.stringify(query, { encodeValuesOnly: true });
}

// Fetch itineraries with query params
export async function fetchItineraries(
  token: string,
  params: ItineraryQueryParams = {},
): Promise<{ data: Itinerary[]; meta: any }> {
  const queryString = buildQuery(params);
  const res = await fetch(`${strapiUrl}/itineraries?${queryString}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) throw new Error("取得行程列表失敗");
  const data = await res.json();
  return {
    data: data.data.map(mapItinerary),
    meta: data.meta,
  };
}

// Fetch a single itinerary by ID
export async function getItinerary(
  token: string,
  id: string,
): Promise<Itinerary | null> {
  const queryString = qs.stringify({
    populate: {
      customer: true, // 明確指定載入客戶關聯
    },
  });
  const res = await fetch(`${strapiUrl}/itineraries/${id}?${queryString}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) return null;
  const data = await res.json();
  return mapItinerary(data.data);
}

// Create a new itinerary
export async function createItinerary(
  token: string,
  data: ItineraryFormData,
): Promise<Itinerary> {
  // 在此處新增排序邏輯
  if (data.dailyItineraries && Array.isArray(data.dailyItineraries)) {
    data.dailyItineraries.sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
    );
  }

  // 轉換客戶關聯格式為 Strapi v5 格式
  const transformedData = transformCustomerRelation(data);

  const res = await fetch(`${strapiUrl}/itineraries`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ data: transformedData }),
  });
  if (!res.ok) {
    const error = await res.json();
    console.error("新增行程失敗:", error);
    throw new Error("新增行程失敗");
  }
  const result = await res.json();
  return mapItinerary(result.data);
}

// Helper: 處理 Strapi v5 關聯格式
function transformCustomerRelation(
  data: Partial<ItineraryFormData>,
  currentItinerary?: Itinerary,
): any {
  const transformedData: any = { ...data };

  // 處理客戶關聯
  if ("customer" in data) {
    if (data.customer && data.customer.documentId) {
      // 連結客戶
      transformedData.customer = {
        connect: [data.customer.documentId],
      };
    } else if (data.customer === undefined || data.customer === null) {
      // 取消連結客戶 - 需要指定要取消連結的 documentId
      if (currentItinerary?.customer?.documentId) {
        transformedData.customer = {
          disconnect: [currentItinerary.customer.documentId],
        };
      } else {
        // 如果沒有當前客戶，直接設為 null
        transformedData.customer = null;
      }
    }
    // 如果客戶資料存在但沒有 documentId，保持原樣（不做處理）
  }

  return transformedData;
}

// Update an existing itinerary
export async function updateItinerary(
  token: string,
  id: string,
  data: Partial<ItineraryFormData>,
): Promise<Itinerary> {
  // 如果要處理客戶關聯，先取得當前行程資料
  let currentItinerary: Itinerary | null = null;
  if (
    "customer" in data &&
    (data.customer === undefined || data.customer === null)
  ) {
    currentItinerary = await getItinerary(token, id);
  }

  // 在此處新增排序邏輯
  if (data.dailyItineraries && Array.isArray(data.dailyItineraries)) {
    data.dailyItineraries.sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
    );
  }

  // 轉換客戶關聯格式為 Strapi v5 格式
  const transformedData = transformCustomerRelation(
    data,
    currentItinerary || undefined,
  );

  const res = await fetch(`${strapiUrl}/itineraries/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ data: transformedData }),
  });
  if (!res.ok) {
    const error = await res.json();
    console.error("更新行程失敗:", error);
    throw new Error("更新行程失敗");
  }
  const result = await res.json();
  return mapItinerary(result.data);
}

// Delete an itinerary
export async function deleteItinerary(
  token: string,
  id: string,
): Promise<void> {
  const res = await fetch(`${strapiUrl}/itineraries/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) throw new Error("刪除行程失敗");
}

// 公開檢視行程 - 使用專用的 API Token，不需要用戶登入
export async function getPublicItinerary(
  id: string,
): Promise<Itinerary | null> {
  const apiToken = process.env.NEXT_PUBLIC_VIEW_ITINERARY_API_TOKEN;
  if (!apiToken) {
    throw new Error("缺少公開檢視 API Token");
  }

  const queryString = qs.stringify({
    populate: {
      customer: true, // 明確指定載入客戶關聯
    },
  });
  const res = await fetch(`${strapiUrl}/itineraries/${id}?${queryString}`, {
    headers: {
      Authorization: `Bearer ${apiToken}`,
    },
  });

  if (!res.ok) {
    if (res.status === 404) {
      return null; // 找不到行程
    }
    throw new Error("取得行程失敗");
  }

  const data = await res.json();
  return mapItinerary(data.data);
}
