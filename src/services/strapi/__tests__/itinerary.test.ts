process.env.NEXT_PUBLIC_STRAPI_API_URL = "http://localhost:1337/api";

import {
  fetchItineraries,
  getItinerary,
  createItinerary,
  updateItinerary,
  deleteItinerary,
  getPublicItinerary,
} from "../itinerary";
import {
  Itinerary,
  ItineraryFormData,
  ItineraryQueryParams,
  DailyItinerary,
  CostItem,
  TransportationDetail,
  QuotationType,
} from "@/types/models/itinerary";
import { Flight } from "@/types/models/flight";
import qs from "qs";

// Mock 全域 fetch
global.fetch = jest.fn();

const mockToken = "test-token";
const strapiUrl =
  process.env.NEXT_PUBLIC_STRAPI_API_URL || "http://localhost:1337/api";

// Helper to create a basic mock Itinerary for tests
const createMockItinerary = (
  id: string,
  overrides: Partial<Itinerary> = {},
): Itinerary => ({
  id,
  documentId: `doc-${id}`,
  name: `Itinerary ${id}`,
  subtitle: `Subtitle for ${id}`,
  contactName: "Test Contact",
  departureDate: "2024-01-01",
  duration: 5,
  numberOfTravelers: 2,
  quotationType: "direct",
  flights: [] as Flight[],
  dailyItineraries: [] as DailyItinerary[],
  costItem: { otherFees: 100, insuranceFee: 50 } as CostItem,
  orderStatus: "draft" as Itinerary["orderStatus"],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  transportationDetails: [] as TransportationDetail[],
  sellingPrice: 1000,
  exchangeRate: 1.0,
  destinationCurrency: "USD",
  ...overrides,
});

describe("Strapi Itinerary Service", () => {
  beforeEach(() => {
    process.env.NEXT_PUBLIC_STRAPI_API_URL = "http://localhost:1337/api";
    (fetch as jest.Mock).mockClear();
    // Restore original process.env if modified by a test
    // This is important if NEXT_PUBLIC_VIEW_ITINERARY_API_TOKEN is globally set for other tests
    // For now, getPublicItinerary tests will handle their own env var mocking.
  });

  describe("fetchItineraries", () => {
    const mockRawItinerary1 = {
      id: 1,
      documentId: "doc1",
      name: "Itinerary 1",
      departureDate: "2024-01-01",
      duration: 5,
      numberOfTravelers: 2,
      quotationType: "direct" as QuotationType,
      orderStatus: "draft" as Itinerary["orderStatus"],
      createdAt: "2023-01-01T00:00:00.000Z",
      updatedAt: "2023-01-01T00:00:00.000Z",
      flights: [],
      dailyItineraries: [],
      costItem: { otherFees: 0, insuranceFee: 0 },
      transportationDetails: [],
      sellingPrice: 0,
      exchangeRate: 1,
      destinationCurrency: "TWD",
      subtitle: "",
      contactName: "",
    };
    const mockRawItinerary2 = {
      id: 2,
      documentId: "doc2",
      name: "Itinerary 2",
      departureDate: "2024-02-01",
      duration: 7,
      numberOfTravelers: 4,
      quotationType: "wholesale" as QuotationType,
      orderStatus: "published" as Itinerary["orderStatus"],
      createdAt: "2023-01-02T00:00:00.000Z",
      updatedAt: "2023-01-02T00:00:00.000Z",
      flights: [],
      dailyItineraries: [],
      costItem: { otherFees: 0, insuranceFee: 0 },
      transportationDetails: [],
      sellingPrice: 0,
      exchangeRate: 1,
      destinationCurrency: "TWD",
      subtitle: "",
      contactName: "",
    };

    const mappedMockItinerary1: Itinerary = createMockItinerary("1", {
      ...mockRawItinerary1,
      id: "1",
    });
    const mappedMockItinerary2: Itinerary = createMockItinerary("2", {
      ...mockRawItinerary2,
      id: "2",
    });

    const mockMeta = {
      pagination: { page: 1, pageSize: 2, pageCount: 1, total: 2 },
    };

    it("should fetch itineraries successfully", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: [mockRawItinerary1, mockRawItinerary2],
          meta: mockMeta,
        }),
      });

      const params: ItineraryQueryParams = { page: 1, limit: 2 };
      const result = await fetchItineraries(mockToken, params);

      expect(fetch).toHaveBeenCalledTimes(1);
      const expectedQuery = qs.stringify(
        {
          populate: { customer: true },
          sort: ["departureDate:desc"],
          pagination: { page: 1, pageSize: 2 },
        },
        { encodeValuesOnly: true },
      );

      expect(fetch).toHaveBeenCalledWith(
        `${strapiUrl}/itineraries?${expectedQuery}`,
        { headers: { Authorization: `Bearer ${mockToken}` } },
      );
      expect(result.data).toEqual([mappedMockItinerary1, mappedMockItinerary2]);
      expect(result.meta).toEqual(mockMeta);
    });

    it("should build and call fetch with correct query for search, status, type, and sort", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: [], meta: {} }), // Return empty data for this test
      });

      const params: ItineraryQueryParams = {
        search: "Test",
        orderStatus: "booked",
        quotationType: "direct",
        sortBy: "departureDate",
        sortOrder: "desc",
      };

      await fetchItineraries(mockToken, params);

      const expectedQuery = qs.stringify(
        {
          populate: { customer: true },
          filters: {
            $and: [
              {
                $or: [
                  { name: { $contains: "Test" } },
                  { contactName: { $contains: "Test" } },
                  { customer: { name: { $contains: "Test" } } },
                ],
              },
              { orderStatus: { $eq: "booked" } },
              { quotationType: { $eq: "direct" } },
            ],
          },
          sort: ["departureDate:desc"],
        },
        { encodeValuesOnly: true },
      );

      expect(fetch).toHaveBeenCalledWith(
        `${strapiUrl}/itineraries?${expectedQuery}`,
        { headers: { Authorization: `Bearer ${mockToken}` } },
      );
    });

    it("should throw error if fetching itineraries fails", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({ ok: false });
      await expect(fetchItineraries(mockToken, {})).rejects.toThrow(
        "取得行程列表失敗",
      );
    });
  });

  describe("getItinerary", () => {
    const itineraryId = "1";
    const mockRawItinerary = {
      id: 1,
      documentId: "doc1",
      name: "Itinerary 1",
      departureDate: "2024-01-01",
      duration: 5,
      numberOfTravelers: 2,
      quotationType: "direct" as QuotationType,
      orderStatus: "draft" as Itinerary["orderStatus"],
      createdAt: "2023-01-01T00:00:00.000Z",
      updatedAt: "2023-01-01T00:00:00.000Z",
      flights: [],
      dailyItineraries: [],
      costItem: { otherFees: 0, insuranceFee: 0 },
      transportationDetails: [],
      sellingPrice: 0,
      exchangeRate: 1,
      destinationCurrency: "TWD",
      subtitle: "",
      contactName: "",
    };
    const mappedMockItinerary: Itinerary = createMockItinerary("1", {
      ...mockRawItinerary,
      id: "1",
    });

    it("should fetch a single itinerary successfully", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: mockRawItinerary }),
      });

      const result = await getItinerary(mockToken, itineraryId);

      expect(fetch).toHaveBeenCalledTimes(1);
      const expectedQuery = qs.stringify({ populate: { customer: true } });
      expect(fetch).toHaveBeenCalledWith(
        `${strapiUrl}/itineraries/${itineraryId}?${expectedQuery}`,
        { headers: { Authorization: `Bearer ${mockToken}` } },
      );
      expect(result).toEqual(mappedMockItinerary);
    });

    it("should return null if itinerary not found", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({ ok: false });
      const result = await getItinerary(mockToken, "non-existent-id");
      expect(result).toBeNull();
    });

    it("should throw error if mapItinerary fails (e.g. data is null)", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: null }),
      });
      await expect(getItinerary(mockToken, itineraryId)).rejects.toThrow(
        "資料為空，無法轉換為 Itinerary",
      );
    });
  });

  describe("createItinerary", () => {
    const newItineraryData: ItineraryFormData = {
      name: "New Itinerary",
      subtitle: "New Subtitle",
      contactName: "New Contact",
      departureDate: "2024-03-01",
      duration: 3,
      numberOfTravelers: 1,
      quotationType: "wholesale" as QuotationType,
      flights: [],
      dailyItineraries: [],
      costItem: { otherFees: 20, insuranceFee: 10 },
      orderStatus: "draft" as Itinerary["orderStatus"],
      transportationDetails: [],
      sellingPrice: 500,
      exchangeRate: 1.1,
      destinationCurrency: "EUR",
    };
    const createdRawItinerary = {
      id: 3,
      documentId: "doc-new",
      ...newItineraryData,
      createdAt: "2023-01-03T00:00:00.000Z",
      updatedAt: "2023-01-03T00:00:00.000Z",
    };
    const mappedCreatedItinerary: Itinerary = createMockItinerary("3", {
      ...createdRawItinerary,
      id: "3",
    });

    it("should create an itinerary successfully", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: createdRawItinerary }),
      });

      const result = await createItinerary(mockToken, newItineraryData);

      expect(fetch).toHaveBeenCalledTimes(1);
      expect(fetch).toHaveBeenCalledWith(`${strapiUrl}/itineraries`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${mockToken}`,
        },
        body: JSON.stringify({ data: newItineraryData }),
      });
      expect(result).toEqual(mappedCreatedItinerary);
    });

    it("should throw error if creating itinerary fails", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ error: { message: "Creation failed" } }),
      });
      await expect(
        createItinerary(mockToken, newItineraryData),
      ).rejects.toThrow("新增行程失敗");
    });
  });

  describe("updateItinerary", () => {
    const itineraryIdToUpdate = "3";
    const updateData: Partial<ItineraryFormData> = {
      name: "Updated Itinerary Name",
    };
    const updatedRawItinerary = {
      id: parseInt(itineraryIdToUpdate),
      documentId: "doc-updated",
      name: "Updated Itinerary Name",
      subtitle: "Original Subtitle",
      contactName: "Original Contact",
      departureDate: "2024-03-01",
      duration: 3,
      numberOfTravelers: 1,
      quotationType: "wholesale" as QuotationType,
      flights: [],
      dailyItineraries: [],
      costItem: { otherFees: 20, insuranceFee: 10 },
      orderStatus: "draft" as Itinerary["orderStatus"],
      createdAt: "2023-01-03T00:00:00.000Z",
      updatedAt: "2023-01-04T00:00:00.000Z",
      transportationDetails: [],
      sellingPrice: 500,
      exchangeRate: 1.1,
      destinationCurrency: "EUR",
    };
    const mappedUpdatedItinerary: Itinerary = createMockItinerary(
      itineraryIdToUpdate,
      { ...updatedRawItinerary, id: itineraryIdToUpdate },
    );

    it("should update an itinerary successfully", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: updatedRawItinerary }),
      });

      const result = await updateItinerary(
        mockToken,
        itineraryIdToUpdate,
        updateData,
      );

      expect(fetch).toHaveBeenCalledTimes(1);
      expect(fetch).toHaveBeenCalledWith(
        `${strapiUrl}/itineraries/${itineraryIdToUpdate}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${mockToken}`,
          },
          body: JSON.stringify({ data: updateData }),
        },
      );
      expect(result).toEqual(mappedUpdatedItinerary);
    });

    it("should throw error if updating itinerary fails", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ error: { message: "Update failed" } }),
      });
      await expect(
        updateItinerary(mockToken, itineraryIdToUpdate, updateData),
      ).rejects.toThrow("更新行程失敗");
    });
  });

  describe("deleteItinerary", () => {
    const itineraryIdToDelete = "3";

    it("should delete an itinerary successfully", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({ ok: true });

      await deleteItinerary(mockToken, itineraryIdToDelete);

      expect(fetch).toHaveBeenCalledTimes(1);
      expect(fetch).toHaveBeenCalledWith(
        `${strapiUrl}/itineraries/${itineraryIdToDelete}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${mockToken}` },
        },
      );
    });

    it("should throw error if deleting itinerary fails", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({ ok: false });
      await expect(
        deleteItinerary(mockToken, itineraryIdToDelete),
      ).rejects.toThrow("刪除行程失敗");
    });
  });

  describe("getPublicItinerary", () => {
    const publicItineraryId = "pub1";
    const mockPublicApiToken = "public-view-token";
    const mockRawItinerary = {
      id: 10,
      documentId: "doc-pub1",
      name: "Public Itinerary",
      departureDate: "2024-05-01",
      duration: 2,
      numberOfTravelers: 1,
      quotationType: "direct" as QuotationType,
      orderStatus: "published" as Itinerary["orderStatus"],
      createdAt: "2023-02-01T00:00:00.000Z",
      updatedAt: "2023-02-01T00:00:00.000Z",
      flights: [],
      dailyItineraries: [],
      costItem: { otherFees: 0, insuranceFee: 0 },
      transportationDetails: [],
      sellingPrice: 0,
      exchangeRate: 1,
      destinationCurrency: "TWD",
      subtitle: "",
      contactName: "",
    };
    const mappedMockPublicItinerary: Itinerary = createMockItinerary(
      publicItineraryId,
      { ...mockRawItinerary, id: String(mockRawItinerary.id) },
    );
    let originalEnv: NodeJS.ProcessEnv;

    beforeEach(() => {
      originalEnv = { ...process.env }; // Save original environment
      process.env.NEXT_PUBLIC_VIEW_ITINERARY_API_TOKEN = mockPublicApiToken;
    });

    afterEach(() => {
      process.env = originalEnv; // Restore original environment
    });

    it("should fetch a public itinerary successfully with API token", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: mockRawItinerary }),
      });

      const result = await getPublicItinerary(publicItineraryId);

      expect(fetch).toHaveBeenCalledTimes(1);
      const expectedQuery = qs.stringify({ populate: { customer: true } });
      expect(fetch).toHaveBeenCalledWith(
        `${strapiUrl}/itineraries/${publicItineraryId}?${expectedQuery}`,
        { headers: { Authorization: `Bearer ${mockPublicApiToken}` } },
      );
      expect(result).toEqual(mappedMockPublicItinerary);
    });

    it("should return null if public itinerary not found (404)", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({ ok: false, status: 404 });
      const result = await getPublicItinerary("non-existent-public-id");
      expect(result).toBeNull();
    });

    it("should throw error if fetching public itinerary fails for other reasons", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({ ok: false, status: 500 });
      await expect(getPublicItinerary(publicItineraryId)).rejects.toThrow(
        "取得行程失敗",
      );
    });

    it("should throw error if public API token is missing", async () => {
      delete process.env.NEXT_PUBLIC_VIEW_ITINERARY_API_TOKEN;
      await expect(getPublicItinerary(publicItineraryId)).rejects.toThrow(
        "缺少公開檢視 API Token",
      );
      expect(fetch).not.toHaveBeenCalled();
    });
  });
});
