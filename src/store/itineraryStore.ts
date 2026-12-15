import { create } from "zustand";
import {
  Itinerary,
  ItineraryQueryParams,
  ItineraryFormData,
} from "@/types/models/itinerary";
import {
  fetchItineraries as apiFetchItineraries,
  getItinerary as apiGetItinerary,
  createItinerary as apiCreateItinerary,
  updateItinerary as apiUpdateItinerary,
  deleteItinerary as apiDeleteItinerary,
} from "@/services/strapi/itinerary";
import Cookies from "js-cookie";

interface ItineraryState {
  itineraries: Itinerary[];
  selectedItinerary: Itinerary | null;
  meta: any | null;
  isLoading: boolean;
  error: string | null;
  queryParams: ItineraryQueryParams;
  fetchItineraries: () => Promise<void>;
  getItinerary: (id: string) => Promise<void>;
  createItinerary: (data: ItineraryFormData) => Promise<Itinerary | undefined>;
  updateItinerary: (
    id: string,
    data: Partial<ItineraryFormData>,
  ) => Promise<void>;
  deleteItinerary: (id: string) => Promise<void>;
  setQueryParams: (params: Partial<ItineraryQueryParams>) => void;
}

export const useItineraryStore = create<ItineraryState>((set, get) => ({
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

  fetchItineraries: async () => {
    set({ isLoading: true, error: null });
    try {
      const token = Cookies.get("auth_token") || "";
      const { data, meta } = await apiFetchItineraries(
        token,
        get().queryParams,
      );
      set({ itineraries: data, meta: meta, isLoading: false });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "獲取行程列表失敗";
      set({ error: errorMessage, isLoading: false });
    }
  },

  getItinerary: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const token = Cookies.get("auth_token") || "";
      const itinerary = await apiGetItinerary(token, id);
      set({ selectedItinerary: itinerary, isLoading: false });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "獲取行程詳細失敗";
      set({ error: errorMessage, isLoading: false });
    }
  },

  createItinerary: async (data: ItineraryFormData) => {
    set({ isLoading: true, error: null });
    try {
      const token = Cookies.get("auth_token") || "";
      const newItinerary = await apiCreateItinerary(token, data);
      set((state) => ({
        itineraries: [...state.itineraries, newItinerary],
        isLoading: false,
      }));
      return newItinerary;
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "新增行程失敗";
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  updateItinerary: async (id, data) => {
    set({ isLoading: true, error: null });
    try {
      const token = Cookies.get("auth_token") || "";
      const updatedItinerary = await apiUpdateItinerary(token, id, data);
      set((state) => ({
        itineraries: state.itineraries.map((itinerary) =>
          itinerary.id === id ? updatedItinerary : itinerary,
        ),
        selectedItinerary:
          state.selectedItinerary?.id === id
            ? updatedItinerary
            : state.selectedItinerary,
        isLoading: false,
      }));
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "更新行程失敗";
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  deleteItinerary: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const token = Cookies.get("auth_token") || "";
      await apiDeleteItinerary(token, id);
      set((state) => ({
        itineraries: state.itineraries.filter(
          (itinerary) => itinerary.id !== id,
        ),
        isLoading: false,
      }));
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "刪除行程失敗";
      set({ error: errorMessage, isLoading: false });
      throw error;
    }
  },

  setQueryParams: (params) => {
    set((state) => ({
      queryParams: { ...state.queryParams, ...params },
    }));
    get().fetchItineraries();
  },
}));
