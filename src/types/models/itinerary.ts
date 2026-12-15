import { Flight } from "./flight";
import { Hotel } from "./hotel";
import { Attraction } from "./attraction";
import { Meal } from "./meal";
import { Transportation } from "./transportation";
import { Customer } from "./customer";

// 報價類型
export type QuotationType = "direct" | "wholesale";

// 照片類別選項
export const IMAGE_CATEGORIES = [
  { value: "spring", label: "春季", marker: "(春)" },
  { value: "summer", label: "夏季", marker: "(夏)" },
  { value: "autumn", label: "秋季", marker: "(秋)" },
  { value: "winter", label: "冬季", marker: "(冬)" },
  // 未來可擴充其他類別
  // { value: 'modern', label: '現代風格', marker: '(現代)' },
  // { value: 'bright', label: '明亮風格', marker: '(明亮)' },
] as const;

// 照片類別型別
export type ImageCategory = (typeof IMAGE_CATEGORIES)[number]["value"];

// 每日行程中的飯店型別，繼承 Hotel 並擴充 cost 與 mealType
export interface DailyHotel extends Hotel {
  cost: number; // 每晚房價 (必填)
  mealType: "素泊" | "一泊朝食" | "一泊二食"; // 餐食型態 (必填)
  note?: string; // 內部註記 (可選)
}

// 每日行程
export interface DailyItinerary {
  date: string;
  title: string;
  description: string;
  items: {
    hotels: DailyHotel[]; // 使用擴充後的 DailyHotel 型別
    attractions: Attraction[];
    meals: Meal[];
  };
}

// 費用項目
export interface CostItem {
  otherFees: number; // 其他費用
  insuranceFee: number; // 每人保險費用
}

// 行程確認單
export interface ConfirmationSheet {
  orderNumber: string; // 訂單編號
  groupNumber: string; // 團號
  reportTime: string; // 報到時間
  reportLocation: string; // 報到地點
  localContact: string; // 當地聯絡人
  destinationContact: string; // 目的地聯絡人
  notes: string; // 備註
  transportationInfo: string; // 交通航班資訊
  importantNotes: string; // 注意事項
}

// 報價單
export interface QuotationSheet {
  miniTourInfo: string; // 小團參團須知&報名流程
  costInclusions: string; // 行程費用包含
  costExclusions: string; // 行程費用不包含
  priceNotes: string; // 價格備註（如孩童價格折扣等）
  accommodationNotes: string; // 住宿備註（房型安排等）
}

// 航班資訊
export interface FlightInfo {
  flightNumber: string;
  departureTime: string;
  arrivalTime: string;
  departureAirport: string;
  arrivalAirport: string;
  airline: string;
}

// Extend Transportation to include itinerary-specific fields
export interface TransportationDetail extends Transportation {
  days: number;
  overtimeHours: number;
  overtimeKilometers: number;
  driverLunchCount: number; // 司機午餐數
  driverDinnerCount: number; // 司機晚餐數
  driverAccommodationCount: number; // 司機住宿晚數
}

// 行程類型
export interface Itinerary {
  id: string;
  documentId: string;
  name: string;
  subtitle: string;
  contactName: string;
  customer?: Customer; // 關聯客戶物件 (Strapi v5 關聯)
  departureDate: string;
  duration: number;
  numberOfTravelers: number;
  quotationType: "direct" | "wholesale";
  flights: Flight[];
  dailyItineraries: DailyItinerary[];
  costItem: CostItem;
  exchangeRate: number;
  orderStatus: "draft" | "published" | "booked" | "closed";
  createdAt: string;
  updatedAt: string;
  transportationDetails: TransportationDetail[];
  sellingPrice: number; // 商品(行程)售價
  destinationCurrency: string;
  imageCategory?: ImageCategory; // 照片類別（可選，預設為第一個選項）
  confirmationSheet?: ConfirmationSheet; // 行程確認單（可選）
  quotationSheet?: QuotationSheet; // 報價單（可選）
}

// 行程列表查詢參數
export interface ItineraryQueryParams {
  search?: string;
  departureDate?: string; // 新增 departureDate 查詢參數
  orderStatus?: "draft" | "published" | "booked" | "closed";
  quotationType?: QuotationType;
  sortBy?: "name" | "departureDate" | "createdAt";
  sortOrder?: "asc" | "desc";
  page?: number;
  limit?: number;
}

// 行程表單數據
export interface ItineraryFormData
  extends Omit<Itinerary, "id" | "documentId" | "createdAt" | "updatedAt"> {}
