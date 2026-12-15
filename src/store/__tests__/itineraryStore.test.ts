// src/store/__tests__/itineraryStore.test.ts
import { useItineraryStore } from "../itineraryStore";
import * as strapiItinerary from "@/services/strapi/itinerary";
import Cookies from "js-cookie";
import { Itinerary, ItineraryFormData } from "@/types/models/itinerary";

// Mock Cookies
jest.mock("js-cookie", () => ({
  get: jest.fn(),
  set: jest.fn(), // Though not directly used by itineraryStore, good to have if other stores use it
  remove: jest.fn(),
}));

// Mock strapiItinerary services
jest.mock("@/services/strapi/itinerary", () => ({
  fetchItineraries: jest.fn(),
  getItinerary: jest.fn(),
  createItinerary: jest.fn(),
  updateItinerary: jest.fn(),
  deleteItinerary: jest.fn(),
}));

const mockApiFetchItineraries = strapiItinerary.fetchItineraries as jest.Mock;
const mockApiGetItinerary = strapiItinerary.getItinerary as jest.Mock;
const mockApiCreateItinerary = strapiItinerary.createItinerary as jest.Mock;
const mockApiUpdateItinerary = strapiItinerary.updateItinerary as jest.Mock;
const mockApiDeleteItinerary = strapiItinerary.deleteItinerary as jest.Mock;
const mockCookiesGet = Cookies.get as jest.Mock;

const mockItinerary: Itinerary = {
  id: "1",
  documentId: "doc1",
  name: "Test Itinerary",
  subtitle: "Test Subtitle",
  contactName: "Test Contact",
  departureDate: "2024-01-01",
  duration: 5,
  numberOfTravelers: 2,
  quotationType: "direct",
  orderStatus: "draft",
  sellingPrice: 1000,
  createdAt: "2024-01-01T00:00:00.000Z",
  updatedAt: "2024-01-01T00:00:00.000Z",
  dailyItineraries: [],
  flights: [],
  costItem: { otherFees: 0, insuranceFee: 0 },
  exchangeRate: 1,
  transportationDetails: [],
  destinationCurrency: "JPY",
};

const mockItineraryFormData: ItineraryFormData = {
  name: "New Itinerary",
  subtitle: "New Subtitle",
  contactName: "New Contact",
  departureDate: "2024-02-01",
  duration: 3,
  numberOfTravelers: 4,
  quotationType: "wholesale",
  dailyItineraries: [],
  flights: [],
  costItem: { otherFees: 10, insuranceFee: 5 },
  exchangeRate: 1.1,
  transportationDetails: [],
  sellingPrice: 1500,
  orderStatus: "draft",
  destinationCurrency: "USD",
};

describe("useItineraryStore", () => {
  beforeEach(() => {
    // Reset store state before each test
    useItineraryStore.setState({
      itineraries: [],
      selectedItinerary: null,
      meta: null,
      isLoading: false,
      error: null,
      queryParams: {
        page: 1,
        limit: 10,
        sortBy: "createdAt",
        sortOrder: "desc",
      },
    });
    // Clear mocks
    jest.clearAllMocks();
    mockCookiesGet.mockReturnValue("mock-auth-token"); // Default mock for auth token
  });

  it("should have correct initial state", () => {
    const {
      itineraries,
      selectedItinerary,
      meta,
      isLoading,
      error,
      queryParams,
    } = useItineraryStore.getState();
    expect(itineraries).toEqual([]);
    expect(selectedItinerary).toBeNull();
    expect(meta).toBeNull();
    expect(isLoading).toBe(false);
    expect(error).toBeNull();
    expect(queryParams).toEqual({
      page: 1,
      limit: 10,
      sortBy: "createdAt",
      sortOrder: "desc",
    });
  });

  describe("fetchItineraries action", () => {
    it("should fetch itineraries and update state on success", async () => {
      const mockResponse = {
        data: [mockItinerary],
        meta: { pagination: { pageCount: 1 } },
      };
      mockApiFetchItineraries.mockResolvedValueOnce(mockResponse);

      await useItineraryStore.getState().fetchItineraries();

      const { itineraries, meta, isLoading, error } =
        useItineraryStore.getState();
      expect(isLoading).toBe(false);
      expect(error).toBeNull();
      expect(itineraries).toEqual([mockItinerary]);
      expect(meta).toEqual(mockResponse.meta);
      expect(mockApiFetchItineraries).toHaveBeenCalledWith(
        "mock-auth-token",
        useItineraryStore.getState().queryParams,
      );
    });

    it("should set error state on fetch failure", async () => {
      mockApiFetchItineraries.mockRejectedValueOnce(new Error("Fetch failed"));

      await useItineraryStore.getState().fetchItineraries();

      const { isLoading, error, itineraries } = useItineraryStore.getState();
      expect(isLoading).toBe(false);
      expect(error).toBe("Fetch failed");
      expect(itineraries).toEqual([]);
    });
  });

  describe("getItinerary action", () => {
    it("should fetch a single itinerary and update selectedItinerary on success", async () => {
      mockApiGetItinerary.mockResolvedValueOnce(mockItinerary);

      await useItineraryStore.getState().getItinerary("1");

      const { selectedItinerary, isLoading, error } =
        useItineraryStore.getState();
      expect(isLoading).toBe(false);
      expect(error).toBeNull();
      expect(selectedItinerary).toEqual(mockItinerary);
      expect(mockApiGetItinerary).toHaveBeenCalledWith("mock-auth-token", "1");
    });

    it("should set error state on getItinerary failure", async () => {
      mockApiGetItinerary.mockRejectedValueOnce(new Error("Get failed"));

      await useItineraryStore.getState().getItinerary("1");

      const { isLoading, error, selectedItinerary } =
        useItineraryStore.getState();
      expect(isLoading).toBe(false);
      expect(error).toBe("Get failed");
      expect(selectedItinerary).toBeNull();
    });
  });

  describe("createItinerary action", () => {
    it("should create an itinerary and add it to the list on success", async () => {
      const newMockItinerary = {
        ...mockItinerary,
        id: "2",
        ...mockItineraryFormData,
      };
      mockApiCreateItinerary.mockResolvedValueOnce(newMockItinerary);

      const result = await useItineraryStore
        .getState()
        .createItinerary(mockItineraryFormData);

      const { itineraries, isLoading, error } = useItineraryStore.getState();
      expect(isLoading).toBe(false);
      expect(error).toBeNull();
      expect(itineraries).toContainEqual(newMockItinerary);
      expect(result).toEqual(newMockItinerary);
      expect(mockApiCreateItinerary).toHaveBeenCalledWith(
        "mock-auth-token",
        mockItineraryFormData,
      );
    });

    it("should set error state and throw on createItinerary failure", async () => {
      mockApiCreateItinerary.mockRejectedValueOnce(new Error("Create failed"));

      await expect(
        useItineraryStore.getState().createItinerary(mockItineraryFormData),
      ).rejects.toThrow("Create failed");

      const { isLoading, error, itineraries } = useItineraryStore.getState();
      expect(isLoading).toBe(false);
      expect(error).toBe("Create failed");
      expect(itineraries).toEqual([]);
    });
  });

  describe("updateItinerary action", () => {
    it("should update an itinerary in the list and selectedItinerary on success", async () => {
      useItineraryStore.setState({
        itineraries: [mockItinerary],
        selectedItinerary: mockItinerary,
      });
      const updatedData = { name: "Updated Itinerary Name" };
      const updatedMockItinerary = { ...mockItinerary, ...updatedData };
      mockApiUpdateItinerary.mockResolvedValueOnce(updatedMockItinerary);

      await useItineraryStore.getState().updateItinerary("1", updatedData);

      const { itineraries, selectedItinerary, isLoading, error } =
        useItineraryStore.getState();
      expect(isLoading).toBe(false);
      expect(error).toBeNull();
      expect(itineraries.find((it) => it.id === "1")).toEqual(
        updatedMockItinerary,
      );
      expect(selectedItinerary).toEqual(updatedMockItinerary);
      expect(mockApiUpdateItinerary).toHaveBeenCalledWith(
        "mock-auth-token",
        "1",
        updatedData,
      );
    });

    it("should set error state and throw on updateItinerary failure", async () => {
      useItineraryStore.setState({ itineraries: [mockItinerary] });
      mockApiUpdateItinerary.mockRejectedValueOnce(new Error("Update failed"));
      const updatedData = { name: "Updated Itinerary Name" };

      await expect(
        useItineraryStore.getState().updateItinerary("1", updatedData),
      ).rejects.toThrow("Update failed");

      const { isLoading, error, itineraries } = useItineraryStore.getState();
      expect(isLoading).toBe(false);
      expect(error).toBe("Update failed");
      expect(itineraries.find((it) => it.id === "1")?.name).toBe(
        mockItinerary.name,
      ); // Should not be updated
    });
  });

  describe("deleteItinerary action", () => {
    it("should delete an itinerary from the list on success", async () => {
      useItineraryStore.setState({
        itineraries: [mockItinerary, { ...mockItinerary, id: "2" }],
      });
      mockApiDeleteItinerary.mockResolvedValueOnce(undefined); // delete usually returns void or nothing significant

      await useItineraryStore.getState().deleteItinerary("1");

      const { itineraries, isLoading, error } = useItineraryStore.getState();
      expect(isLoading).toBe(false);
      expect(error).toBeNull();
      expect(itineraries.find((it) => it.id === "1")).toBeUndefined();
      expect(itineraries.length).toBe(1);
      expect(mockApiDeleteItinerary).toHaveBeenCalledWith(
        "mock-auth-token",
        "1",
      );
    });

    it("should set error state and throw on deleteItinerary failure", async () => {
      useItineraryStore.setState({ itineraries: [mockItinerary] });
      mockApiDeleteItinerary.mockRejectedValueOnce(new Error("Delete failed"));

      await expect(
        useItineraryStore.getState().deleteItinerary("1"),
      ).rejects.toThrow("Delete failed");

      const { isLoading, error, itineraries } = useItineraryStore.getState();
      expect(isLoading).toBe(false);
      expect(error).toBe("Delete failed");
      expect(itineraries.length).toBe(1); // Should not be deleted
    });
  });

  describe("setQueryParams action", () => {
    it("should update queryParams and re-fetch itineraries", () => {
      const newParams = { page: 2, limit: 20 };
      const fetchSpy = jest.spyOn(
        useItineraryStore.getState(),
        "fetchItineraries",
      );
      mockApiFetchItineraries.mockResolvedValueOnce({ data: [], meta: {} }); // Mock the fetch call

      useItineraryStore.getState().setQueryParams(newParams);

      const { queryParams } = useItineraryStore.getState();
      expect(queryParams).toMatchObject(newParams);
      expect(fetchSpy).toHaveBeenCalledTimes(1);
      fetchSpy.mockRestore();
    });
  });
});
