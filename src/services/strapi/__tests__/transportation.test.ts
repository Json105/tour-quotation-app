process.env.NEXT_PUBLIC_STRAPI_API_URL = "http://localhost:1337/api";

import {
  fetchTransportations,
  getTransportation,
  createTransportationApi,
  updateTransportationApi,
  deleteTransportationApi,
} from "../transportation";
import {
  Transportation,
  TransportationFormData,
  TransportationQueryParams,
} from "@/types/models/transportation";
import qs from "qs";

// Mock 全域 fetch
global.fetch = jest.fn();

const mockToken = "test-token";
const strapiUrl =
  process.env.NEXT_PUBLIC_STRAPI_API_URL || "http://localhost:1337/api";

// Helper to create mock raw data (as Strapi might return it)
const createMockRawTransportationData = (
  id: number | string,
  overrides: Partial<Omit<Transportation, "id">> = {},
): any => ({
  id: Number(id),
  name: `Bus ${id}`,
  displayName: `Comfort Bus ${id}`,
  documentId: `doc-bus-${id}`,
  dailyRate: 200 + Number(id),
  overtimeFee: 20,
  extraMileageFee: 2,
  driverLunchFee: 15,
  driverDinnerFee: 15,
  driverAccommodationFee: 50,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  ...overrides,
});

// Helper to map raw data to Transportation type (as mapTransportation would)
const mapRawToTransportationType = (rawData: any): Transportation => ({
  ...rawData,
  id: String(rawData.id), // Ensure id is string
});

describe("Strapi Transportation Service", () => {
  beforeEach(() => {
    process.env.NEXT_PUBLIC_STRAPI_API_URL = "http://localhost:1337/api";
    (fetch as jest.Mock).mockClear();
  });

  describe("fetchTransportations", () => {
    const rawData1 = createMockRawTransportationData(1);
    // Note: regionCode is used in query params but not part of Transportation model itself.
    // The mock for rawData2 doesn't need regionCode unless mapTransportation expects it.
    const rawData2 = createMockRawTransportationData(2, {
      name: "Van 2",
      displayName: "Luxury Van 2",
    });
    const mappedTransportations: Transportation[] = [
      mapRawToTransportationType(rawData1),
      mapRawToTransportationType(rawData2),
    ];
    const mockMeta = {
      pagination: { page: 1, pageSize: 2, pageCount: 1, total: 2 },
    };

    it("should fetch transportations successfully with default sort", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: [rawData1, rawData2], meta: mockMeta }),
      });

      const params: TransportationQueryParams = { page: 1, limit: 2 };
      const result = await fetchTransportations(mockToken, params);

      expect(fetch).toHaveBeenCalledTimes(1);
      const expectedQuery = qs.stringify(
        {
          pagination: { page: 1, pageSize: 2 },
          sort: ["name:asc"],
        },
        { encodeValuesOnly: true },
      );

      expect(fetch).toHaveBeenCalledWith(
        `${strapiUrl}/transportations?populate=*&${expectedQuery}`,
        { headers: { Authorization: `Bearer ${mockToken}` } },
      );
      expect(result.data).toEqual(mappedTransportations);
      expect(result.meta).toEqual(mockMeta);
    });

    it("should build query correctly for search, regionCode, and sort", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: [], meta: {} }),
      });
      const params: TransportationQueryParams = {
        search: "Bus",
        regionCode: "TPE",
        sortBy: "dailyRate",
        sortOrder: "desc",
      };
      await fetchTransportations(mockToken, params);

      const expectedQueryObject = {
        filters: {
          $or: [
            { name: { $contains: "Bus" } },
            { displayName: { $contains: "Bus" } },
          ],
          regionCode: { $eq: "TPE" },
        },
        sort: ["dailyRate:desc"],
      };
      const expectedQueryString = qs.stringify(expectedQueryObject, {
        encodeValuesOnly: true,
      });
      expect(fetch).toHaveBeenCalledWith(
        `${strapiUrl}/transportations?populate=*&${expectedQueryString}`,
        { headers: { Authorization: `Bearer ${mockToken}` } },
      );
    });

    it("should handle fetch transportations failure", async () => {
      const errorResponse = { error: { message: "Server error" } };
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        json: async () => errorResponse,
        statusText: "Internal Server Error",
      });
      await expect(fetchTransportations(mockToken, {})).rejects.toThrow(
        "Failed to fetch transportations: Server error",
      );
    });
  });

  describe("getTransportation", () => {
    const transportationId = "1";
    const rawData = createMockRawTransportationData(transportationId);
    const mappedData = mapRawToTransportationType(rawData);

    it("should fetch a single transportation successfully", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: rawData }),
      });
      const result = await getTransportation(mockToken, transportationId);
      expect(fetch).toHaveBeenCalledTimes(1);
      expect(fetch).toHaveBeenCalledWith(
        `${strapiUrl}/transportations/${transportationId}?populate=*`,
        { headers: { Authorization: `Bearer ${mockToken}` } },
      );
      expect(result).toEqual(mappedData);
    });

    it("should return null if transportation not found (404)", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({ ok: false, status: 404 });
      const result = await getTransportation(mockToken, "non-existent-id");
      expect(result).toBeNull();
    });

    it("should throw error if fetching fails for other reasons", async () => {
      const errorResponse = { error: { message: "Fetch error" } };
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 500,
        json: async () => errorResponse,
        statusText: "Server Error",
      });
      await expect(
        getTransportation(mockToken, transportationId),
      ).rejects.toThrow("Failed to fetch transportation: Fetch error");
    });

    it("should throw error if mapTransportation fails (e.g. data is null)", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: null }),
      });
      await expect(
        getTransportation(mockToken, transportationId),
      ).rejects.toThrow("Data is empty, cannot map to Transportation type");
    });
  });

  describe("createTransportationApi", () => {
    const newTransportationFormData: TransportationFormData = {
      name: "New Shuttle",
      displayName: "Airport Shuttle",
      documentId: "doc-shuttle-new", // FormData includes documentId
      dailyRate: 150,
      overtimeFee: 15,
      extraMileageFee: 1,
      driverLunchFee: 10,
      driverDinnerFee: 10,
      driverAccommodationFee: 40,
    };
    const createdRawData = createMockRawTransportationData(3, {
      ...newTransportationFormData,
    });
    const mappedCreatedData = mapRawToTransportationType(createdRawData);

    it("should create a transportation successfully", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: createdRawData }),
      });
      const result = await createTransportationApi(
        mockToken,
        newTransportationFormData,
      );
      expect(fetch).toHaveBeenCalledTimes(1);
      expect(fetch).toHaveBeenCalledWith(`${strapiUrl}/transportations`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${mockToken}`,
        },
        body: JSON.stringify({ data: newTransportationFormData }),
      });
      expect(result).toEqual(mappedCreatedData);
    });

    it("should throw error if creating transportation fails", async () => {
      const errorResponse = { error: { message: "Creation failed" } };
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        json: async () => errorResponse,
        statusText: "Bad Request",
      });
      await expect(
        createTransportationApi(mockToken, newTransportationFormData),
      ).rejects.toThrow("Failed to create transportation: Creation failed");
    });
  });

  describe("updateTransportationApi", () => {
    const transportationIdToUpdate = "3";
    const updateFormData: TransportationFormData = {
      name: "Updated Shuttle",
      displayName: "Updated Airport Shuttle",
      documentId: "doc-shuttle-updated",
      dailyRate: 160,
      overtimeFee: 18,
      extraMileageFee: 1.5,
      driverLunchFee: 12,
      driverDinnerFee: 12,
      driverAccommodationFee: 45,
    };
    const updatedRawData = createMockRawTransportationData(
      transportationIdToUpdate,
      { ...updateFormData },
    );
    const mappedUpdatedData = mapRawToTransportationType(updatedRawData);

    it("should update a transportation successfully", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: updatedRawData }),
      });
      const result = await updateTransportationApi(
        mockToken,
        transportationIdToUpdate,
        updateFormData,
      );
      expect(fetch).toHaveBeenCalledTimes(1);
      expect(fetch).toHaveBeenCalledWith(
        `${strapiUrl}/transportations/${transportationIdToUpdate}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${mockToken}`,
          },
          body: JSON.stringify({ data: updateFormData }),
        },
      );
      expect(result).toEqual(mappedUpdatedData);
    });

    it("should throw error if updating transportation fails", async () => {
      const errorResponse = { error: { message: "Update failed" } };
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        json: async () => errorResponse,
        statusText: "Bad Request",
      });
      await expect(
        updateTransportationApi(
          mockToken,
          transportationIdToUpdate,
          updateFormData,
        ),
      ).rejects.toThrow("Failed to update transportation: Update failed");
    });
  });

  describe("deleteTransportationApi", () => {
    const transportationIdToDelete = "3";

    it("should delete a transportation successfully", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: createMockRawTransportationData(transportationIdToDelete),
        }),
      });
      await deleteTransportationApi(mockToken, transportationIdToDelete);
      expect(fetch).toHaveBeenCalledTimes(1);
      expect(fetch).toHaveBeenCalledWith(
        `${strapiUrl}/transportations/${transportationIdToDelete}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${mockToken}` },
        },
      );
    });

    it("should throw error if deleting transportation fails", async () => {
      const errorResponse = { error: { message: "Deletion failed" } };
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        json: async () => errorResponse,
        statusText: "Forbidden",
      });
      await expect(
        deleteTransportationApi(mockToken, transportationIdToDelete),
      ).rejects.toThrow("Failed to delete transportation: Deletion failed");
    });
  });
});
