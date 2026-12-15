// src/store/__tests__/attractionStore.test.ts
import { useAttractionStore } from "../attractionStore";
import * as strapiAttraction from "@/services/strapi/attraction";
import Cookies from "js-cookie";
import {
  Attraction,
  AttractionFormData,
  AttractionQueryParams,
} from "@/types/models/attraction";

// Mock Cookies
jest.mock("js-cookie", () => ({
  get: jest.fn(),
}));

// Mock strapiAttraction services
jest.mock("@/services/strapi/attraction", () => ({
  fetchAttractions: jest.fn(), // Though not used directly in store, good to have if store expands
  getAttraction: jest.fn(),
  createAttraction: jest.fn(),
  updateAttraction: jest.fn(),
  deleteAttraction: jest.fn(),
}));

const mockApiGetAttraction = strapiAttraction.getAttraction as jest.Mock;
const mockApiCreateAttraction = strapiAttraction.createAttraction as jest.Mock;
const mockApiUpdateAttraction = strapiAttraction.updateAttraction as jest.Mock;
const mockApiDeleteAttraction = strapiAttraction.deleteAttraction as jest.Mock;
const mockCookiesGet = Cookies.get as jest.Mock;

const mockAttraction: Attraction = {
  id: "1",
  documentId: "doc1",
  name: "Test Attraction",
  cost: 100,
  websiteUrl: "http://example.com",
  description: "Test Description",
  regionCode: "JP-13",
  images: [], // 新增缺少的 images 屬性
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-01T00:00:00Z",
  publishedAt: "2024-01-01T00:00:00Z",
};

const mockAttractionFormData: AttractionFormData = {
  documentId: "doc-form-1",
  name: "Form Attraction",
  cost: 200,
  websiteUrl: "http://form.example.com",
  description: "Form Description",
  regionCode: "JP-27",
  images: [], // 新增缺少的 images 屬性
};

describe("useAttractionStore", () => {
  beforeEach(() => {
    // Reset store state before each test
    useAttractionStore.setState({
      selectedAttraction: null,
      queryParams: {
        page: 1,
        limit: 10,
        sortBy: "name",
        sortOrder: "asc",
      },
    });
    jest.clearAllMocks();
    mockCookiesGet.mockReturnValue("mock-auth-token");
  });

  it("should have correct initial state", () => {
    const { selectedAttraction, queryParams } = useAttractionStore.getState();
    expect(selectedAttraction).toBeNull();
    expect(queryParams).toEqual({
      page: 1,
      limit: 10,
      sortBy: "name",
      sortOrder: "asc",
    });
  });

  describe("setQueryParams action", () => {
    it("should update queryParams", () => {
      const newParams: AttractionQueryParams = {
        page: 2,
        limit: 20,
        search: "test",
      };
      useAttractionStore.getState().setQueryParams(newParams);
      expect(useAttractionStore.getState().queryParams).toEqual({
        ...newParams,
        sortBy: "name",
        sortOrder: "asc",
      });
    });

    it("should merge with existing queryParams", () => {
      useAttractionStore.getState().setQueryParams({ page: 3 });
      expect(useAttractionStore.getState().queryParams.page).toBe(3);
      expect(useAttractionStore.getState().queryParams.limit).toBe(10); // Should remain from initial
    });
  });

  describe("getAttraction action", () => {
    it("should fetch attraction and update selectedAttraction on success", async () => {
      mockApiGetAttraction.mockResolvedValueOnce(mockAttraction);
      const result = await useAttractionStore.getState().getAttraction("1");
      const { selectedAttraction } = useAttractionStore.getState();
      expect(selectedAttraction).toEqual(mockAttraction);
      expect(result).toEqual(mockAttraction);
      expect(mockApiGetAttraction).toHaveBeenCalledWith("mock-auth-token", "1");
    });

    it("should return null and not update selectedAttraction on failure", async () => {
      mockApiGetAttraction.mockRejectedValueOnce(new Error("Fetch failed"));
      const result = await useAttractionStore.getState().getAttraction("1");
      const { selectedAttraction } = useAttractionStore.getState();
      expect(selectedAttraction).toBeNull(); // Should remain null
      expect(result).toBeNull();
    });
  });

  describe("createAttraction action", () => {
    it("should call apiCreateAttraction with correct parameters", async () => {
      mockApiCreateAttraction.mockResolvedValueOnce(undefined); // Assuming it returns void on success
      await useAttractionStore
        .getState()
        .createAttraction(mockAttractionFormData);
      expect(mockApiCreateAttraction).toHaveBeenCalledWith(
        "mock-auth-token",
        mockAttractionFormData,
      );
    });

    it("should throw error if apiCreateAttraction fails", async () => {
      mockApiCreateAttraction.mockRejectedValueOnce(new Error("Create failed"));
      await expect(
        useAttractionStore.getState().createAttraction(mockAttractionFormData),
      ).rejects.toThrow("Create failed");
    });
  });

  describe("updateAttraction action", () => {
    it("should call apiUpdateAttraction with correct parameters", async () => {
      mockApiUpdateAttraction.mockResolvedValueOnce(undefined);
      await useAttractionStore
        .getState()
        .updateAttraction("1", mockAttractionFormData);
      expect(mockApiUpdateAttraction).toHaveBeenCalledWith(
        "mock-auth-token",
        "1",
        mockAttractionFormData,
      );
    });

    it("should throw error if apiUpdateAttraction fails", async () => {
      mockApiUpdateAttraction.mockRejectedValueOnce(new Error("Update failed"));
      await expect(
        useAttractionStore
          .getState()
          .updateAttraction("1", mockAttractionFormData),
      ).rejects.toThrow("Update failed");
    });
  });

  describe("deleteAttraction action", () => {
    it("should call apiDeleteAttraction with correct parameters", async () => {
      mockApiDeleteAttraction.mockResolvedValueOnce(undefined);
      await useAttractionStore.getState().deleteAttraction("1");
      expect(mockApiDeleteAttraction).toHaveBeenCalledWith(
        "mock-auth-token",
        "1",
      );
    });

    it("should throw error if apiDeleteAttraction fails", async () => {
      mockApiDeleteAttraction.mockRejectedValueOnce(new Error("Delete failed"));
      await expect(
        useAttractionStore.getState().deleteAttraction("1"),
      ).rejects.toThrow("Delete failed");
    });
  });
});
