// src/store/__tests__/mealStore.test.ts
import { useMealStore } from "../mealStore";
import * as strapiMeal from "@/services/strapi/meal";
import Cookies from "js-cookie";
import { Meal, MealFormData, MealQueryParams } from "@/types/models/meal";

// Mock console.error to clean up test output
const mockConsoleError = jest
  .spyOn(console, "error")
  .mockImplementation(() => {});

// Mock Cookies
jest.mock("js-cookie", () => ({
  get: jest.fn(),
}));

// Mock strapiMeal services
jest.mock("@/services/strapi/meal", () => ({
  getMeal: jest.fn(),
  createMealApi: jest.fn(),
  updateMealApi: jest.fn(),
  deleteMealApi: jest.fn(),
}));

const mockApiGetMeal = strapiMeal.getMeal as jest.Mock;
const mockApiCreateMeal = strapiMeal.createMealApi as jest.Mock;
const mockApiUpdateMeal = strapiMeal.updateMealApi as jest.Mock;
const mockApiDeleteMeal = strapiMeal.deleteMealApi as jest.Mock;
const mockCookiesGet = Cookies.get as jest.Mock;

const mockMeal: Meal = {
  id: "1",
  documentId: "doc1",
  name: "Test Meal",
  cost: 500,
  description: "Delicious test meal",
  websiteUrl: "http://example.com/meal",
  regionCode: "JP-13",
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-01T00:00:00Z",
  publishedAt: "2024-01-01T00:00:00Z",
};

const mockMealFormData: MealFormData = {
  name: "Form Meal",
  cost: 1500,
  description: "Nutritious form meal",
  websiteUrl: "http://example.com/form-meal",
  regionCode: "JP-27",
};

describe("useMealStore", () => {
  beforeEach(() => {
    useMealStore.setState({
      selectedMeal: null,
      queryParams: {
        page: 1,
        limit: 10,
        sortBy: "name",
        sortOrder: "asc",
      },
    });
    jest.clearAllMocks();
    mockConsoleError.mockClear();
    mockCookiesGet.mockReturnValue("mock-auth-token");
  });

  afterAll(() => {
    mockConsoleError.mockRestore();
  });

  it("should have correct initial state", () => {
    const { selectedMeal, queryParams } = useMealStore.getState();
    expect(selectedMeal).toBeNull();
    expect(queryParams).toEqual({
      page: 1,
      limit: 10,
      sortBy: "name",
      sortOrder: "asc",
    });
  });

  describe("setQueryParams action", () => {
    it("should update queryParams", () => {
      const newParams: MealQueryParams = {
        page: 2,
        limit: 20,
        search: "tasty",
        sortBy: "name",
        sortOrder: "asc",
      };
      useMealStore.getState().setQueryParams(newParams);
      expect(useMealStore.getState().queryParams).toEqual(newParams);
    });

    it("should merge with existing queryParams", () => {
      useMealStore.getState().setQueryParams({ regionCode: "US-CA", page: 2 });
      const { queryParams } = useMealStore.getState();
      expect(queryParams.regionCode).toBe("US-CA");
      expect(queryParams.page).toBe(2);
      expect(queryParams.limit).toBe(10); // Should remain from initial
      expect(queryParams.sortBy).toBe("name"); // Should remain from initial
    });
  });

  describe("getMeal action", () => {
    it("should fetch meal and update selectedMeal on success", async () => {
      mockApiGetMeal.mockResolvedValueOnce(mockMeal);
      const result = await useMealStore.getState().getMeal("1");
      expect(useMealStore.getState().selectedMeal).toEqual(mockMeal);
      expect(result).toEqual(mockMeal);
      expect(mockApiGetMeal).toHaveBeenCalledWith("mock-auth-token", "1");
    });

    it("should return null and not change selectedMeal on API failure", async () => {
      mockApiGetMeal.mockRejectedValueOnce(new Error("Fetch failed"));
      const result = await useMealStore.getState().getMeal("1");
      expect(useMealStore.getState().selectedMeal).toBeNull(); // Should remain null
      expect(result).toBeNull();
    });
  });

  describe("createMeal action", () => {
    it("should call apiCreateMeal with correct parameters", async () => {
      mockApiCreateMeal.mockResolvedValueOnce(undefined);
      await useMealStore.getState().createMeal(mockMealFormData);
      expect(mockApiCreateMeal).toHaveBeenCalledWith(
        "mock-auth-token",
        mockMealFormData,
      );
    });

    it("should throw error if apiCreateMeal fails", async () => {
      mockApiCreateMeal.mockRejectedValueOnce(new Error("Create failed"));
      await expect(
        useMealStore.getState().createMeal(mockMealFormData),
      ).rejects.toThrow("Create failed");
    });
  });

  describe("updateMeal action", () => {
    it("should call apiUpdateMeal and refetch/update selectedMeal if it matches documentId", async () => {
      useMealStore.setState({
        selectedMeal: { ...mockMeal, documentId: "doc1" },
      });
      const updatedMealData = { ...mockMeal, name: "Updated Test Meal" };
      mockApiUpdateMeal.mockResolvedValueOnce(undefined);
      mockApiGetMeal.mockResolvedValueOnce(updatedMealData); // For refetch

      await useMealStore.getState().updateMeal("doc1", mockMealFormData);

      expect(mockApiUpdateMeal).toHaveBeenCalledWith(
        "mock-auth-token",
        "doc1",
        mockMealFormData,
      );
      expect(mockApiGetMeal).toHaveBeenCalledWith("mock-auth-token", "doc1");
      expect(useMealStore.getState().selectedMeal).toEqual(updatedMealData);
    });

    it("should call apiUpdateMeal and not refetch selectedMeal if documentId does not match", async () => {
      useMealStore.setState({
        selectedMeal: { ...mockMeal, documentId: "doc2" },
      }); // selected is different
      mockApiUpdateMeal.mockResolvedValueOnce(undefined);

      await useMealStore.getState().updateMeal("doc1", mockMealFormData);

      expect(mockApiUpdateMeal).toHaveBeenCalledWith(
        "mock-auth-token",
        "doc1",
        mockMealFormData,
      );
      expect(mockApiGetMeal).not.toHaveBeenCalled();
      expect(useMealStore.getState().selectedMeal?.documentId).toBe("doc2"); // Should not change
    });

    it("should throw error if apiUpdateMeal fails", async () => {
      mockApiUpdateMeal.mockRejectedValueOnce(new Error("Update failed"));
      await expect(
        useMealStore.getState().updateMeal("doc1", mockMealFormData),
      ).rejects.toThrow("Update failed");
      expect(mockApiGetMeal).not.toHaveBeenCalled();
    });
  });

  describe("deleteMeal action", () => {
    it("should call apiDeleteMeal and clear selectedMeal if it matches documentId", async () => {
      useMealStore.setState({
        selectedMeal: { ...mockMeal, documentId: "doc1" },
      });
      mockApiDeleteMeal.mockResolvedValueOnce(undefined);

      await useMealStore.getState().deleteMeal("doc1");

      expect(mockApiDeleteMeal).toHaveBeenCalledWith("mock-auth-token", "doc1");
      expect(useMealStore.getState().selectedMeal).toBeNull();
    });

    it("should call apiDeleteMeal and not clear selectedMeal if documentId does not match", async () => {
      useMealStore.setState({
        selectedMeal: { ...mockMeal, documentId: "doc2" },
      });
      mockApiDeleteMeal.mockResolvedValueOnce(undefined);

      await useMealStore.getState().deleteMeal("doc1");

      expect(mockApiDeleteMeal).toHaveBeenCalledWith("mock-auth-token", "doc1");
      expect(useMealStore.getState().selectedMeal?.documentId).toBe("doc2"); // Should not change
    });

    it("should throw error if apiDeleteMeal fails", async () => {
      mockApiDeleteMeal.mockRejectedValueOnce(new Error("Delete failed"));
      await expect(useMealStore.getState().deleteMeal("doc1")).rejects.toThrow(
        "Delete failed",
      );
    });
  });
});
