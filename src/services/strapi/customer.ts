/**
 * 客戶相關的 API 服務
 */
import {
  Customer,
  CustomerFormData,
  CustomerQueryParams,
} from "@/types/models/customer";
import qs from "qs";

// 從環境變數中獲取 Strapi API URL
const strapiUrl = process.env.NEXT_PUBLIC_STRAPI_API_URL as string;

/**
 * 將從 Strapi API 收到的資料轉換為標準的 Customer 型別
 * @param data - 從 API 收到的原始資料
 * @returns - 標準化的 Customer 物件
 */
export const mapCustomer = (data: any): Customer => {
  if (!data) throw new Error("Customer data is null or undefined");
  const attributes = data.attributes || data;
  return {
    id: String(data.id),
    documentId: attributes.documentId || `CUS_${data.id}`,
    name: attributes.name,
    mobile: attributes.mobile,
    address: attributes.address,
    notes: attributes.notes,
    createdAt: attributes.createdAt,
    updatedAt: attributes.updatedAt,
    publishedAt: attributes.publishedAt,
    itineraries: attributes.itineraries || [],
  };
};

/**
 * 根據查詢參數建立 Strapi API 的查詢字串
 * @param params - 查詢參數
 * @returns - Strapi 查詢字串
 */
const buildQuery = (params: CustomerQueryParams = {}): string => {
  const query: any = {
    filters: {},
    pagination: {},
    sort: [],
    populate: {
      itineraries: {
        fields: ["name", "departureDate"],
      },
    },
  };

  if (params.search) {
    query.filters.$or = [{ name: { $containsi: params.search } }];
  }

  if (params.sortBy && params.sortOrder) {
    query.sort.push(`${params.sortBy}:${params.sortOrder}`);
  } else {
    query.sort.push("createdAt:desc");
  }

  if (params.page) {
    query.pagination.page = params.page;
  }
  if (params.limit) {
    query.pagination.pageSize = params.limit;
  }

  if (Object.keys(query.filters).length === 0) {
    delete query.filters;
  }
  if (Object.keys(query.pagination).length === 0) {
    delete query.pagination;
  }
  if (query.sort.length === 0) {
    delete query.sort;
  }

  return qs.stringify(query, { encodeValuesOnly: true });
};

/**
 * 獲取客戶列表
 * @param token - 使用者認證 token
 * @param params - 查詢參數
 * @returns - 客戶列表及分頁資訊
 */
export const fetchCustomers = async (
  token: string,
  params: CustomerQueryParams = {},
): Promise<{ data: Customer[]; meta: any }> => {
  const queryString = buildQuery(params);
  const res = await fetch(`${strapiUrl}/customers?${queryString}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    const errorData = await res.json();
    console.error("Failed to fetch customers list:", errorData);
    throw new Error(
      `Failed to fetch customers list: ${errorData.error?.message || res.statusText}`,
    );
  }
  const data = await res.json();
  return {
    data: data.data.map(mapCustomer),
    meta: data.meta,
  };
};

/**
 * 根據 ID 獲取單一客戶資料
 * @param token - 使用者認證 token
 * @param id - 客戶 ID
 * @returns - 單一客戶物件或 null
 */
export const getCustomerById = async (
  token: string,
  customerId: string,
): Promise<Customer | null> => {
  try {
    // 在 Strapi v5 中，使用 documentId 或 id 都可以查詢單一記錄
    const res = await fetch(`${strapiUrl}/customers/${customerId}?populate=*`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok) {
      console.error("Failed to fetch customer:", res.status, res.statusText);
      return null;
    }

    const responseData = await res.json();
    return mapCustomer(responseData.data);
  } catch (error) {
    console.error("Error fetching customer:", error);
    return null;
  }
};

/**
 * 新增客戶
 * @param token - 使用者認證 token
 * @param customerData - 新客戶的表單資料
 * @returns - 新建立的客戶物件
 */
export const createCustomer = async (
  token: string,
  customerData: CustomerFormData,
): Promise<Customer> => {
  const res = await fetch(`${strapiUrl}/customers`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ data: customerData }),
  });

  if (!res.ok) {
    const errorData = await res.json();
    console.error("Failed to create customer:", errorData);
    throw new Error(
      `Failed to create customer: ${errorData.error?.message || res.statusText}`,
    );
  }
  const result = await res.json();
  return mapCustomer(result.data);
};

/**
 * 更新客戶資料
 * @param token - 使用者認證 token
 * @param id - 要更新的客戶 ID
 * @param customerData - 更新的客戶表單資料
 * @returns - 更新後的客戶物件
 */
export const updateCustomer = async (
  token: string,
  id: string,
  customerData: CustomerFormData,
): Promise<Customer> => {
  const res = await fetch(`${strapiUrl}/customers/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ data: customerData }),
  });

  if (!res.ok) {
    const errorData = await res.json();
    console.error("Failed to update customer:", errorData);
    throw new Error(
      `Failed to update customer: ${errorData.error?.message || res.statusText}`,
    );
  }
  const result = await res.json();
  return mapCustomer(result.data);
};

/**
 * 刪除客戶
 * @param token - 使用者認證 token
 * @param id - 要刪除的客戶 ID
 */
export const deleteCustomer = async (
  token: string,
  id: string,
): Promise<void> => {
  const res = await fetch(`${strapiUrl}/customers/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    const errorData = await res.json();
    console.error("Failed to delete customer:", errorData);
    throw new Error(
      `Failed to delete customer: ${errorData.error?.message || res.statusText}`,
    );
  }
};
