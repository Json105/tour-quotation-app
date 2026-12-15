// src/services/strapi/transportation.ts
// Service for handling transportation-related API requests to Strapi
import {
  Transportation,
  TransportationFormData,
  TransportationQueryParams,
} from "@/types/models/transportation";
import qs from "qs";

// Get Strapi API URL from environment variables
const strapiUrl = process.env.NEXT_PUBLIC_STRAPI_API_URL as string;

// Helper function to map Strapi API response data to the Transportation type
function mapTransportation(data: any): Transportation {
  if (!data)
    throw new Error("Data is empty, cannot map to Transportation type");

  return {
    id: String(data.id), // ID is usually at the top level
    name: data.name,
    displayName: data.displayName,
    documentId: data.documentId, // Assuming documentId is within attributes
    dailyRate: data.dailyRate,
    overtimeFee: data.overtimeFee,
    extraMileageFee: data.extraMileageFee,
    driverLunchFee: data.driverLunchFee,
    driverDinnerFee: data.driverDinnerFee,
    driverAccommodationFee: data.driverAccommodationFee,
    createdAt: data.createdAt, // Strapi usually provides these at the top level of attributes or data
    updatedAt: data.updatedAt,
  };
}

// Helper function to build the query string for Strapi API requests
function buildQuery(params: TransportationQueryParams = {}): string {
  const query: any = {
    filters: {},
    pagination: {},
    sort: [],
    // populate: '*' // Handled in fetch calls directly for now
  };

  if (params.search) {
    query.filters.$or = [
      { name: { $contains: params.search } },
      { displayName: { $contains: params.search } },
      // Add other searchable fields if necessary
    ];
  }
  if (params.regionCode) {
    query.filters.regionCode = { $eq: params.regionCode };
  }
  // if (params.status) { // Omitted as status is removed from query params type
  //   query.filters.status = { $eq: params.status };
  // }

  if (params.sortBy && params.sortOrder) {
    query.sort.push(`${params.sortBy}:${params.sortOrder}`);
  } else {
    query.sort.push("name:asc"); // Default sort: by name ascending
  }

  if (params.page) {
    query.pagination.page = params.page;
  }
  if (params.limit) {
    query.pagination.pageSize = params.limit;
  }

  if (Object.keys(query.filters).length === 0) delete query.filters;
  if (Object.keys(query.pagination).length === 0) delete query.pagination;
  if (query.sort.length === 0) delete query.sort;

  return qs.stringify(query, { encodeValuesOnly: true });
}

// Fetch a list of transportations from Strapi
export async function fetchTransportations(
  token: string,
  params: TransportationQueryParams = {},
): Promise<{ data: Transportation[]; meta: any }> {
  const queryString = buildQuery(params);
  const res = await fetch(
    `${strapiUrl}/transportations?populate=*&${queryString}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );
  if (!res.ok) {
    const errorData = await res.json();
    console.error("Failed to fetch transportations list:", errorData);
    throw new Error(
      `Failed to fetch transportations: ${errorData.error?.message || res.statusText}`,
    );
  }
  const responseData = await res.json();
  return {
    data: responseData.data.map(mapTransportation),
    meta: responseData.meta,
  };
}

// Fetch a single transportation by its ID
export async function getTransportation(
  token: string,
  id: string,
): Promise<Transportation | null> {
  const res = await fetch(`${strapiUrl}/transportations/${id}?populate=*`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) {
    if (res.status === 404) return null; // Not found
    const errorData = await res.json();
    console.error(`Failed to fetch transportation with ID ${id}:`, errorData);
    throw new Error(
      `Failed to fetch transportation: ${errorData.error?.message || res.statusText}`,
    );
  }
  const responseData = await res.json();
  return mapTransportation(responseData.data);
}

// Create a new transportation
export async function createTransportationApi(
  token: string,
  transportationData: TransportationFormData,
): Promise<Transportation> {
  const res = await fetch(`${strapiUrl}/transportations`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ data: transportationData }), // Strapi expects payload under "data" key
  });
  if (!res.ok) {
    const errorData = await res.json();
    console.error("Failed to create transportation:", errorData);
    throw new Error(
      `Failed to create transportation: ${errorData.error?.message || res.statusText}`,
    );
  }
  const result = await res.json();
  return mapTransportation(result.data);
}

// Update an existing transportation by its ID
export async function updateTransportationApi(
  token: string,
  id: string,
  transportationData: TransportationFormData,
): Promise<Transportation> {
  // Note: Strapi typically uses the database ID (numeric) in the URL for PUT/DELETE,
  // while documentId might be a custom field. Ensure 'id' here is the correct Strapi ID.
  const res = await fetch(`${strapiUrl}/transportations/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ data: transportationData }),
  });
  if (!res.ok) {
    const errorData = await res.json();
    console.error(`Failed to update transportation with ID ${id}:`, errorData);
    throw new Error(
      `Failed to update transportation: ${errorData.error?.message || res.statusText}`,
    );
  }
  const result = await res.json();
  return mapTransportation(result.data);
}

// Delete a transportation by its ID
export async function deleteTransportationApi(
  token: string,
  id: string,
): Promise<void> {
  const res = await fetch(`${strapiUrl}/transportations/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) {
    const errorData = await res.json();
    console.error(`Failed to delete transportation with ID ${id}:`, errorData);
    throw new Error(
      `Failed to delete transportation: ${errorData.error?.message || res.statusText}`,
    );
  }
}
