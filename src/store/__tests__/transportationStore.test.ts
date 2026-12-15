// src/store/__tests__/transportationStore.test.ts
import { useTransportationStore } from "../transportationStore";
import * as strapiTransportation from "@/services/strapi/transportation";
import Cookies from "js-cookie";
import {
  Transportation,
  TransportationFormData,
  TransportationQueryParams,
} from "@/types/models/transportation";

// Mock Cookies
jest.mock("js-cookie", () => ({
  get: jest.fn(),
}));

// Mock strapiTransportation services
jest.mock("@/services/strapi/transportation", () => ({
  getTransportation: jest.fn(),
  createTransportationApi: jest.fn(),
  updateTransportationApi: jest.fn(),
  deleteTransportationApi: jest.fn(),
}));

const mockApiGetTransportation =
  strapiTransportation.getTransportation as jest.Mock;
const mockApiCreateTransportation =
  strapiTransportation.createTransportationApi as jest.Mock;
const mockApiUpdateTransportation =
  strapiTransportation.updateTransportationApi as jest.Mock;
const mockApiDeleteTransportation =
  strapiTransportation.deleteTransportationApi as jest.Mock;
const mockCookiesGet = Cookies.get as jest.Mock;

const mockTransportation: Transportation = {
  id: "1",
  documentId: "doc1",
  name: "Test Bus",
  displayName: "Test Bus Display",
  dailyRate: 10000,
  overtimeFee: 2000,
  extraMileageFee: 100,
  driverLunchFee: 1500,
  driverDinnerFee: 1500,
  driverAccommodationFee: 5000,
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-01T00:00:00Z",
};

const mockTransportationFormData: TransportationFormData = {
  documentId: "doc-form-1",
  name: "Form Bus",
  displayName: "Form Bus Display",
  dailyRate: 12000,
  overtimeFee: 2200,
  extraMileageFee: 120,
  driverLunchFee: 1600,
  driverDinnerFee: 1600,
  driverAccommodationFee: 5500,
};

describe("useTransportationStore", () => {
  beforeEach(() => {
    useTransportationStore.setState({
      queryParams: { page: 1, limit: 10 },
    });
    jest.clearAllMocks();
    mockCookiesGet.mockReturnValue("mock-auth-token");
  });

  it("should have correct initial state for queryParams", () => {
    const { queryParams } = useTransportationStore.getState();
    expect(queryParams).toEqual({ page: 1, limit: 10 });
  });

  describe("setQueryParams action", () => {
    it("should update queryParams", () => {
      const newParams: TransportationQueryParams = {
        page: 2,
        limit: 20,
        search: "charter",
      };
      useTransportationStore.getState().setQueryParams(newParams);
      expect(useTransportationStore.getState().queryParams).toEqual(newParams);
    });

    it("should merge with existing queryParams", () => {
      useTransportationStore
        .getState()
        .setQueryParams({ regionCode: "JP", sortBy: "dailyRate" });
      const { queryParams } = useTransportationStore.getState();
      expect(queryParams.regionCode).toBe("JP");
      expect(queryParams.sortBy).toBe("dailyRate");
      expect(queryParams.page).toBe(1); // Should remain from initial
    });
  });

  describe("getTransportation action", () => {
    it("should return transportation on success", async () => {
      mockApiGetTransportation.mockResolvedValueOnce(mockTransportation);
      const result = await useTransportationStore
        .getState()
        .getTransportation("1");
      expect(result).toEqual(mockTransportation);
      expect(mockApiGetTransportation).toHaveBeenCalledWith(
        "mock-auth-token",
        "1",
      );
    });

    it("should throw error if token is not found", async () => {
      mockCookiesGet.mockReturnValueOnce("");
      await expect(
        useTransportationStore.getState().getTransportation("1"),
      ).rejects.toThrow("Authentication token not found.");
    });

    it("should throw error on API failure", async () => {
      mockApiGetTransportation.mockRejectedValueOnce(new Error("Fetch failed"));
      await expect(
        useTransportationStore.getState().getTransportation("1"),
      ).rejects.toThrow("Fetch failed");
    });
  });

  describe("createTransportation action", () => {
    it("should return new transportation on success", async () => {
      mockApiCreateTransportation.mockResolvedValueOnce(mockTransportation);
      const result = await useTransportationStore
        .getState()
        .createTransportation(mockTransportationFormData);
      expect(result).toEqual(mockTransportation);
      expect(mockApiCreateTransportation).toHaveBeenCalledWith(
        "mock-auth-token",
        mockTransportationFormData,
      );
    });

    it("should throw error if token is not found", async () => {
      mockCookiesGet.mockReturnValueOnce("");
      await expect(
        useTransportationStore
          .getState()
          .createTransportation(mockTransportationFormData),
      ).rejects.toThrow("Authentication token not found.");
    });

    it("should throw error on API failure", async () => {
      mockApiCreateTransportation.mockRejectedValueOnce(
        new Error("Create failed"),
      );
      await expect(
        useTransportationStore
          .getState()
          .createTransportation(mockTransportationFormData),
      ).rejects.toThrow("Create failed");
    });
  });

  describe("updateTransportation action", () => {
    it("should return updated transportation on success", async () => {
      mockApiUpdateTransportation.mockResolvedValueOnce(mockTransportation);
      const result = await useTransportationStore
        .getState()
        .updateTransportation("1", mockTransportationFormData);
      expect(result).toEqual(mockTransportation);
      expect(mockApiUpdateTransportation).toHaveBeenCalledWith(
        "mock-auth-token",
        "1",
        mockTransportationFormData,
      );
    });

    it("should throw error if token is not found", async () => {
      mockCookiesGet.mockReturnValueOnce("");
      await expect(
        useTransportationStore
          .getState()
          .updateTransportation("1", mockTransportationFormData),
      ).rejects.toThrow("Authentication token not found.");
    });

    it("should throw error on API failure", async () => {
      mockApiUpdateTransportation.mockRejectedValueOnce(
        new Error("Update failed"),
      );
      await expect(
        useTransportationStore
          .getState()
          .updateTransportation("1", mockTransportationFormData),
      ).rejects.toThrow("Update failed");
    });
  });

  describe("deleteTransportation action", () => {
    it("should call apiDeleteTransportation on success", async () => {
      mockApiDeleteTransportation.mockResolvedValueOnce(undefined);
      await useTransportationStore.getState().deleteTransportation("1");
      expect(mockApiDeleteTransportation).toHaveBeenCalledWith(
        "mock-auth-token",
        "1",
      );
    });

    it("should throw error if token is not found", async () => {
      mockCookiesGet.mockReturnValueOnce("");
      await expect(
        useTransportationStore.getState().deleteTransportation("1"),
      ).rejects.toThrow("Authentication token not found.");
    });

    it("should throw error on API failure", async () => {
      mockApiDeleteTransportation.mockRejectedValueOnce(
        new Error("Delete failed"),
      );
      await expect(
        useTransportationStore.getState().deleteTransportation("1"),
      ).rejects.toThrow("Delete failed");
    });
  });
});
