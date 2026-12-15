import { create } from "zustand";
import {
  Attraction,
  AttractionFormData,
  AttractionQueryParams,
} from "@/types/models/attraction";
import {
  fetchAttractions as apiFetchAttractions,
  getAttraction as apiGetAttraction,
  createAttraction as apiCreateAttraction,
  updateAttraction as apiUpdateAttraction,
  deleteAttraction as apiDeleteAttraction,
} from "@/services/strapi/attraction";
import Cookies from "js-cookie";

interface AttractionState {
  selectedAttraction: Attraction | null;
  queryParams: AttractionQueryParams;
  setQueryParams: (params: AttractionQueryParams) => void;
  getAttraction: (id: string) => Promise<Attraction | null>;
  createAttraction: (data: AttractionFormData) => Promise<void>;
  updateAttraction: (id: string, data: AttractionFormData) => Promise<void>;
  deleteAttraction: (id: string) => Promise<void>;
}

export const useAttractionStore = create<AttractionState>((set, get) => ({
  selectedAttraction: null,
  queryParams: {
    page: 1,
    limit: 10,
    sortBy: "name",
    sortOrder: "asc",
  },
  setQueryParams: (params) => {
    set({ queryParams: { ...get().queryParams, ...params } });
  },
  getAttraction: async (id) => {
    try {
      const token = Cookies.get("auth_token") || "";
      const attraction = await apiGetAttraction(token, id);
      set({ selectedAttraction: attraction });
      return attraction;
    } catch (error) {
      return null;
    }
  },
  createAttraction: async (data) => {
    try {
      const token = Cookies.get("auth_token") || "";
      await apiCreateAttraction(token, data);
    } catch (error) {
      throw error;
    }
  },
  updateAttraction: async (id, data) => {
    try {
      const token = Cookies.get("auth_token") || "";
      await apiUpdateAttraction(token, id, data);
    } catch (error) {
      throw error;
    }
  },
  deleteAttraction: async (id) => {
    try {
      const token = Cookies.get("auth_token") || "";
      await apiDeleteAttraction(token, id);
    } catch (error) {
      throw error;
    }
  },
}));
