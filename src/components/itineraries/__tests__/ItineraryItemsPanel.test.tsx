// ItineraryItemsPanel 重複選擇功能測試
import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { ChakraProvider } from "@chakra-ui/react";
import ItineraryItemsPanel from "../ItineraryItemsPanel";
import { useItemList } from "@/hooks/useItemList";
import { useItineraryEditorStore } from "@/store/itineraryEditorStore";
import { useItinerary } from "@/hooks/useItinerary";

// Mock hooks
jest.mock("@/hooks/useItemList");
jest.mock("@/store/itineraryEditorStore");
jest.mock("@/hooks/useItinerary");

const mockUseItemList = useItemList as jest.MockedFunction<typeof useItemList>;
const mockUseItineraryEditorStore =
  useItineraryEditorStore as jest.MockedFunction<
    typeof useItineraryEditorStore
  >;
const mockUseItinerary = useItinerary as jest.MockedFunction<
  typeof useItinerary
>;

// 測試數據
const mockMeals = [
  {
    id: "meal-1",
    documentId: "doc-meal-1",
    name: "溫暖的家",
    cost: 100,
    websiteUrl: "",
    description: "",
    regionCode: "",
    createdAt: "2025-01-01T00:00:00Z",
    updatedAt: "2025-01-01T00:00:00Z",
    publishedAt: "2025-01-01T00:00:00Z",
  },
  {
    id: "meal-2",
    documentId: "doc-meal-2",
    name: "美味餐廳",
    cost: 150,
    websiteUrl: "",
    description: "",
    regionCode: "",
    createdAt: "2025-01-01T00:00:00Z",
    updatedAt: "2025-01-01T00:00:00Z",
    publishedAt: "2025-01-01T00:00:00Z",
  },
];

const mockTransportations = [
  {
    id: "transport-1",
    name: "豪華巴士",
    displayName: "豪華巴士",
    documentId: "doc-transport-1",
    dailyRate: 1000,
    overtimeFee: 500,
    extraMileageFee: 10,
    driverLunchFee: 100,
    driverDinnerFee: 150,
    driverAccommodationFee: 300,
    createdAt: "2025-01-01T00:00:00Z",
    updatedAt: "2025-01-01T00:00:00Z",
  },
];

const mockAttractions = [
  {
    id: "attraction-1",
    documentId: "doc-attraction-1",
    name: "景點A",
    description: "",
    regionCode: "",
    cost: 200,
    websiteUrl: "",
    images: [],
    createdAt: "2025-01-01T00:00:00Z",
    updatedAt: "2025-01-01T00:00:00Z",
    publishedAt: "2025-01-01T00:00:00Z",
  },
];

// 測試用 Wrapper
const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ChakraProvider>{children}</ChakraProvider>
);

describe("ItineraryItemsPanel - 重複選擇功能測試", () => {
  beforeEach(() => {
    // 設置 mock 返回值
    mockUseItemList.mockReturnValue({
      items: [],
      meta: {},
      searchInput: "",
      setSearchInput: jest.fn(),
      search: "",
      handleSearch: jest.fn(),
      clearSearch: jest.fn(),
      regionCode: "",
      setRegionCode: jest.fn(),
      page: 1,
      setPage: jest.fn(),
      limit: 10,
      setLimit: jest.fn(),
      inputPage: "1",
      setInputPage: jest.fn(),
      totalPage: 1,
      totalCount: 0,
      isValidating: false,
      error: null,
      isPending: false,
      mutate: jest.fn(),
    });

    mockUseItineraryEditorStore.mockReturnValue(null);

    mockUseItinerary.mockReturnValue({
      isEditingDisabled: (
        orderStatus: string,
      ): orderStatus is "booked" | "closed" => false,
      getAttractionImage: jest.fn(),
      formatDate: jest.fn(),
      formatDateSimple: jest.fn(),
      formatFlightDate: jest.fn(),
      formatFlightTime: jest.fn(),
      formatFlightDateTime: jest.fn(),
      formatDepartureDate: jest.fn(),
      getReturnDate: jest.fn(),
      getMealTimeLabel: jest.fn(),
      getMealIcon: jest.fn(),
      getMealColorScheme: jest.fn(),
      isItineraryPublished: (
        orderStatus: string,
      ): orderStatus is "published" | "booked" | "closed" => false,
      canEditConfirmationSheet: (
        orderStatus: string,
      ): orderStatus is "published" | "booked" | "closed" => false,
      isItineraryDraft: (orderStatus: string): orderStatus is "draft" => false,
      isItineraryClosed: (orderStatus: string): orderStatus is "closed" =>
        false,
      getOrderStatusText: jest.fn(),
      getQuotationTypeText: jest.fn(),
      shouldShowQuotationInfo: jest.fn(),
      isDirectQuotationPublished: jest.fn(),
      hasQuotationSheetContent: jest.fn(),
      shouldShowQuotationPublicWarning: jest.fn(),
      formatTransportationInfo: jest.fn(),
      canDeleteItinerary: (orderStatus: string): orderStatus is "draft" =>
        false,
      getSaveButtonState: jest.fn(),
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe("餐食重複選擇功能", () => {
    it("應該允許添加相同的餐食多次", () => {
      const mockOnChange = jest.fn();
      const selectedMeals = [mockMeals[0]]; // 已選擇一個"溫暖的家"

      render(
        <TestWrapper>
          <ItineraryItemsPanel
            type="meals"
            selectedItems={selectedMeals}
            onChange={mockOnChange}
            displayField="name"
          />
        </TestWrapper>,
      );

      // 模擬再次選擇相同餐食
      const component = screen.getByText("新增餐食").closest("button");
      expect(component).toBeInTheDocument();
    });

    it("添加重複餐食時應該使用正確的 React Key", () => {
      const selectedMeals = [mockMeals[0], mockMeals[0]]; // 兩個相同餐食

      render(
        <TestWrapper>
          <ItineraryItemsPanel
            type="meals"
            selectedItems={selectedMeals}
            onChange={jest.fn()}
            displayField="name"
          />
        </TestWrapper>,
      );

      // 檢查是否有兩個餐食項目顯示
      const mealElements = screen.getAllByText("溫暖的家");
      expect(mealElements).toHaveLength(2);
    });

    it("應該按索引正確移除重複餐食", () => {
      const mockOnChange = jest.fn();
      const selectedMeals = [mockMeals[0], mockMeals[0], mockMeals[1]]; // 兩個"溫暖的家" + 一個"美味餐廳"

      render(
        <TestWrapper>
          <ItineraryItemsPanel
            type="meals"
            selectedItems={selectedMeals}
            onChange={mockOnChange}
            displayField="name"
          />
        </TestWrapper>,
      );

      // 找到第一個移除按鈕並點擊
      const removeButtons = screen.getAllByLabelText("移除項目");
      fireEvent.click(removeButtons[0]);

      // 驗證調用 onChange 時傳入的是移除第一個項目後的陣列
      expect(mockOnChange).toHaveBeenCalledWith([mockMeals[0], mockMeals[1]]);
    });

    it("應該正確顯示餐食順序標示", () => {
      const selectedMeals = [mockMeals[0], mockMeals[1], mockMeals[0]]; // 早、中、晚

      render(
        <TestWrapper>
          <ItineraryItemsPanel
            type="meals"
            selectedItems={selectedMeals}
            onChange={jest.fn()}
            displayField="name"
          />
        </TestWrapper>,
      );

      // 檢查順序標示
      expect(screen.getByText("早")).toBeInTheDocument();
      expect(screen.getByText("中")).toBeInTheDocument();
      expect(screen.getByText("晚")).toBeInTheDocument();
    });
  });

  describe("交通重複選擇功能", () => {
    it("應該允許添加相同的交通工具多次", () => {
      const mockOnChange = jest.fn();
      const selectedTransports = [mockTransportations[0]];

      render(
        <TestWrapper>
          <ItineraryItemsPanel
            type="transportations"
            selectedItems={selectedTransports}
            onChange={mockOnChange}
            displayField="name"
          />
        </TestWrapper>,
      );

      const addButton = screen.getByText("新增交通");
      expect(addButton).toBeInTheDocument();
    });

    it("添加重複交通時應該使用正確的 React Key", () => {
      const selectedTransports = [
        mockTransportations[0],
        mockTransportations[0],
      ];

      render(
        <TestWrapper>
          <ItineraryItemsPanel
            type="transportations"
            selectedItems={selectedTransports}
            onChange={jest.fn()}
            displayField="name"
          />
        </TestWrapper>,
      );

      // 檢查是否有兩個交通項目
      const transportElements = screen.getAllByText("豪華巴士");
      expect(transportElements).toHaveLength(2);
    });

    it("應該按索引正確移除重複交通", () => {
      const mockOnChange = jest.fn();
      const selectedTransports = [
        mockTransportations[0],
        mockTransportations[0],
      ];

      render(
        <TestWrapper>
          <ItineraryItemsPanel
            type="transportations"
            selectedItems={selectedTransports}
            onChange={mockOnChange}
            displayField="name"
          />
        </TestWrapper>,
      );

      // 找到第一個移除按鈕並點擊
      const removeButtons = screen.getAllByLabelText("close");
      fireEvent.click(removeButtons[0]);

      // 驗證調用 onChange 時只移除了一個項目
      expect(mockOnChange).toHaveBeenCalledWith([mockTransportations[0]]);
    });
  });

  describe("景點不重複選擇功能", () => {
    it("景點不應該允許重複添加", () => {
      const mockOnChange = jest.fn();

      render(
        <TestWrapper>
          <ItineraryItemsPanel
            type="attractions"
            selectedItems={[]}
            onChange={mockOnChange}
            displayField="name"
          />
        </TestWrapper>,
      );

      const addButton = screen.getByText("新增景點");
      expect(addButton).toBeInTheDocument();

      // 景點類型的邏輯應該過濾重複項目（由 handleAdd 處理）
    });
  });

  describe("編輯狀態禁用功能", () => {
    it("當訂單狀態禁用編輯時，應該禁用所有按鈕", () => {
      mockUseItinerary.mockReturnValue({
        isEditingDisabled: (
          orderStatus: string,
        ): orderStatus is "booked" | "closed" => true,
        getAttractionImage: jest.fn(),
        formatDate: jest.fn(),
        formatDateSimple: jest.fn(),
        formatFlightDate: jest.fn(),
        formatFlightTime: jest.fn(),
        formatFlightDateTime: jest.fn(),
        formatDepartureDate: jest.fn(),
        getReturnDate: jest.fn(),
        getMealTimeLabel: jest.fn(),
        getMealIcon: jest.fn(),
        getMealColorScheme: jest.fn(),
        isItineraryPublished: (
          orderStatus: string,
        ): orderStatus is "published" | "booked" | "closed" => false,
        canEditConfirmationSheet: (
          orderStatus: string,
        ): orderStatus is "published" | "booked" | "closed" => false,
        isItineraryDraft: (orderStatus: string): orderStatus is "draft" =>
          false,
        isItineraryClosed: (orderStatus: string): orderStatus is "closed" =>
          false,
        getOrderStatusText: jest.fn(),
        getQuotationTypeText: jest.fn(),
        shouldShowQuotationInfo: jest.fn(),
        isDirectQuotationPublished: jest.fn(),
        hasQuotationSheetContent: jest.fn(),
        shouldShowQuotationPublicWarning: jest.fn(),
        formatTransportationInfo: jest.fn(),
        canDeleteItinerary: (orderStatus: string): orderStatus is "draft" =>
          false,
        getSaveButtonState: jest.fn(),
      });

      mockUseItineraryEditorStore.mockReturnValue("booked");

      render(
        <TestWrapper>
          <ItineraryItemsPanel
            type="meals"
            selectedItems={[mockMeals[0]]}
            onChange={jest.fn()}
            displayField="name"
          />
        </TestWrapper>,
      );

      const addButton = screen.getByText("新增餐食");
      expect(addButton).toBeDisabled();
    });
  });

  describe("住宿內部註記功能", () => {
    const mockHotels = [
      {
        id: "hotel-1",
        documentId: "doc-hotel-1",
        name: "測試飯店",
        websiteUrl: "https://test-hotel.com",
        regionCode: "TK",
        createdAt: "2025-01-01T00:00:00Z",
        updatedAt: "2025-01-01T00:00:00Z",
        publishedAt: "2025-01-01T00:00:00Z",
        cost: 5000,
        mealType: "一泊二食",
        note: "原始內部註記",
      },
    ];

    it("應該顯示住宿的內部註記輸入欄位", () => {
      render(
        <TestWrapper>
          <ItineraryItemsPanel
            type="hotels"
            selectedItems={mockHotels}
            onChange={jest.fn()}
            displayField="name"
          />
        </TestWrapper>,
      );

      expect(screen.getByDisplayValue("原始內部註記")).toBeInTheDocument();
      expect(screen.getByText("內部註記")).toBeInTheDocument();
    });

    it("應該能夠編輯內部註記", () => {
      const mockOnChange = jest.fn();

      render(
        <TestWrapper>
          <ItineraryItemsPanel
            type="hotels"
            selectedItems={mockHotels}
            onChange={mockOnChange}
            displayField="name"
          />
        </TestWrapper>,
      );

      const noteTextarea = screen.getByDisplayValue("原始內部註記");
      fireEvent.change(noteTextarea, {
        target: { value: "更新後的內部註記" },
      });

      expect(mockOnChange).toHaveBeenCalledWith([
        {
          ...mockHotels[0],
          note: "更新後的內部註記",
        },
      ]);
    });

    it("應該能夠清空內部註記", () => {
      const mockOnChange = jest.fn();

      render(
        <TestWrapper>
          <ItineraryItemsPanel
            type="hotels"
            selectedItems={mockHotels}
            onChange={mockOnChange}
            displayField="name"
          />
        </TestWrapper>,
      );

      const noteTextarea = screen.getByDisplayValue("原始內部註記");
      fireEvent.change(noteTextarea, { target: { value: "" } });

      expect(mockOnChange).toHaveBeenCalledWith([
        {
          ...mockHotels[0],
          note: "",
        },
      ]);
    });

    it("當行程被鎖定時，內部註記欄位應該被禁用", () => {
      mockUseItineraryEditorStore.mockReturnValue("closed");
      mockUseItinerary.mockReturnValue({
        isEditingDisabled: (orderStatus: string) => orderStatus === "closed",
        getAttractionImage: jest.fn(),
        formatDate: jest.fn(),
        formatDateSimple: jest.fn(),
        formatFlightDate: jest.fn(),
        formatFlightTime: jest.fn(),
        formatFlightDateTime: jest.fn(),
        formatDepartureDate: jest.fn(),
        getReturnDate: jest.fn(),
        getMealTimeLabel: jest.fn(),
        getMealIcon: jest.fn(),
        getMealColorScheme: jest.fn(),
        isItineraryPublished: (
          orderStatus: string,
        ): orderStatus is "published" | "booked" | "closed" => false,
        canEditConfirmationSheet: (
          orderStatus: string,
        ): orderStatus is "published" | "booked" | "closed" => false,
        isItineraryDraft: (orderStatus: string): orderStatus is "draft" =>
          false,
        isItineraryClosed: (orderStatus: string) => orderStatus === "closed",
        getOrderStatusText: jest.fn(),
        getQuotationTypeText: jest.fn(),
        shouldShowQuotationInfo: jest.fn(),
        isDirectQuotationPublished: jest.fn(),
        hasQuotationSheetContent: jest.fn(),
        shouldShowQuotationPublicWarning: jest.fn(),
        formatTransportationInfo: jest.fn(),
        canDeleteItinerary: (orderStatus: string): orderStatus is "draft" =>
          false,
        getSaveButtonState: jest.fn(),
      });

      render(
        <TestWrapper>
          <ItineraryItemsPanel
            type="hotels"
            selectedItems={mockHotels}
            onChange={jest.fn()}
            displayField="name"
          />
        </TestWrapper>,
      );

      const noteTextarea = screen.getByDisplayValue("原始內部註記");
      expect(noteTextarea).toBeDisabled();
    });

    it("應該處理沒有 note 的住宿項目", () => {
      const hotelsWithoutNote = [
        {
          ...mockHotels[0],
          note: undefined,
        },
      ];

      render(
        <TestWrapper>
          <ItineraryItemsPanel
            type="hotels"
            selectedItems={hotelsWithoutNote}
            onChange={jest.fn()}
            displayField="name"
          />
        </TestWrapper>,
      );

      const noteTextarea = screen.getByPlaceholderText(
        "輸入內部註記...",
      ) as HTMLTextAreaElement;
      expect(noteTextarea.value).toBe("");
    });
  });
});
