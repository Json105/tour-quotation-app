// src/services/strapi/hotel.ts
// Service for handling hotel-related API requests to Strapi
import { Hotel, HotelFormData, HotelQueryParams } from "@/types/models/hotel";
import qs from "qs";

// Get Strapi API URL from environment variables
const strapiUrl = process.env.NEXT_PUBLIC_STRAPI_API_URL as string;

// Helper function to map Strapi API response data to the Hotel type
function mapHotel(data: any): Hotel {
  if (!data) throw new Error("Data is empty, cannot map to Hotel type");
  const attributes = data.attributes || data; // Strapi returns fields under 'attributes' or directly
  return {
    id: String(data.id),
    documentId: attributes.documentId, // Assuming documentId comes from attributes if not top-level
    name: attributes.name,
    websiteUrl: attributes.websiteUrl,
    description: attributes.description,
    regionCode: attributes.regionCode,
    createdAt: attributes.createdAt, // Strapi usually provides these at the top level of attributes or data
    updatedAt: attributes.updatedAt,
    publishedAt: attributes.publishedAt,
    // Map other hotel-specific fields here if they are added to the Hotel type
    // e.g., address: attributes.address, phone: attributes.phone, etc.
  };
}

// Helper function to build the query string for Strapi API requests using 'qs' library
function buildQuery(params: HotelQueryParams = {}): string {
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
      // Add other searchable fields if necessary, e.g., address
    ];
  }
  if (params.regionCode) {
    query.filters.regionCode = { $eq: params.regionCode };
  }

  // Apply sorting if sortBy and sortOrder are provided
  if (params.sortBy && params.sortOrder) {
    query.sort.push(`${params.sortBy}:${params.sortOrder}`);
  } else {
    query.sort.push("name:asc"); // Default sort order
  }

  // Apply pagination if page or limit are provided
  if (params.page) {
    query.pagination.page = params.page;
  }
  if (params.limit) {
    query.pagination.pageSize = params.limit;
  }

  // Remove empty filter/pagination/sort objects if no parameters were applied
  if (Object.keys(query.filters).length === 0) delete query.filters;
  if (Object.keys(query.pagination).length === 0) delete query.pagination;
  if (query.sort.length === 0) delete query.sort;

  return qs.stringify(query, { encodeValuesOnly: true });
}

// Fetch a list of hotels from Strapi with query parameters
export async function fetchHotels(
  token: string,
  params: HotelQueryParams = {},
): Promise<{ data: Hotel[]; meta: any }> {
  const queryString = buildQuery(params);
  const res = await fetch(`${strapiUrl}/hotels?populate=*&${queryString}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) {
    const errorData = await res.json();
    console.error("Failed to fetch hotels list:", errorData);
    throw new Error(
      `Failed to fetch hotels list: ${errorData.error?.message || res.statusText}`,
    );
  }
  const data = await res.json();
  return {
    data: data.data.map(mapHotel),
    meta: data.meta,
  };
}

// Fetch a single hotel by its ID from Strapi
export async function getHotel(
  token: string,
  id: string,
): Promise<Hotel | null> {
  const res = await fetch(`${strapiUrl}/hotels/${id}?populate=*`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) return null;
  const responseData = await res.json();
  return mapHotel(responseData.data);
}

// Create a new hotel in Strapi
export async function createHotelApi(
  token: string,
  hotelData: HotelFormData,
): Promise<Hotel> {
  const res = await fetch(`${strapiUrl}/hotels`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ data: hotelData }), // Strapi expects payload under "data" key
  });
  if (!res.ok) {
    const errorData = await res.json();
    console.error("Failed to create hotel:", errorData);
    throw new Error(
      `Failed to create hotel: ${errorData.error?.message || res.statusText}`,
    );
  }
  const result = await res.json();
  return mapHotel(result.data);
}

// Update an existing hotel in Strapi by its ID
export async function updateHotelApi(
  token: string,
  id: string,
  hotelData: HotelFormData,
): Promise<Hotel> {
  const res = await fetch(`${strapiUrl}/hotels/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ data: hotelData }),
  });
  if (!res.ok) {
    const errorData = await res.json();
    console.error("Failed to update hotel:", errorData);
    throw new Error(
      `Failed to update hotel: ${errorData.error?.message || res.statusText}`,
    );
  }
  const result = await res.json();
  return mapHotel(result.data);
}

// Delete a hotel from Strapi by its ID
export async function deleteHotelApi(token: string, id: string): Promise<void> {
  const res = await fetch(`${strapiUrl}/hotels/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) {
    const errorData = await res.json();
    console.error("Failed to delete hotel:", errorData);
    throw new Error(
      `Failed to delete hotel: ${errorData.error?.message || res.statusText}`,
    );
  }
}
