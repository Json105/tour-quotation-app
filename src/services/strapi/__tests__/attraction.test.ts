/**
 * 測試 Attraction Service
 * 精簡聚焦、涵蓋所有功能與錯誤情境
 */
process.env.NEXT_PUBLIC_STRAPI_API_URL = "http://localhost:1337/api";
import {
  fetchAttractions,
  getAttraction,
  createAttraction,
  updateAttraction,
  deleteAttraction,
} from "../attraction";
import type {
  Attraction,
  AttractionQueryParams,
  AttractionFormData,
} from "@/types/models/attraction";

global.fetch = jest.fn();
const mockToken = "test-token";
const strapiUrl = process.env.NEXT_PUBLIC_STRAPI_API_URL!;

describe("Attraction Service", () => {
  beforeEach(() => {
    (fetch as jest.Mock).mockClear();
    process.env.NEXT_PUBLIC_STRAPI_API_URL = "http://localhost:1337/api";
  });

  describe("fetchAttractions", () => {
    it("成功取得景點列表", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: [
            {
              id: 1,
              attributes: {
                name: "A",
                documentId: "d1",
                cost: 1,
                websiteUrl: "",
                description: "",
                regionCode: "TPE",
                createdAt: "",
                updatedAt: "",
                publishedAt: "",
                images: [],
              },
            },
            {
              id: 2,
              attributes: {
                name: "B",
                documentId: "d2",
                cost: 2,
                websiteUrl: "",

                description: "",
                regionCode: "KHH",
                createdAt: "",
                updatedAt: "",
                publishedAt: "",
                images: [],
              },
            },
          ],
          meta: {
            pagination: { page: 1, pageSize: 2, pageCount: 1, total: 2 },
          },
        }),
      });
      const params: AttractionQueryParams = { page: 1, limit: 2 };
      const result = await fetchAttractions(mockToken, params);
      expect(fetch).toHaveBeenCalledWith(
        `${strapiUrl}/attractions?pagination[page]=1&pagination[pageSize]=2&populate[images][fields][0]=url&populate[images][fields][1]=name`,
        { headers: { Authorization: `Bearer ${mockToken}` } },
      );
      expect(result.data.length).toBe(2);
      expect(result.meta.pagination.total).toBe(2);
    });

    it("API 回傳空資料", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: [],
          meta: {
            pagination: { page: 1, pageSize: 10, pageCount: 1, total: 0 },
          },
        }),
      });
      const result = await fetchAttractions(mockToken, { page: 1, limit: 10 });
      expect(result.data).toEqual([]);
      expect(result.meta.pagination.total).toBe(0);
    });

    it("API 回傳 500 應丟出錯誤", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({ ok: false, status: 500 });
      await expect(fetchAttractions(mockToken, {})).rejects.toThrow(
        "取得景點列表失敗",
      );
    });

    it("傳遞 search/regionCode 參數時查詢字串正確", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: [],
          meta: {
            pagination: { page: 1, pageSize: 10, pageCount: 1, total: 0 },
          },
        }),
      });
      await fetchAttractions(mockToken, {
        search: "foo",
        regionCode: "TPE",
        page: 2,
        limit: 5,
      });
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining("filters[$or][0][name][$contains]=foo"),
        expect.any(Object),
      );
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining("filters[regionCode][$eq]=TPE"),
        expect.any(Object),
      );
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining("pagination[page]=2"),
        expect.any(Object),
      );
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining("pagination[pageSize]=5"),
        expect.any(Object),
      );
    });

    it("失敗時丟出錯誤", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({ ok: false, status: 500 });
      await expect(fetchAttractions(mockToken, {})).rejects.toThrow(
        "取得景點列表失敗",
      );
    });

    it("查詢參數組合正確", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: [], meta: {} }),
      });
      await fetchAttractions(mockToken, {
        search: "x",
        sortBy: "name",
        sortOrder: "asc",
        regionCode: "TPE",
      });
      const url = (fetch as jest.Mock).mock.calls[0][0];
      expect(url).toContain("filters[$or][0][name][$contains]=x");
      expect(url).toContain("filters[regionCode][$eq]=TPE");
      expect(url).toContain("sort[0]=name%3Aasc");
    });

    it("無參數時正確呼叫", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: [], meta: {} }),
      });
      await fetchAttractions(mockToken);
      expect(fetch).toHaveBeenCalledWith(
        `${strapiUrl}/attractions?populate[images][fields][0]=url&populate[images][fields][1]=name`,
        {
          headers: { Authorization: `Bearer ${mockToken}` },
        },
      );
    });
  });

  describe("getAttraction", () => {
    it("成功取得單一景點", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: {
            id: 1,
            name: "A",
            documentId: "d1",
            cost: 1,
            websiteUrl: "",
            description: "",
            regionCode: "TPE",
            createdAt: "",
            updatedAt: "",
            publishedAt: "",
          },
        }),
      });
      const result = await getAttraction(mockToken, "1");
      expect(result).toMatchObject({ id: "1", name: "A", documentId: "d1" });
    });

    it("找不到景點時回傳 null", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({ ok: false });
      const result = await getAttraction(mockToken, "none");
      expect(result).toBeNull();
    });
  });

  describe("createAttraction", () => {
    it("成功新增景點", async () => {
      const form: AttractionFormData = {
        name: "C",
        cost: 3,
        websiteUrl: "",
        description: "",
        regionCode: "TPE",
        documentId: "d3",
        images: [],
      };
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: {
            id: 3,
            ...form,
            createdAt: "",
            updatedAt: "",
            publishedAt: "",
          },
        }),
      });
      const result = await createAttraction(mockToken, form);
      expect(result).toMatchObject({ id: "3", name: "C", regionCode: "TPE" });
      expect(fetch).toHaveBeenCalledWith(
        `${strapiUrl}/attractions`,
        expect.objectContaining({ method: "POST" }),
      );
    });

    it("失敗時丟出錯誤", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({ ok: false, status: 400 });
      await expect(
        createAttraction(mockToken, {
          name: "fail",
          cost: 0,
          websiteUrl: "",
          description: "",
          regionCode: "FAIL",
          documentId: "fail",
          images: [],
        }),
      ).rejects.toThrow("新增景點失敗");
    });
  });

  describe("updateAttraction", () => {
    it("成功更新景點", async () => {
      const form: AttractionFormData = {
        name: "U",
        cost: 9,
        websiteUrl: "",
        description: "",
        regionCode: "KHH",
        documentId: "d9",
        images: [],
      };
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: {
            id: 9,
            ...form,
            createdAt: "",
            updatedAt: "",
            publishedAt: "",
          },
        }),
      });
      const result = await updateAttraction(mockToken, "9", form);
      expect(result).toMatchObject({ id: "9", name: "U" });
      expect(fetch).toHaveBeenCalledWith(
        `${strapiUrl}/attractions/9`,
        expect.objectContaining({ method: "PUT" }),
      );
    });

    it("失敗時丟出錯誤", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({ ok: false, status: 400 });
      await expect(
        updateAttraction(mockToken, "9", {
          name: "fail",
          cost: 0,
          websiteUrl: "",
          description: "",
          regionCode: "FAIL",
          documentId: "fail",
          images: [],
        }),
      ).rejects.toThrow("更新景點失敗");
    });
  });

  describe("deleteAttraction", () => {
    it("成功刪除景點", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: { id: 5, name: "del" } }),
      });
      await deleteAttraction(mockToken, "5");
      expect(fetch).toHaveBeenCalledWith(
        `${strapiUrl}/attractions/5`,
        expect.objectContaining({ method: "DELETE" }),
      );
    });

    it("失敗時丟出錯誤", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({ ok: false, status: 400 });
      await expect(deleteAttraction(mockToken, "5")).rejects.toThrow(
        "刪除景點失敗",
      );
    });
  });
});
