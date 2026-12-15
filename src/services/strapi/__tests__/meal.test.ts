process.env.NEXT_PUBLIC_STRAPI_API_URL = "http://localhost:1337/api";

import {
  fetchMeals,
  getMeal,
  createMealApi,
  updateMealApi,
  deleteMealApi,
} from "../meal";
import { Meal, MealFormData, MealQueryParams } from "@/types/models/meal";
import qs from "qs";

// Mock 全域 fetch
global.fetch = jest.fn();

const mockToken = "test-token";
const strapiUrl =
  process.env.NEXT_PUBLIC_STRAPI_API_URL || "http://localhost:1337/api";

// Helper to create a basic mock Meal for tests
// Based on mapMeal, fields are expected directly on the data object
const createMockMealData = (
  id: number | string,
  overrides: Partial<Omit<Meal, "id">> = {},
): any => ({
  id: Number(id), // Strapi often returns numeric IDs
  documentId: `doc-${id}`,
  name: `Meal ${id}`,
  cost: 50 + Number(id),
  websiteUrl: `http://meal${id}.com`,
  description: `Description for Meal ${id}`,
  regionCode: "TPE",
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  publishedAt: new Date().toISOString(),
  ...overrides,
});

const mapMockToMealType = (mockData: any): Meal => ({
  ...mockData,
  id: String(mockData.id), // Ensure id is string as per Meal type
});

describe("Strapi Meal Service", () => {
  beforeEach(() => {
    process.env.NEXT_PUBLIC_STRAPI_API_URL = "http://localhost:1337/api";
    (fetch as jest.Mock).mockClear();
  });

  describe("fetchMeals", () => {
    const rawMealData1 = createMockMealData(1);
    const rawMealData2 = createMockMealData(2, {
      name: "Meal Beta",
      regionCode: "KHH",
    });
    const mappedMeals: Meal[] = [
      mapMockToMealType(rawMealData1),
      mapMockToMealType(rawMealData2),
    ];
    const mockMeta = {
      pagination: { page: 1, pageSize: 2, pageCount: 1, total: 2 },
    };

    it("should fetch meals successfully with default sort", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: [rawMealData1, rawMealData2],
          meta: mockMeta,
        }),
      });

      const params: MealQueryParams = { page: 1, limit: 2 };
      const result = await fetchMeals(mockToken, params);

      expect(fetch).toHaveBeenCalledTimes(1);
      const expectedQuery = qs.stringify(
        {
          pagination: { page: 1, pageSize: 2 },
          sort: ["name:asc"], // Default sort from buildQuery
        },
        { encodeValuesOnly: true },
      );

      expect(fetch).toHaveBeenCalledWith(
        `${strapiUrl}/meals?populate=*&${expectedQuery}`,
        { headers: { Authorization: `Bearer ${mockToken}` } },
      );
      expect(result.data).toEqual(mappedMeals);
      expect(result.meta).toEqual(mockMeta);
    });

    it("should build query correctly for search, region, and sort", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: [], meta: {} }),
      });
      const params: MealQueryParams = {
        search: "Alpha",
        regionCode: "TPE",
        sortBy: "cost",
        sortOrder: "desc",
      };
      await fetchMeals(mockToken, params);

      const expectedQueryObject = {
        filters: {
          $or: [
            { name: { $contains: "Alpha" } },
            { description: { $contains: "Alpha" } },
            { regionCode: { $contains: "Alpha" } },
          ],
          regionCode: { $eq: "TPE" },
        },
        sort: ["cost:desc"],
      };
      const expectedQueryString = qs.stringify(expectedQueryObject, {
        encodeValuesOnly: true,
      });
      expect(fetch).toHaveBeenCalledWith(
        `${strapiUrl}/meals?populate=*&${expectedQueryString}`,
        { headers: { Authorization: `Bearer ${mockToken}` } },
      );
    });

    it("should handle fetch meals failure", async () => {
      const errorResponse = { error: { message: "Server error" } };
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        json: async () => errorResponse,
        statusText: "Internal Server Error",
      });
      await expect(fetchMeals(mockToken, {})).rejects.toThrow(
        "無法載入餐食列表: Server error",
      );
    });
  });

  describe("getMeal", () => {
    const mealId = "1";
    const rawMealData = createMockMealData(mealId);
    const mappedMeal = mapMockToMealType(rawMealData);

    it("should fetch a single meal successfully", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: rawMealData }),
      });
      const result = await getMeal(mockToken, mealId);
      expect(fetch).toHaveBeenCalledTimes(1);
      expect(fetch).toHaveBeenCalledWith(
        `${strapiUrl}/meals/${mealId}?populate=*`,
        { headers: { Authorization: `Bearer ${mockToken}` } },
      );
      expect(result).toEqual(mappedMeal);
    });

    it("should return null if meal not found", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({ ok: false });
      const result = await getMeal(mockToken, "non-existent-id");
      expect(result).toBeNull();
    });

    it("should throw error if mapMeal fails (e.g. data is null)", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: null }),
      });
      await expect(getMeal(mockToken, mealId)).rejects.toThrow(
        "Data is empty, cannot map to Meal type",
      );
    });
  });

  describe("createMealApi", () => {
    const newMealFormData: MealFormData = {
      name: "Meal Gamma",
      cost: 75,
      websiteUrl: "http://gamma.com",
      description: "Gamma desc",
      regionCode: "TXG",
    };
    // Strapi returns the full object including id, documentId, and timestamps
    const createdRawData = createMockMealData(3, {
      ...newMealFormData, // documentId is part of createMockMealData by default
      // documentId: 'doc-gamma-created' // Explicitly set if needed for test clarity, but createMockMealData handles it
    });
    const mappedCreatedMeal = mapMockToMealType(createdRawData);

    it("should create a meal successfully", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: createdRawData }),
      });
      const result = await createMealApi(mockToken, newMealFormData);
      expect(fetch).toHaveBeenCalledTimes(1);
      expect(fetch).toHaveBeenCalledWith(`${strapiUrl}/meals`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${mockToken}`,
        },
        body: JSON.stringify({ data: newMealFormData }),
      });
      expect(result).toEqual(mappedCreatedMeal);
    });

    it("should throw error if creating meal fails", async () => {
      const errorResponse = { error: { message: "Creation failed" } };
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        json: async () => errorResponse,
        statusText: "Bad Request",
      });
      await expect(createMealApi(mockToken, newMealFormData)).rejects.toThrow(
        "無法建立餐食: Creation failed",
      );
    });
  });

  describe("updateMealApi", () => {
    const mealIdToUpdate = "3";
    const mealUpdateData: MealFormData = {
      // MealFormData does not include documentId
      name: "Meal Gamma Updated",
      cost: 80,
      websiteUrl: "http://gamma-updated.com",
      description: "Gamma updated desc",
      regionCode: "TNN",
    };
    const updatedRawData = createMockMealData(mealIdToUpdate, {
      ...mealUpdateData, // documentId will be from createMockMealData default like 'doc-3'
      // documentId: 'doc-gamma-updated' // If Strapi returns a specific one, adjust mock
    });
    const mappedUpdatedMeal = mapMockToMealType(updatedRawData);

    it("should update a meal successfully", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: updatedRawData }),
      });
      const result = await updateMealApi(
        mockToken,
        mealIdToUpdate,
        mealUpdateData,
      );
      expect(fetch).toHaveBeenCalledTimes(1);
      expect(fetch).toHaveBeenCalledWith(
        `${strapiUrl}/meals/${mealIdToUpdate}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${mockToken}`,
          },
          body: JSON.stringify({ data: mealUpdateData }),
        },
      );
      expect(result).toEqual(mappedUpdatedMeal);
    });

    it("should throw error if updating meal fails", async () => {
      const errorResponse = { error: { message: "Update failed" } };
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        json: async () => errorResponse,
        statusText: "Bad Request",
      });
      await expect(
        updateMealApi(mockToken, mealIdToUpdate, mealUpdateData),
      ).rejects.toThrow("無法更新餐食: Update failed");
    });
  });

  describe("deleteMealApi", () => {
    const mealIdToDelete = "3";

    it("should delete a meal successfully", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: createMockMealData(mealIdToDelete) }),
      });
      await deleteMealApi(mockToken, mealIdToDelete);
      expect(fetch).toHaveBeenCalledTimes(1);
      expect(fetch).toHaveBeenCalledWith(
        `${strapiUrl}/meals/${mealIdToDelete}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${mockToken}` },
        },
      );
    });

    it("should throw error if deleting meal fails", async () => {
      const errorResponse = { error: { message: "Deletion failed" } };
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        json: async () => errorResponse,
        statusText: "Forbidden",
      });
      await expect(deleteMealApi(mockToken, mealIdToDelete)).rejects.toThrow(
        "無法刪除餐食: Deletion failed",
      );
    });
  });
});
