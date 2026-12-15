// src/__tests__/test-utils.tsx
import React from "react";
import {
  render,
  RenderOptions,
  fireEvent,
  screen,
} from "@testing-library/react";
import { ChakraProvider } from "@chakra-ui/react";
import { theme } from "@/styles/theme";

// ==========================================
// 測試環境 Wrapper 元件
// ==========================================

interface TestWrapperProps {
  children: React.ReactNode;
}

/**
 * 標準測試包裝器 - 提供 Chakra UI 主題
 */
export const TestWrapper: React.FC<TestWrapperProps> = ({ children }) => (
  <ChakraProvider theme={theme}>{children}</ChakraProvider>
);

/**
 * 自定義 render 函數，自動包含必要的 providers
 */
export const renderWithProviders = (
  ui: React.ReactElement,
  options?: Omit<RenderOptions, "wrapper">,
) => {
  return render(ui, { wrapper: TestWrapper, ...options });
};

// ==========================================
// Mock 資料生成器
// ==========================================

/**
 * 生成測試用的 Attraction 物件
 */
export const createMockAttraction = (overrides = {}) => ({
  id: "attraction-1",
  documentId: "doc-attraction-1",
  name: "測試景點",
  cost: 100,
  websiteUrl: "https://example.com",
  description: "測試景點描述",
  regionCode: "JP-13",
  images: [],
  createdAt: "2025-01-01T00:00:00Z",
  updatedAt: "2025-01-01T00:00:00Z",
  publishedAt: "2025-01-01T00:00:00Z",
  ...overrides,
});

/**
 * 生成測試用的 Hotel 物件
 */
export const createMockHotel = (overrides = {}) => ({
  id: "hotel-1",
  documentId: "doc-hotel-1",
  name: "測試飯店",
  roomType: "標準雙人房",
  cost: 3000,
  websiteUrl: "https://hotel-example.com",
  description: "測試飯店描述",
  regionCode: "JP-13",
  images: [],
  createdAt: "2025-01-01T00:00:00Z",
  updatedAt: "2025-01-01T00:00:00Z",
  publishedAt: "2025-01-01T00:00:00Z",
  ...overrides,
});

/**
 * 生成測試用的 Meal 物件
 */
export const createMockMeal = (overrides = {}) => ({
  id: "meal-1",
  documentId: "doc-meal-1",
  name: "測試餐廳",
  mealType: "lunch",
  cost: 500,
  websiteUrl: "https://restaurant-example.com",
  description: "測試餐廳描述",
  regionCode: "JP-13",
  dietaryRestrictions: [],
  images: [],
  createdAt: "2025-01-01T00:00:00Z",
  updatedAt: "2025-01-01T00:00:00Z",
  publishedAt: "2025-01-01T00:00:00Z",
  ...overrides,
});

/**
 * 生成測試用的 Transportation 物件
 */
export const createMockTransportation = (overrides = {}) => ({
  id: "transport-1",
  documentId: "doc-transport-1",
  name: "測試交通工具",
  displayName: "測試交通工具",
  dailyRate: 1000,
  overtimeFee: 500,
  extraMileageFee: 10,
  driverLunchFee: 100,
  driverDinnerFee: 150,
  driverAccommodationFee: 300,
  createdAt: "2025-01-01T00:00:00Z",
  updatedAt: "2025-01-01T00:00:00Z",
  publishedAt: "2025-01-01T00:00:00Z",
  ...overrides,
});

/**
 * 生成測試用的 Customer 物件
 */
export const createMockCustomer = (overrides = {}) => ({
  id: "customer-1",
  documentId: "doc-customer-1",
  name: "測試客戶",
  email: "test@example.com",
  phone: "0912345678",
  address: "台北市信義區",
  createdAt: "2025-01-01T00:00:00Z",
  updatedAt: "2025-01-01T00:00:00Z",
  publishedAt: "2025-01-01T00:00:00Z",
  ...overrides,
});

/**
 * 生成測試用的 Itinerary 物件
 */
export const createMockItinerary = (
  orderStatus = "draft",
  linkedCustomer = null,
  overrides = {},
) => ({
  id: "itinerary-1",
  documentId: "doc-itinerary-1",
  name: "測試行程",
  contactPerson: "測試聯絡人",
  contactPhone: "0912345678",
  departureDate: "2025-02-01",
  returnDate: "2025-02-03",
  adultCount: 2,
  childCount: 1,
  orderStatus,
  linkedCustomer,
  days: [],
  flights: [],
  createdAt: "2025-01-01T00:00:00Z",
  updatedAt: "2025-01-01T00:00:00Z",
  publishedAt: "2025-01-01T00:00:00Z",
  ...overrides,
});

// ==========================================
// 測試助手函數
// ==========================================

/**
 * 等待 DOM 更新完成
 */
export const waitForDOMUpdate = () =>
  new Promise((resolve) => setTimeout(resolve, 0));

/**
 * 創建 mock 函數並設定預設回傳值
 */
export function createMockFunction<TReturn = any>(defaultReturn?: TReturn) {
  const mockFn = jest.fn();
  if (defaultReturn !== undefined) {
    mockFn.mockReturnValue(defaultReturn);
  }
  return mockFn;
}

/**
 * 創建 async mock 函數並設定預設回傳值
 */
export function createAsyncMockFunction<TReturn = any>(
  defaultReturn?: TReturn,
) {
  const mockFn = jest.fn();
  if (defaultReturn !== undefined) {
    mockFn.mockResolvedValue(defaultReturn);
  }
  return mockFn;
}

/**
 * 創建帶型別的 mock 函數 (當需要完整型別支援時使用)
 */
export function createTypedMockFunction<
  T extends (...args: any[]) => any,
>(): jest.MockedFunction<T> {
  return jest.fn() as unknown as jest.MockedFunction<T>;
}

/**
 * Mock SWR hook 的回傳值
 */
export function createMockSWRResponse<T>(
  data: T,
  options: { isLoading?: boolean; error?: Error; mutate?: jest.Mock } = {},
) {
  return {
    data,
    error: options.error || null,
    isLoading: options.isLoading || false,
    isValidating: false,
    mutate: options.mutate || jest.fn(),
  };
}

/**
 * Mock useToast hook
 */
export const createMockToast = () => jest.fn();

// ==========================================
// 表單測試助手
// ==========================================

/**
 * 填寫並提交表單的助手函數
 */
export const fillAndSubmitForm = async (
  formData: Record<string, string>,
  submitButtonText = "提交",
) => {
  // 填寫表單欄位
  for (const [fieldName, value] of Object.entries(formData)) {
    const field = screen.getByLabelText(new RegExp(fieldName, "i"));
    fireEvent.change(field, { target: { value } });
  }

  // 提交表單
  const submitButton = screen.getByText(submitButtonText);
  fireEvent.click(submitButton);

  await waitForDOMUpdate();
};

// ==========================================
// Mock API 回應
// ==========================================

/**
 * 創建成功的 API 回應
 */
export const createSuccessResponse = (data: any) => ({
  ok: true,
  status: 200,
  json: () => Promise.resolve({ data }),
});

/**
 * 創建錯誤的 API 回應
 */
export const createErrorResponse = (message = "API Error", status = 500) => ({
  ok: false,
  status,
  json: () => Promise.resolve({ error: { message } }),
});

// ==========================================
// 檔案上傳測試助手
// ==========================================

/**
 * 創建測試用的檔案物件
 */
export const createMockFile = (
  name = "test-image.png",
  type = "image/png",
  content = "dummy content",
) => new File([content], name, { type });

/**
 * 模擬檔案上傳事件
 */
export const mockFileUpload = async (
  inputElement: HTMLInputElement,
  files: File[],
) => {
  Object.defineProperty(inputElement, "files", {
    value: files,
    writable: false,
  });

  fireEvent.change(inputElement);
  await waitForDOMUpdate();
};

// ==========================================
// 重新匯出常用測試工具
// ==========================================

export * from "@testing-library/react";
export { default as userEvent } from "@testing-library/user-event";
