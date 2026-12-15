import {
  Attraction,
  AttractionFormData,
  AttractionQueryParams,
} from "@/types/models/attraction";
import qs from "qs";

const strapiUrl = process.env.NEXT_PUBLIC_STRAPI_API_URL as string;

// Helper: Map Strapi response to Attraction type
function mapAttraction(data: any): Attraction {
  if (!data) throw new Error("資料為空，無法轉換為 Attraction");

  return {
    id: String(data.id),
    documentId: data.documentId,
    name: data.name,
    cost: data.cost,
    websiteUrl: data.websiteUrl,
    description: data.description,
    regionCode: data.regionCode,
    images: data.images || [],
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
    publishedAt: data.publishedAt,
  };
}

// Helper: 組合查詢參數，使用 qs 套件
function buildQuery(params: AttractionQueryParams = {}): string {
  const query: any = {};
  // filters
  if (params.search) {
    query.filters = {
      $or: [
        { name: { $contains: params.search } },
        { description: { $contains: params.search } },
        { regionCode: { $contains: params.search } },
      ],
    };
  }
  if (params.regionCode) {
    query.filters = query.filters || {};
    query.filters.regionCode = { $eq: params.regionCode };
  }
  // sort
  if (params.sortBy && params.sortOrder) {
    query.sort = [`${params.sortBy}:${params.sortOrder}`];
  }
  // pagination
  if (params.page || params.limit) {
    query.pagination = {};
    if (params.page) query.pagination.page = params.page;
    if (params.limit) query.pagination.pageSize = params.limit;
  }

  // 圖片只取 url 和 name
  query.populate = {
    images: {
      // fields: ['url', 'alternativeText', 'caption', 'width', 'height', 'formats.small.url', 'formats.medium.url', 'formats.thumbnail.url', 'formats.large.url'],
      fields: ["url", "name"],
    },
  };

  // 用 qs.stringify 產生 query string
  return qs.stringify(query, { encodeValuesOnly: true });
}

// Fetch attractions with query params
export async function fetchAttractions(
  token: string,
  params: AttractionQueryParams = {},
): Promise<{ data: Attraction[]; meta: any }> {
  const queryString = buildQuery(params);
  // 若 queryString 為空，僅帶 ?
  const url = queryString
    ? `${strapiUrl}/attractions?${queryString}`
    : `${strapiUrl}/attractions?`;
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) throw new Error("取得景點列表失敗");
  const data = await res.json();
  return {
    data: data.data.map(mapAttraction),
    meta: data.meta,
  };
}

// Fetch a single attraction by ID
export async function getAttraction(
  token: string,
  id: string,
): Promise<Attraction | null> {
  // 設定 populate 參數，和 fetchAttractions 一樣
  const query: any = {};
  // 圖片只取 url 和 name
  query.populate = {
    images: {
      fields: ["url", "name"],
    },
  };

  const queryString = qs.stringify(query, { encodeValuesOnly: true });
  const res = await fetch(`${strapiUrl}/attractions/${id}?${queryString}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) return null;
  const data = await res.json();
  return mapAttraction(data.data);
}

// Create a new attraction
export async function createAttraction(
  token: string,
  data: AttractionFormData,
): Promise<Attraction> {
  const { documentId, images, ...createData } = data;
  // 將 AttractionImage[] 轉換為 number[] (圖片 ID 陣列)
  const processedData = {
    ...createData,
    images: (images || []).map((img) => parseInt(img.id)),
  };
  const res = await fetch(`${strapiUrl}/attractions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ data: processedData }),
  });
  if (!res.ok) throw new Error("新增景點失敗");
  const result = await res.json();
  return mapAttraction(result.data);
}

// Update an existing attraction
export async function updateAttraction(
  token: string,
  id: string,
  data: AttractionFormData,
): Promise<Attraction> {
  const { documentId, images, ...updateData } = data;
  // 將 AttractionImage[] 轉換為 number[] (圖片 ID 陣列)
  const processedData = {
    ...updateData,
    images: (images || []).map((img) => parseInt(img.id)),
  };
  const res = await fetch(`${strapiUrl}/attractions/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ data: processedData }),
  });
  if (!res.ok) throw new Error("更新景點失敗");
  const result = await res.json();
  return mapAttraction(result.data);
}

// Delete an attraction
export async function deleteAttraction(
  token: string,
  id: string,
): Promise<void> {
  const res = await fetch(`${strapiUrl}/attractions/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) throw new Error("刪除景點失敗");
}
