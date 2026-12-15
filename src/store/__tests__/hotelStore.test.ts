// src/store/__tests__/hotelStore.test.ts
import { useHotelStore } from "../hotelStore";
import * as strapiHotel from "@/services/strapi/hotel";
import Cookies from "js-cookie";
import { Hotel, HotelFormData, HotelQueryParams } from "@/types/models/hotel";

// Mock Cookies
jest.mock("js-cookie", () => ({
  get: jest.fn(),
}));

// Mock strapiHotel services
jest.mock("@/services/strapi/hotel", () => ({
  getHotel: jest.fn(),
  createHotelApi: jest.fn(),
  updateHotelApi: jest.fn(),
  deleteHotelApi: jest.fn(),
}));

const mockApiGetHotel = strapiHotel.getHotel as jest.Mock;
const mockApiCreateHotel = strapiHotel.createHotelApi as jest.Mock;
const mockApiUpdateHotel = strapiHotel.updateHotelApi as jest.Mock;
const mockApiDeleteHotel = strapiHotel.deleteHotelApi as jest.Mock;
const mockCookiesGet = Cookies.get as jest.Mock;

const mockHotel: Hotel = {
  id: "1",
  documentId: "doc1",
  name: "Test Hotel",
  websiteUrl: "http://testhotel.com",
  description: "A nice test hotel",
  regionCode: "JP-13",
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-01T00:00:00Z",
  publishedAt: "2024-01-01T00:00:00Z",
};

const mockHotelFormData: HotelFormData = {
  documentId: "doc-form-1",
  name: "Form Hotel",
  websiteUrl: "http://formhotel.com",
  description: "A new form hotel",
  regionCode: "JP-27",
};

describe("useHotelStore", () => {
  beforeEach(() => {
    useHotelStore.setState({
      queryParams: { page: 1, limit: 10 },
    });
    jest.clearAllMocks();
    mockCookiesGet.mockReturnValue("mock-auth-token");
  });

  it("should have correct initial state for queryParams", () => {
    const { queryParams } = useHotelStore.getState();
    expect(queryParams).toEqual({ page: 1, limit: 10 });
  });

  describe("setQueryParams action", () => {
    it("should update queryParams", () => {
      const newParams: HotelQueryParams = {
        page: 2,
        limit: 20,
        search: "luxury",
      };
      useHotelStore.getState().setQueryParams(newParams);
      expect(useHotelStore.getState().queryParams).toEqual(newParams);
    });

    it("should merge with existing queryParams", () => {
      useHotelStore.getState().setQueryParams({ page: 3, sortBy: "name" });
      const { queryParams } = useHotelStore.getState();
      expect(queryParams.page).toBe(3);
      expect(queryParams.limit).toBe(10); // Should remain from initial
      expect(queryParams.sortBy).toBe("name");
    });
  });

  describe("getHotel action", () => {
    let consoleErrorSpy: jest.SpyInstance;

    beforeEach(() => {
      consoleErrorSpy = jest
        .spyOn(console, "error")
        .mockImplementation(() => {});
    });

    afterEach(() => {
      consoleErrorSpy.mockRestore();
    });

    it("should return hotel on success", async () => {
      mockApiGetHotel.mockResolvedValueOnce(mockHotel);
      const result = await useHotelStore.getState().getHotel("1");
      expect(result).toEqual(mockHotel);
      expect(mockApiGetHotel).toHaveBeenCalledWith("mock-auth-token", "1");
    });

    it("should throw error if token is not found", async () => {
      mockCookiesGet.mockReturnValueOnce("");
      await expect(useHotelStore.getState().getHotel("1")).rejects.toThrow(
        "Authentication token not found.",
      );
    });

    it("should throw error and log to console on API failure", async () => {
      const errorMessage = "Fetch failed";
      mockApiGetHotel.mockRejectedValueOnce(new Error(errorMessage));
      await expect(useHotelStore.getState().getHotel("1")).rejects.toThrow(
        errorMessage,
      );
      expect(console.error).toHaveBeenCalledWith(
        "Error fetching hotel by ID:",
        expect.any(Error),
      );
    });
  });

  describe("createHotel action", () => {
    let consoleErrorSpy: jest.SpyInstance;

    beforeEach(() => {
      consoleErrorSpy = jest
        .spyOn(console, "error")
        .mockImplementation(() => {});
    });

    afterEach(() => {
      consoleErrorSpy.mockRestore();
    });

    it("should return new hotel on success", async () => {
      mockApiCreateHotel.mockResolvedValueOnce(mockHotel); // Assuming API returns the created hotel
      const result = await useHotelStore
        .getState()
        .createHotel(mockHotelFormData);
      expect(result).toEqual(mockHotel);
      expect(mockApiCreateHotel).toHaveBeenCalledWith(
        "mock-auth-token",
        mockHotelFormData,
      );
    });

    it("should throw error if token is not found", async () => {
      mockCookiesGet.mockReturnValueOnce("");
      await expect(
        useHotelStore.getState().createHotel(mockHotelFormData),
      ).rejects.toThrow("Authentication token not found.");
    });

    it("should throw error and log to console on API failure", async () => {
      const errorMessage = "Create failed";
      mockApiCreateHotel.mockRejectedValueOnce(new Error(errorMessage));
      await expect(
        useHotelStore.getState().createHotel(mockHotelFormData),
      ).rejects.toThrow(errorMessage);
      expect(console.error).toHaveBeenCalledWith(
        "Error creating hotel in store:",
        expect.any(Error),
      );
    });
  });

  describe("updateHotel action", () => {
    let consoleErrorSpy: jest.SpyInstance;

    beforeEach(() => {
      consoleErrorSpy = jest
        .spyOn(console, "error")
        .mockImplementation(() => {});
    });

    afterEach(() => {
      consoleErrorSpy.mockRestore();
    });

    it("should return updated hotel on success", async () => {
      mockApiUpdateHotel.mockResolvedValueOnce(mockHotel); // Assuming API returns the updated hotel
      const result = await useHotelStore
        .getState()
        .updateHotel("1", mockHotelFormData);
      expect(result).toEqual(mockHotel);
      expect(mockApiUpdateHotel).toHaveBeenCalledWith(
        "mock-auth-token",
        "1",
        mockHotelFormData,
      );
    });

    it("should throw error if token is not found", async () => {
      mockCookiesGet.mockReturnValueOnce("");
      await expect(
        useHotelStore.getState().updateHotel("1", mockHotelFormData),
      ).rejects.toThrow("Authentication token not found.");
    });

    it("should throw error and log to console on API failure", async () => {
      const errorMessage = "Update failed";
      mockApiUpdateHotel.mockRejectedValueOnce(new Error(errorMessage));
      await expect(
        useHotelStore.getState().updateHotel("1", mockHotelFormData),
      ).rejects.toThrow(errorMessage);
      expect(console.error).toHaveBeenCalledWith(
        "Error updating hotel in store:",
        expect.any(Error),
      );
    });
  });

  describe("deleteHotel action", () => {
    let consoleErrorSpy: jest.SpyInstance;

    beforeEach(() => {
      consoleErrorSpy = jest
        .spyOn(console, "error")
        .mockImplementation(() => {});
    });

    afterEach(() => {
      consoleErrorSpy.mockRestore();
    });

    it("should call apiDeleteHotel on success", async () => {
      mockApiDeleteHotel.mockResolvedValueOnce(undefined); // Assuming it returns void
      await useHotelStore.getState().deleteHotel("1");
      expect(mockApiDeleteHotel).toHaveBeenCalledWith("mock-auth-token", "1");
    });

    it("should throw error if token is not found", async () => {
      mockCookiesGet.mockReturnValueOnce("");
      await expect(useHotelStore.getState().deleteHotel("1")).rejects.toThrow(
        "Authentication token not found.",
      );
    });

    it("should throw error and log to console on API failure", async () => {
      const errorMessage = "Delete failed";
      mockApiDeleteHotel.mockRejectedValueOnce(new Error(errorMessage));
      await expect(useHotelStore.getState().deleteHotel("1")).rejects.toThrow(
        errorMessage,
      );
      expect(console.error).toHaveBeenCalledWith(
        "Error deleting hotel in store:",
        expect.any(Error),
      );
    });
  });
});
