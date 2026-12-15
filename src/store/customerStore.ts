/**
 * 客戶相關的 Zustand Store
 */
import { create } from "zustand";
import Cookies from "js-cookie";
import { deleteCustomer as apiDeleteCustomer } from "@/services/strapi/customer";

interface CustomerState {
  deleteCustomer: (documentId: string) => Promise<void>;
}

export const useCustomerStore = create<CustomerState>((set) => ({
  deleteCustomer: async (documentId: string) => {
    const token = Cookies.get("auth_token") || "";
    if (!token) {
      throw new Error("未授權");
    }
    await apiDeleteCustomer(token, documentId);
  },
}));
