process.env.NEXT_PUBLIC_STRAPI_API_URL = "http://localhost:1337/api";
import {
  fetchHotels,
  getHotel,
  createHotelApi,
  updateHotelApi,
  deleteHotelApi,
} from "../hotel";
import { Hotel, HotelFormData, HotelQueryParams } from "@/types/models/hotel";
import qs from "qs";

// Mock 全域 fetch
global.fetch = jest.fn();

const mockToken = "test-token";
const strapiUrl =
  process.env.NEXT_PUBLIC_STRAPI_API_URL || "http://localhost:1337/api";

describe("Strapi Hotel Service", () => {
  beforeEach(() => {
    (fetch as jest.Mock).mockClear();
  });

  describe("fetchHotels", () => {
    const mockHotelRawData = [
      {
        id: 1,
        attributes: {
          documentId: "doc1",
          name: "Hotel Alpha",
          websiteUrl: "http://alpha.com",
          description: "Alpha desc",
          regionCode: "TPE",
          createdAt: "2023-01-01T00:00:00.000Z",
          updatedAt: "2023-01-01T00:00:00.000Z",
          publishedAt: "2023-01-01T00:00:00.000Z",
        },
      },
      {
        id: 2,
        attributes: {
          documentId: "doc2",
          name: "Hotel Beta",
          websiteUrl: "http://beta.com",
          description: "Beta desc",
          regionCode: "KHH",
          createdAt: "2023-01-02T00:00:00.000Z",
          updatedAt: "2023-01-02T00:00:00.000Z",
          publishedAt: "2023-01-02T00:00:00.000Z",
        },
      },
    ];
    const mappedMockHotels: Hotel[] = [
      {
        id: "1",
        documentId: "doc1",
        name: "Hotel Alpha",
        websiteUrl: "http://alpha.com",
        description: "Alpha desc",
        regionCode: "TPE",
        createdAt: "2023-01-01T00:00:00.000Z",
        updatedAt: "2023-01-01T00:00:00.000Z",
        publishedAt: "2023-01-01T00:00:00.000Z",
      },
      {
        id: "2",
        documentId: "doc2",
        name: "Hotel Beta",
        websiteUrl: "http://beta.com",
        description: "Beta desc",
        regionCode: "KHH",
        createdAt: "2023-01-02T00:00:00.000Z",
        updatedAt: "2023-01-02T00:00:00.000Z",
        publishedAt: "2023-01-02T00:00:00.000Z",
      },
    ];
    const mockMeta = {
      pagination: { page: 1, pageSize: 2, pageCount: 1, total: 2 },
    };

    it("should fetch hotels successfully with default sort", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: mockHotelRawData, meta: mockMeta }),
      });

      const params: HotelQueryParams = { page: 1, limit: 2 };
      const result = await fetchHotels(mockToken, params);

      expect(fetch).toHaveBeenCalledTimes(1);
      const expectedQuery = qs.stringify(
        {
          pagination: { page: 1, pageSize: 2 },
          sort: ["name:asc"],
        },
        { encodeValuesOnly: true },
      );

      expect(fetch).toHaveBeenCalledWith(
        `${strapiUrl}/hotels?populate=*&${expectedQuery}`,
        { headers: { Authorization: `Bearer ${mockToken}` } },
      );
      expect(result.data).toEqual(mappedMockHotels);
      expect(result.meta).toEqual(mockMeta);
    });

    it("should fetch hotels with specific search, sort, and regionCode", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: [], meta: {} }),
      });

      const params: HotelQueryParams = {
        search: "Alpha",
        regionCode: "TPE",
        sortBy: "createdAt",
        sortOrder: "desc",
      };
      await fetchHotels(mockToken, params);

      const expectedQueryObject = {
        filters: {
          $or: [
            { name: { $contains: "Alpha" } },
            { description: { $contains: "Alpha" } },
            { regionCode: { $contains: "Alpha" } },
          ],
          regionCode: { $eq: "TPE" },
        },
        sort: ["createdAt:desc"],
      };
      const expectedQueryString = qs.stringify(expectedQueryObject, {
        encodeValuesOnly: true,
      });

      expect(fetch).toHaveBeenCalledWith(
        `${strapiUrl}/hotels?populate=*&${expectedQueryString}`,
        { headers: { Authorization: `Bearer ${mockToken}` } },
      );
    });

    it("should handle fetch hotels failure", async () => {
      const errorResponse = { error: { message: "Server error" } };
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        json: async () => errorResponse,
        statusText: "Internal Server Error",
      });

      await expect(fetchHotels(mockToken, {})).rejects.toThrow(
        "Failed to fetch hotels list: Server error",
      );
    });

    it("should use statusText if error message is not available on failure", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ error: {} }),
        statusText: "Custom Status Text",
      });
      await expect(fetchHotels(mockToken, {})).rejects.toThrow(
        "Failed to fetch hotels list: Custom Status Text",
      );
    });
  });

  describe("getHotel", () => {
    const hotelId = "1";
    const mockHotelRawData = {
      id: 1,
      attributes: {
        documentId: "doc1",
        name: "Hotel Alpha",
        websiteUrl: "http://alpha.com",
        description: "Alpha desc",
        regionCode: "TPE",
        createdAt: "2023-01-01T00:00:00.000Z",
        updatedAt: "2023-01-01T00:00:00.000Z",
        publishedAt: "2023-01-01T00:00:00.000Z",
      },
    };
    const mappedMockHotel: Hotel = {
      id: "1",
      documentId: "doc1",
      name: "Hotel Alpha",
      websiteUrl: "http://alpha.com",
      description: "Alpha desc",
      regionCode: "TPE",
      createdAt: "2023-01-01T00:00:00.000Z",
      updatedAt: "2023-01-01T00:00:00.000Z",
      publishedAt: "2023-01-01T00:00:00.000Z",
    };

    it("should fetch a single hotel successfully", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: mockHotelRawData }),
      });

      const result = await getHotel(mockToken, hotelId);

      expect(fetch).toHaveBeenCalledTimes(1);
      expect(fetch).toHaveBeenCalledWith(
        `${strapiUrl}/hotels/${hotelId}?populate=*`,
        { headers: { Authorization: `Bearer ${mockToken}` } },
      );
      expect(result).toEqual(mappedMockHotel);
    });

    it("should return null if hotel not found (res.ok is false)", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({ ok: false });
      const result = await getHotel(mockToken, "non-existent-id");
      expect(result).toBeNull();
    });

    it("should throw error if mapHotel fails (e.g. data is null)", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: null }),
      });
      await expect(getHotel(mockToken, hotelId)).rejects.toThrow(
        "Data is empty, cannot map to Hotel type",
      );
    });
  });

  describe("createHotelApi", () => {
    const newHotelFormData: HotelFormData = {
      documentId: "doc-gamma",
      name: "Hotel Gamma",
      websiteUrl: "http://gamma.com",
      description: "Gamma desc",
      regionCode: "TXG",
    };
    const createdHotelRawData = {
      id: 3,
      attributes: {
        ...newHotelFormData,
        createdAt: "2023-01-03T00:00:00.000Z",
        updatedAt: "2023-01-03T00:00:00.000Z",
        publishedAt: "2023-01-03T00:00:00.000Z",
      },
    };
    const mappedCreatedHotel: Hotel = {
      id: "3",
      ...newHotelFormData,
      createdAt: "2023-01-03T00:00:00.000Z",
      updatedAt: "2023-01-03T00:00:00.000Z",
      publishedAt: "2023-01-03T00:00:00.000Z",
    };

    it("should create a hotel successfully", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: createdHotelRawData }),
      });

      const result = await createHotelApi(mockToken, newHotelFormData);

      expect(fetch).toHaveBeenCalledTimes(1);
      expect(fetch).toHaveBeenCalledWith(`${strapiUrl}/hotels`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${mockToken}`,
        },
        body: JSON.stringify({ data: newHotelFormData }),
      });
      expect(result).toEqual(mappedCreatedHotel);
    });

    it("should throw error if creating hotel fails", async () => {
      const errorResponse = { error: { message: "Creation failed" } };
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        json: async () => errorResponse,
        statusText: "Bad Request",
      });

      await expect(createHotelApi(mockToken, newHotelFormData)).rejects.toThrow(
        "Failed to create hotel: Creation failed",
      );
    });
  });

  describe("updateHotelApi", () => {
    const hotelIdToUpdate = "3";
    const hotelUpdateData: HotelFormData = {
      documentId: "doc-gamma-updated",
      name: "Hotel Gamma Updated",
      websiteUrl: "http://gamma-updated.com",
      description: "Gamma updated desc",
      regionCode: "TNN",
    };
    const updatedHotelRawData = {
      id: parseInt(hotelIdToUpdate),
      attributes: {
        ...hotelUpdateData,
        createdAt: "2023-01-03T00:00:00.000Z",
        updatedAt: "2023-01-04T00:00:00.000Z",
        publishedAt: "2023-01-03T00:00:00.000Z",
      },
    };
    const mappedUpdatedHotel: Hotel = {
      id: hotelIdToUpdate,
      ...hotelUpdateData,
      createdAt: "2023-01-03T00:00:00.000Z",
      updatedAt: "2023-01-04T00:00:00.000Z",
      publishedAt: "2023-01-03T00:00:00.000Z",
    };

    it("should update a hotel successfully", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: updatedHotelRawData }),
      });

      const result = await updateHotelApi(
        mockToken,
        hotelIdToUpdate,
        hotelUpdateData,
      );

      expect(fetch).toHaveBeenCalledTimes(1);
      expect(fetch).toHaveBeenCalledWith(
        `${strapiUrl}/hotels/${hotelIdToUpdate}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${mockToken}`,
          },
          body: JSON.stringify({ data: hotelUpdateData }),
        },
      );
      expect(result).toEqual(mappedUpdatedHotel);
    });

    it("should throw error if updating hotel fails", async () => {
      const errorResponse = { error: { message: "Update failed" } };
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        json: async () => errorResponse,
        statusText: "Bad Request",
      });

      await expect(
        updateHotelApi(mockToken, hotelIdToUpdate, hotelUpdateData),
      ).rejects.toThrow("Failed to update hotel: Update failed");
    });
  });

  describe("deleteHotelApi", () => {
    const hotelIdToDelete = "3";

    it("should delete a hotel successfully", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: { id: parseInt(hotelIdToDelete) } }),
      });

      await deleteHotelApi(mockToken, hotelIdToDelete);

      expect(fetch).toHaveBeenCalledTimes(1);
      expect(fetch).toHaveBeenCalledWith(
        `${strapiUrl}/hotels/${hotelIdToDelete}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${mockToken}` },
        },
      );
    });

    it("should throw error if deleting hotel fails", async () => {
      const errorResponse = { error: { message: "Deletion failed" } };
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        json: async () => errorResponse,
        statusText: "Forbidden",
      });

      await expect(deleteHotelApi(mockToken, hotelIdToDelete)).rejects.toThrow(
        "Failed to delete hotel: Deletion failed",
      );
    });
  });
});
