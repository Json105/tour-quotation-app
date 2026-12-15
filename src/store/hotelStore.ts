import { create } from "zustand";
import { Hotel, HotelQueryParams, HotelFormData } from "@/types/models/hotel";
import {
  getHotel as fetchHotelById,
  createHotelApi,
  updateHotelApi,
  deleteHotelApi,
} from "@/services/strapi/hotel";
import Cookies from "js-cookie";

interface HotelState {
  queryParams: HotelQueryParams;
  getHotel: (id: string) => Promise<Hotel | null>;
  createHotel: (data: HotelFormData) => Promise<Hotel>;
  updateHotel: (id: string, data: HotelFormData) => Promise<Hotel>;
  deleteHotel: (id: string) => Promise<void>;
  setQueryParams: (params: HotelQueryParams) => void;
}

export const useHotelStore = create<HotelState>((set, get) => ({
  queryParams: { page: 1, limit: 10 },

  getHotel: async (id: string) => {
    const token = Cookies.get("auth_token") || "";
    if (!token) throw new Error("Authentication token not found.");
    try {
      const hotel = await fetchHotelById(token, id);
      return hotel;
    } catch (error) {
      console.error("Error fetching hotel by ID:", error);
      throw error;
    }
  },

  createHotel: async (data: HotelFormData) => {
    const token = Cookies.get("auth_token") || "";
    if (!token) throw new Error("Authentication token not found.");
    try {
      const newHotel = await createHotelApi(token, data);
      return newHotel;
    } catch (error) {
      console.error("Error creating hotel in store:", error);
      throw error;
    }
  },

  updateHotel: async (id: string, data: HotelFormData) => {
    const token = Cookies.get("auth_token") || "";
    if (!token) throw new Error("Authentication token not found.");
    try {
      const updatedHotel = await updateHotelApi(token, id, data);
      return updatedHotel;
    } catch (error) {
      console.error("Error updating hotel in store:", error);
      throw error;
    }
  },

  deleteHotel: async (id: string) => {
    const token = Cookies.get("auth_token") || "";
    if (!token) throw new Error("Authentication token not found.");
    try {
      await deleteHotelApi(token, id);
    } catch (error) {
      console.error("Error deleting hotel in store:", error);
      throw error;
    }
  },

  setQueryParams: (params: HotelQueryParams) => {
    set((state) => ({ queryParams: { ...state.queryParams, ...params } }));
  },
}));
