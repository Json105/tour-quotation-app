import { create } from "zustand";
import { Meal, MealQueryParams, MealFormData } from "@/types/models/meal";
// Import API functions from the new meal service
import {
  // fetchMeals as apiFetchMeals, // Not used directly in store if page uses SWR for fetching lists
  getMeal as apiGetMeal,
  createMealApi as apiCreateMeal, // Renamed in service to avoid conflict
  updateMealApi as apiUpdateMeal, // Renamed in service to avoid conflict
  deleteMealApi as apiDeleteMeal, // Renamed in service to avoid conflict
} from "@/services/strapi/meal";
import Cookies from "js-cookie";

interface MealState {
  // meals: Meal[] // To be removed, SWR will handle list fetching in the component
  // isLoading: boolean // To be removed
  // error: string | null // To be removed
  selectedMeal: Meal | null; // Keep for scenarios like selecting a meal for editing
  queryParams: MealQueryParams;
  // fetchMeals: () => Promise<void> // To be removed or rethought if store needs to trigger fetches
  getMeal: (id: string) => Promise<Meal | null>; // For fetching a single meal
  createMeal: (data: MealFormData) => Promise<void>;
  updateMeal: (id: string, data: MealFormData) => Promise<void>;
  deleteMeal: (id: string) => Promise<void>;
  setQueryParams: (params: Partial<MealQueryParams>) => void; // Allow partial updates
}

// Removed mockMeals

export const useMealStore = create<MealState>((set, get) => ({
  // meals: [], // Removed
  // isLoading: false, // Removed
  // error: null, // Removed
  selectedMeal: null,
  queryParams: {
    // Default query parameters, can be adjusted as needed
    page: 1,
    limit: 10,
    sortBy: "name",
    sortOrder: "asc",
  },
  setQueryParams: (params) => {
    set((state) => ({ queryParams: { ...state.queryParams, ...params } }));
  },
  getMeal: async (id) => {
    // set({ isLoading: true, error: null }); // isLoading and error are handled by the component using this call
    try {
      const token = Cookies.get("auth_token") || "";
      const meal = await apiGetMeal(token, id);
      set({ selectedMeal: meal }); // Update selectedMeal in the store
      return meal;
    } catch (error) {
      // set({ error: '獲取餐食失敗' }); // Error handling can be done in the calling component
      console.error("Error fetching meal:", error);
      return null;
    }
    // finally {
    //   set({ isLoading: false });
    // }
  },
  createMeal: async (data) => {
    // set({ isLoading: true, error: null });
    try {
      const token = Cookies.get("auth_token") || "";
      await apiCreateMeal(token, data);
      // No local state update for 'meals' array, SWR will revalidate/refetch
    } catch (error) {
      // set({ error: '新增餐食失敗' });
      console.error("Error creating meal:", error);
      throw error; // Re-throw to be caught by the calling component (e.g., for toast notifications)
    }
    // finally {
    //   set({ isLoading: false });
    // }
  },
  updateMeal: async (id, data) => {
    // set({ isLoading: true, error: null });
    try {
      const token = Cookies.get("auth_token") || "";
      await apiUpdateMeal(token, id, data);
      // No local state update for 'meals' array, SWR will revalidate/refetch
      // If selectedMeal was this one, clear it or refetch it
      if (get().selectedMeal?.documentId === id) {
        const updatedMeal = await apiGetMeal(token, id);
        set({ selectedMeal: updatedMeal });
      }
    } catch (error) {
      // set({ error: '更新餐食失敗' });
      console.error("Error updating meal:", error);
      throw error;
    }
    // finally {
    //   set({ isLoading: false });
    // }
  },
  deleteMeal: async (id) => {
    // set({ isLoading: true, error: null });
    try {
      const token = Cookies.get("auth_token") || "";
      await apiDeleteMeal(token, id);
      // No local state update for 'meals' array, SWR will revalidate/refetch
      if (get().selectedMeal?.documentId === id) {
        set({ selectedMeal: null }); // Clear selected if it was deleted
      }
    } catch (error) {
      // set({ error: '刪除餐食失敗' });
      console.error("Error deleting meal:", error);
      throw error;
    }
    // finally {
    //   set({ isLoading: false });
    // }
  },
}));
