import { create } from "zustand";
import {
  Transportation,
  TransportationQueryParams,
  TransportationFormData,
} from "@/types/models/transportation";
import {
  getTransportation as fetchTransportationById,
  createTransportationApi,
  updateTransportationApi,
  deleteTransportationApi,
} from "@/services/strapi/transportation";
import Cookies from "js-cookie";

interface TransportationState {
  queryParams: TransportationQueryParams;
  getTransportation: (id: string) => Promise<Transportation | null>;
  createTransportation: (
    data: TransportationFormData,
  ) => Promise<Transportation>;
  updateTransportation: (
    id: string,
    data: TransportationFormData,
  ) => Promise<Transportation>;
  deleteTransportation: (id: string) => Promise<void>;
  setQueryParams: (params: Partial<TransportationQueryParams>) => void;
}

export const useTransportationStore = create<TransportationState>(
  (set, get) => ({
    queryParams: { page: 1, limit: 10 },

    getTransportation: async (id: string) => {
      const token = Cookies.get("auth_token") || "";
      if (!token) throw new Error("Authentication token not found.");
      try {
        const transportation = await fetchTransportationById(token, id);
        return transportation;
      } catch (error) {
        console.error("Error fetching transportation by ID in store:", error);
        throw error;
      }
    },

    createTransportation: async (data: TransportationFormData) => {
      const token = Cookies.get("auth_token") || "";
      if (!token) throw new Error("Authentication token not found.");
      try {
        const newTransportation = await createTransportationApi(token, data);
        return newTransportation;
      } catch (error) {
        console.error("Error creating transportation in store:", error);
        throw error;
      }
    },

    updateTransportation: async (id: string, data: TransportationFormData) => {
      const token = Cookies.get("auth_token") || "";
      if (!token) throw new Error("Authentication token not found.");
      try {
        const updatedTransportation = await updateTransportationApi(
          token,
          id,
          data,
        );
        return updatedTransportation;
      } catch (error) {
        console.error("Error updating transportation in store:", error);
        throw error;
      }
    },

    deleteTransportation: async (id: string) => {
      const token = Cookies.get("auth_token") || "";
      if (!token) throw new Error("Authentication token not found.");
      try {
        await deleteTransportationApi(token, id);
      } catch (error) {
        console.error("Error deleting transportation in store:", error);
        throw error;
      }
    },

    setQueryParams: (params: Partial<TransportationQueryParams>) => {
      set((state) => ({
        queryParams: { ...state.queryParams, ...params },
      }));
    },
  }),
);
