import { create } from "zustand";
import {
  Itinerary,
  ConfirmationSheet,
  QuotationSheet,
  IMAGE_CATEGORIES,
} from "@/types/models/itinerary";
import { getItinerary } from "@/services/strapi/itinerary";
import Cookies from "js-cookie";
import { Flight } from "@/types/models/flight";
import {
  CostItem,
  TransportationDetail,
  DailyItinerary,
} from "@/types/models/itinerary";
import { useItineraryStore } from "@/store/itineraryStore";
import { AttractionImage } from "@/types/models/attraction";
import { getAttraction } from "@/services/strapi/attraction";
import { getHotel } from "@/services/strapi/hotel";
import { getMeal } from "@/services/strapi/meal";

// 編輯器模式型別
export type EditorMode = "edit" | "create";

// 圖片篩選條件型別
interface ImageFilterCriteria {
  category?: string;
  // 未來可擴充其他篩選條件
  // region?: string
  // style?: string
}

// 編輯器 Store 狀態
interface ItineraryEditorState {
  data: Itinerary | null;
  isLoading: boolean;
  error: string | null;
  isDirty: boolean;
  mode: EditorMode;
  reset: () => void;
  fetchById: (id: string) => Promise<void>;
  setData: (data: Partial<Itinerary>, mode?: EditorMode) => void;
  setMode: (mode: EditorMode) => void;
  setDirty: (isDirty: boolean) => void;
  setError: (error: string | null) => void;
  updateMainSettings: (data: Partial<Itinerary>) => void;
  updateFlights: (flights: Flight[]) => void;
  updateCost: (costItem: CostItem) => void;
  updateTransportationDetails: (details: TransportationDetail[]) => void;
  updateDailyItinerary: (day: number, data: Partial<DailyItinerary>) => void;
  updateConfirmationSheet: (confirmationSheet: ConfirmationSheet) => void;
  updateQuotationSheet: (quotationSheet: QuotationSheet) => void;
  saveToApi: () => Promise<string>;
  refreshItemsData: () => Promise<void>;
  refreshAttractionsData: () => Promise<void>;
}

// 建立預設 Itinerary
function getDefaultItinerary(): Itinerary {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, "0");
  const dd = String(today.getDate()).padStart(2, "0");
  const dateStr = `${yyyy}-${mm}-${dd}T00:00:00.000Z`;
  return {
    id: "",
    documentId: "",
    name: "",
    subtitle: "",
    contactName: "",
    departureDate: dateStr,
    duration: 1,
    numberOfTravelers: 1,
    quotationType: "direct",
    flights: [],
    dailyItineraries: [],
    costItem: { otherFees: 0, insuranceFee: 0 },
    exchangeRate: 0,
    orderStatus: "draft",
    createdAt: "",
    updatedAt: "",
    transportationDetails: [],
    sellingPrice: 0,
    destinationCurrency: "jpy",
    imageCategory: IMAGE_CATEGORIES[0].value, // 預設為第一個照片類別
  };
}

/**
 * 建立照片類別對應的標記對照表
 */
function getCategoryMarkers(): Record<string, string> {
  const markers: Record<string, string> = {};
  IMAGE_CATEGORIES.forEach((category) => {
    markers[category.value] = category.marker;
  });
  return markers;
}

/**
 * 根據篩選條件篩選圖片，只保留一張符合條件的圖片
 * @param images 圖片陣列（可能為 undefined, null 或空陣列）
 * @param criteria 篩選條件
 * @returns 篩選後的圖片陣列（最多一張）
 */
function filterImages(
  images: AttractionImage[] | undefined | null,
  criteria: ImageFilterCriteria,
): AttractionImage[] {
  // 如果沒有圖片陣列，回傳空陣列
  if (!images || !Array.isArray(images) || images.length === 0) {
    return [];
  }

  // 如果只有一張圖片，直接回傳
  if (images.length === 1) {
    return images;
  }

  // 類別篩選
  if (criteria.category) {
    const categoryMarkers = getCategoryMarkers();
    const categoryMarker = categoryMarkers[criteria.category];
    if (categoryMarker) {
      const categoryImages = images.filter(
        (image) => image && image.name && image.name.includes(categoryMarker),
      );

      // 如果找到符合類別的圖片，使用第一張
      if (categoryImages.length > 0) {
        return [categoryImages[0]];
      }
    }
  }

  // 未來可在此處加入其他篩選條件
  // if (criteria.region) { ... }
  // if (criteria.category) { ... }

  // 如果沒有符合條件的圖片，回傳第一張
  return [images[0]];
}

/**
 * 重新獲取每日行程中景點的圖片資料
 * 只更新 attraction.images，保留其他欄位
 * @param dailyItinerary 每日行程
 * @param token 認證 token
 * @returns 更新後的每日行程
 */
async function refreshAttractionsData(
  dailyItinerary: DailyItinerary,
  token: string,
): Promise<DailyItinerary> {
  const updatedDaily = { ...dailyItinerary };
  updatedDaily.items = { ...dailyItinerary.items };

  // 重新獲取景點圖片資料
  if (
    dailyItinerary.items.attractions &&
    dailyItinerary.items.attractions.length > 0
  ) {
    const updatedAttractions = [];
    for (const attraction of dailyItinerary.items.attractions) {
      if (attraction.documentId) {
        try {
          const freshAttraction = await getAttraction(
            token,
            attraction.documentId,
          );
          if (freshAttraction && freshAttraction.images) {
            // 只更新 images 欄位，保留其他原始資料
            updatedAttractions.push({
              ...attraction,
              images: freshAttraction.images,
            });
          } else {
            // 如果無法獲取圖片資料，保留原始資料
            updatedAttractions.push(attraction);
          }
        } catch (error) {
          console.warn(
            `無法更新景點圖片資料 (documentId: ${attraction.documentId}):`,
            error,
          );
          updatedAttractions.push(attraction);
        }
      } else {
        updatedAttractions.push(attraction);
      }
    }
    updatedDaily.items.attractions = updatedAttractions;
  }

  return updatedDaily;
}

/**
 * 清理行程中所有景點的圖片，先從 API 獲取最新資料再根據設定的照片類別進行篩選
 * @param itinerary 行程資料
 * @returns 清理後的行程資料
 */
async function cleanupItineraryImages(
  itinerary: Itinerary,
): Promise<Itinerary> {
  // 使用行程設定的照片類別，若無設定則使用預設值
  const imageCategory = itinerary.imageCategory || IMAGE_CATEGORIES[0].value;

  const token = Cookies.get("auth_token") || "";
  if (!token) {
    console.warn("未找到認證 token，使用現有圖片資料");
    // 如果沒有 token，直接使用現有資料進行篩選
    const cleanedItinerary = { ...itinerary };
    cleanedItinerary.dailyItineraries = itinerary.dailyItineraries.map(
      (daily) => ({
        ...daily,
        items: {
          ...daily.items,
          attractions: daily.items.attractions.map((attraction) => ({
            ...attraction,
            images: filterImages(attraction.images || [], {
              category: imageCategory,
            }),
          })),
        },
      }),
    );
    return cleanedItinerary;
  }

  // 深拷貝行程資料以避免修改原始資料
  const cleanedItinerary = { ...itinerary };
  cleanedItinerary.dailyItineraries = [];

  // 先重新獲取景點資料，再進行圖片篩選
  for (const daily of itinerary.dailyItineraries) {
    try {
      // 重新獲取景點資料
      const updatedDaily = await refreshAttractionsData(daily, token);

      // 篩選圖片
      const cleanedDaily = {
        ...updatedDaily,
        items: {
          ...updatedDaily.items,
          attractions: updatedDaily.items.attractions.map((attraction) => ({
            ...attraction,
            images: filterImages(attraction.images || [], {
              category: imageCategory,
            }),
          })),
        },
      };

      cleanedItinerary.dailyItineraries.push(cleanedDaily);
    } catch (error) {
      console.warn(`重新獲取第 ${daily.date} 景點資料失敗:`, error);
      // 發生錯誤時使用原始資料
      const cleanedDaily = {
        ...daily,
        items: {
          ...daily.items,
          attractions: daily.items.attractions.map((attraction) => ({
            ...attraction,
            images: filterImages(attraction.images || [], {
              category: imageCategory,
            }),
          })),
        },
      };
      cleanedItinerary.dailyItineraries.push(cleanedDaily);
    }
  }

  return cleanedItinerary;
}

export const useItineraryEditorStore = create<ItineraryEditorState>(
  (set, get) => ({
    data: null,
    isLoading: false,
    error: null,
    isDirty: false,
    mode: "create",
    reset: () =>
      set({
        data: null,
        isLoading: false,
        error: null,
        isDirty: false,
        mode: "create",
      }),
    fetchById: async (id) => {
      set({ isLoading: true, error: null });
      try {
        const token = Cookies.get("auth_token") || "";
        const itinerary = await getItinerary(token, id);
        if (!itinerary) throw new Error("找不到行程");
        set({
          data: itinerary,
          isLoading: false,
          error: null,
          mode: "edit",
          isDirty: false,
        });
      } catch (e: any) {
        set({ error: e.message || "取得行程失敗", isLoading: false });
      }
    },
    setData: (data, mode) => {
      set((state) => ({
        data: state.data
          ? { ...state.data, ...data }
          : { ...getDefaultItinerary(), ...data },
        isDirty: false,
        ...(mode ? { mode } : {}),
      }));
    },
    setMode: (mode) => set({ mode }),
    setDirty: (isDirty) => set({ isDirty }),
    setError: (error) => set({ error }),
    updateMainSettings: (data) => {
      set((state) => {
        if (!state.data) return {};

        let updatedDailyItineraries = [...state.data.dailyItineraries];

        // 處理出發日期變更時的 dailyItinerary 日期更新
        if (
          data.departureDate &&
          data.departureDate !== state.data.departureDate
        ) {
          const oldBaseDate = new Date(state.data.departureDate);
          const newBaseDate = new Date(data.departureDate);
          const dateDiff = newBaseDate.getTime() - oldBaseDate.getTime();

          // 更新所有 dailyItinerary 的日期
          updatedDailyItineraries = updatedDailyItineraries.map((daily) => {
            const oldDate = new Date(daily.date);
            const newDate = new Date(oldDate.getTime() + dateDiff);
            return {
              ...daily,
              date: newDate.toISOString().split("T")[0],
            };
          });
        }

        // 處理天數變更時的 dailyItinerary 清理
        if (data.duration && data.duration !== state.data.duration) {
          const baseDate = new Date(
            data.departureDate || state.data.departureDate,
          );
          const endDate = new Date(baseDate);
          endDate.setDate(baseDate.getDate() + data.duration - 1);

          // 過濾超出天數的 dailyItinerary
          updatedDailyItineraries = updatedDailyItineraries.filter((daily) => {
            const dailyDate = new Date(daily.date);
            return dailyDate >= baseDate && dailyDate <= endDate;
          });
        }

        return {
          data: {
            ...state.data,
            ...data,
            dailyItineraries: updatedDailyItineraries,
          },
          isDirty: true,
        };
      });
    },
    updateFlights: (flights) => {
      set((state) =>
        state.data ? { data: { ...state.data, flights }, isDirty: true } : {},
      );
    },
    updateCost: (costItem) => {
      set((state) =>
        state.data ? { data: { ...state.data, costItem }, isDirty: true } : {},
      );
    },
    updateTransportationDetails: (details) => {
      set((state) =>
        state.data
          ? {
              data: { ...state.data, transportationDetails: details },
              isDirty: true,
            }
          : {},
      );
    },
    updateDailyItinerary: (day, data) => {
      set((state) => {
        if (!state.data) return {};
        const baseDate = new Date(state.data.departureDate);
        baseDate.setDate(baseDate.getDate() + day - 1);
        const dateStr = baseDate.toISOString().split("T")[0];
        const dailyItineraries = [...state.data.dailyItineraries];
        const index = dailyItineraries.findIndex((d) => d.date === dateStr);

        if (index === -1) {
          // 新增每日行程
          dailyItineraries.push({
            date: dateStr,
            title: data.title || "",
            description: data.description || "",
            items: { attractions: [], meals: [], hotels: [] },
            ...data,
          });
        } else {
          // 更新現有每日行程
          dailyItineraries[index] = {
            ...dailyItineraries[index],
            ...data,
          };
        }
        return {
          data: { ...state.data, dailyItineraries },
          isDirty: true,
        };
      });
    },
    updateConfirmationSheet: (confirmationSheet) => {
      set((state) =>
        state.data
          ? { data: { ...state.data, confirmationSheet }, isDirty: true }
          : {},
      );
    },
    updateQuotationSheet: (quotationSheet) => {
      set((state) =>
        state.data
          ? { data: { ...state.data, quotationSheet }, isDirty: true }
          : {},
      );
    },
    /**
     * 儲存行程到 API，根據 mode 決定新增或編輯
     * 儲存前會自動清理景點圖片，根據照片類別篩選合適的圖片
     * 儲存成功後自動 fetchById 同步資料
     * @returns Promise<string> 成功回傳 documentId，失敗 throw error
     */
    saveToApi: async () => {
      const state = get();
      const itineraryStore = useItineraryStore.getState();
      if (!state.data) throw new Error("沒有可儲存的資料");

      // 第一步：重新獲取最新的 attraction images
      const token = Cookies.get("auth_token") || "";
      let updatedData = { ...state.data };

      if (token) {
        // 先更新 store 中的資料以獲取最新圖片
        await get().refreshAttractionsData();
        // 重新取得更新後的狀態
        updatedData = get().data || state.data;
      }

      // 第二步：根據照片類別篩選圖片
      const imageCategory =
        updatedData.imageCategory || IMAGE_CATEGORIES[0].value;
      const cleanedData = {
        ...updatedData,
        dailyItineraries: updatedData.dailyItineraries.map((daily) => ({
          ...daily,
          items: {
            ...daily.items,
            attractions: daily.items.attractions.map((attraction) => ({
              ...attraction,
              images: filterImages(attraction.images || [], {
                category: imageCategory,
              }),
            })),
          },
        })),
      };

      // 轉換成 ItineraryFormData（保留 documentId，排除 id, createdAt, updatedAt）
      const { id, documentId, createdAt, updatedAt, ...formData } = cleanedData;
      let newDocumentId = documentId;
      if (state.mode === "create") {
        // 新增
        const created = await itineraryStore.createItinerary(formData);
        if (!created || !created.documentId) throw new Error("建立失敗");
        newDocumentId = created.documentId;
      } else {
        // 編輯
        await itineraryStore.updateItinerary(newDocumentId, formData);
      }
      // 儲存成功後自動 fetchById 同步資料
      await get().fetchById(newDocumentId);
      return newDocumentId;
    },
    /**
     * 重新整理行程中所有項目的資料
     * 根據現有的 documentId 重新獲取最新的景點、餐食、飯店資料
     */
    refreshItemsData: async () => {
      const state = get();
      if (!state.data) {
        throw new Error("沒有行程資料可以重新整理");
      }

      const token = Cookies.get("auth_token") || "";
      if (!token) {
        throw new Error("未找到認證 token");
      }

      set({ isLoading: true, error: null });

      try {
        // 深拷貝原始資料
        const updatedItinerary = { ...state.data };
        updatedItinerary.dailyItineraries = [...state.data.dailyItineraries];

        // 遍歷每日行程並重新獲取項目資料
        for (
          let dayIndex = 0;
          dayIndex < updatedItinerary.dailyItineraries.length;
          dayIndex++
        ) {
          const dailyItinerary = updatedItinerary.dailyItineraries[dayIndex];
          let updatedDaily = { ...dailyItinerary };
          updatedDaily.items = { ...dailyItinerary.items };

          // 重新獲取景點資料
          updatedDaily = await refreshAttractionsData(updatedDaily, token);

          // 重新獲取餐食資料
          if (
            dailyItinerary.items.meals &&
            dailyItinerary.items.meals.length > 0
          ) {
            const updatedMeals = [];
            for (const meal of dailyItinerary.items.meals) {
              if (meal.documentId) {
                try {
                  const freshMeal = await getMeal(token, meal.documentId);
                  if (freshMeal) {
                    updatedMeals.push(freshMeal);
                  } else {
                    updatedMeals.push(meal);
                  }
                } catch (error) {
                  console.warn(
                    `無法更新餐食資料 (documentId: ${meal.documentId}):`,
                    error,
                  );
                  updatedMeals.push(meal);
                }
              } else {
                updatedMeals.push(meal);
              }
            }
            updatedDaily.items.meals = updatedMeals;
          }

          // 重新獲取飯店資料
          if (
            dailyItinerary.items.hotels &&
            dailyItinerary.items.hotels.length > 0
          ) {
            const updatedHotels = [];
            for (const hotel of dailyItinerary.items.hotels) {
              if (hotel.documentId) {
                try {
                  const freshHotel = await getHotel(token, hotel.documentId);
                  if (freshHotel) {
                    // 保留 DailyHotel 的擴充欄位 (cost, mealType, note)
                    updatedHotels.push({
                      ...freshHotel,
                      cost: hotel.cost,
                      mealType: hotel.mealType,
                      note: hotel.note,
                    });
                  } else {
                    updatedHotels.push(hotel);
                  }
                } catch (error) {
                  console.warn(
                    `無法更新飯店資料 (documentId: ${hotel.documentId}):`,
                    error,
                  );
                  updatedHotels.push(hotel);
                }
              } else {
                updatedHotels.push(hotel);
              }
            }
            updatedDaily.items.hotels = updatedHotels;
          }

          updatedItinerary.dailyItineraries[dayIndex] = updatedDaily;
        }

        // 更新 store 資料
        set({
          data: updatedItinerary,
          isDirty: true,
          isLoading: false,
          error: null,
        });
      } catch (error: any) {
        set({
          error: error.message || "重新整理項目資料失敗",
          isLoading: false,
        });
        throw error;
      }
    },
    /**
     * 重新整理行程中所有景點的圖片資料
     * 只更新景點的 images 欄位，保留其他景點資料，不處理餐食和飯店
     */
    refreshAttractionsData: async () => {
      const state = get();
      if (!state.data) {
        throw new Error("沒有行程資料可以重新整理");
      }

      const token = Cookies.get("auth_token") || "";
      if (!token) {
        throw new Error("未找到認證 token");
      }

      set({ isLoading: true, error: null });

      try {
        // 深拷貝原始資料
        const updatedItinerary = { ...state.data };
        updatedItinerary.dailyItineraries = [];

        // 遍歷每日行程並重新獲取景點資料
        for (const dailyItinerary of state.data.dailyItineraries) {
          const updatedDaily = await refreshAttractionsData(
            dailyItinerary,
            token,
          );
          updatedItinerary.dailyItineraries.push(updatedDaily);
        }

        // 更新 store 資料
        set({
          data: updatedItinerary,
          isDirty: true,
          isLoading: false,
          error: null,
        });
      } catch (error: any) {
        set({
          error: error.message || "重新整理景點圖片資料失敗",
          isLoading: false,
        });
        throw error;
      }
    },
  }),
);

// 用於新增模式時初始化預設資料
export function initItineraryEditorForCreate() {
  const store = useItineraryEditorStore.getState();
  useItineraryEditorStore.setState({
    data: getDefaultItinerary(),
    isLoading: false,
    error: null,
    isDirty: false,
    mode: "create",
  });
}
