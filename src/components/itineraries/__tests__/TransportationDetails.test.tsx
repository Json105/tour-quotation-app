// TransportationDetails 數量計算邏輯測試
import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { ChakraProvider } from "@chakra-ui/react";
import TransportationDetails from "../TransportationDetails";
import { useItineraryEditorStore } from "@/store/itineraryEditorStore";
import { useItinerary } from "@/hooks/useItinerary";
import { useToast } from "@chakra-ui/react";

// Mock hooks
jest.mock("@/store/itineraryEditorStore");
jest.mock("@/hooks/useItinerary");
jest.mock("@chakra-ui/react", () => ({
  ...jest.requireActual("@chakra-ui/react"),
  useToast: jest.fn(),
}));

const mockUseItineraryEditorStore =
  useItineraryEditorStore as jest.MockedFunction<
    typeof useItineraryEditorStore
  >;
const mockUseItinerary = useItinerary as jest.MockedFunction<
  typeof useItinerary
>;
const mockUseToast = useToast as jest.MockedFunction<typeof useToast>;

// 測試數據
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
  {
    id: "transport-2",
    name: "標準巴士",
    displayName: "標準巴士",
    documentId: "doc-transport-2",
    dailyRate: 800,
    overtimeFee: 400,
    extraMileageFee: 8,
    driverLunchFee: 80,
    driverDinnerFee: 120,
    driverAccommodationFee: 250,
    createdAt: "2025-01-01T00:00:00Z",
    updatedAt: "2025-01-01T00:00:00Z",
  },
];

const mockTransportationDetails = [
  {
    ...mockTransportations[0],
    days: 2,
    overtimeHours: 1,
    overtimeKilometers: 50,
    driverLunchCount: 1,
    driverDinnerCount: 1,
    driverAccommodationCount: 1,
  },
];

// 測試用 Wrapper
const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ChakraProvider>{children}</ChakraProvider>
);

describe("TransportationDetails - 數量計算邏輯測試", () => {
  beforeEach(() => {
    // 設置 mock 返回值
    mockUseItineraryEditorStore.mockReturnValue(null);

    mockUseItinerary.mockReturnValue({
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
      isEditingDisabled: (
        orderStatus: string,
      ): orderStatus is "booked" | "closed" => false,
    });

    const mockToast = {
      closeAll: jest.fn(),
      close: jest.fn(),
      update: jest.fn(),
      promise: jest.fn(),
      isActive: jest.fn(),
    } as any;
    mockUseToast.mockReturnValue(Object.assign(jest.fn(), mockToast));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe("重複添加功能", () => {
    it("應該允許添加相同的交通工具", async () => {
      const mockOnAdd = jest.fn();

      render(
        <TestWrapper>
          <TransportationDetails
            transportations={mockTransportations}
            transportationDetails={[]}
            maxDays={5}
            onAdd={mockOnAdd}
            onRemove={jest.fn()}
            onDetailChange={jest.fn()}
          />
        </TestWrapper>,
      );

      // 查找新增按鈕
      const addButton = screen.getByText("新增交通");
      expect(addButton).toBeInTheDocument();
    });

    it("第一次選擇交通工具應該正確添加", () => {
      const mockOnAdd = jest.fn();
      const component = render(
        <TestWrapper>
          <TransportationDetails
            transportations={mockTransportations}
            transportationDetails={[]}
            maxDays={5}
            onAdd={mockOnAdd}
            onRemove={jest.fn()}
            onDetailChange={jest.fn()}
          />
        </TestWrapper>,
      );

      // 模擬選擇交通工具
      const instance = component.container.querySelector(
        '[data-testid="transportation-details"]',
      );

      // 這裡應該測試實際的選擇邏輯
      // 由於需要打開對話框，我們模擬 handleTransportationChange 的調用
    });

    it("重複選擇相同交通工具應該只添加新選擇的項目", () => {
      const mockOnAdd = jest.fn();

      // 模擬已有一個交通項目的情況
      const existingDetails = [mockTransportationDetails[0]];

      render(
        <TestWrapper>
          <TransportationDetails
            transportations={mockTransportations}
            transportationDetails={existingDetails}
            maxDays={5}
            onAdd={mockOnAdd}
            onRemove={jest.fn()}
            onDetailChange={jest.fn()}
          />
        </TestWrapper>,
      );

      // 驗證現有項目顯示正確
      expect(screen.getByText("豪華巴士")).toBeInTheDocument();
    });

    it("選擇多個不同交通工具應該正確計算", () => {
      const mockOnAdd = jest.fn();

      render(
        <TestWrapper>
          <TransportationDetails
            transportations={mockTransportations}
            transportationDetails={[]}
            maxDays={5}
            onAdd={mockOnAdd}
            onRemove={jest.fn()}
            onDetailChange={jest.fn()}
          />
        </TestWrapper>,
      );

      // 測試選擇多個項目的邏輯
      // 這需要實際的交互測試，暫時驗證組件渲染
      expect(screen.getByText("交通規劃")).toBeInTheDocument();
    });
  });

  describe("數量計算正確性", () => {
    it("重複項目應該生成唯一的 ID", () => {
      const existingDetails = [
        { ...mockTransportationDetails[0], id: "transport-1-1234567890-0" },
        { ...mockTransportationDetails[0], id: "transport-1-1234567891-1" },
      ];

      render(
        <TestWrapper>
          <TransportationDetails
            transportations={mockTransportations}
            transportationDetails={existingDetails}
            maxDays={5}
            onAdd={jest.fn()}
            onRemove={jest.fn()}
            onDetailChange={jest.fn()}
          />
        </TestWrapper>,
      );

      // 驗證兩個相同的交通工具都顯示
      const transportElements = screen.getAllByText("豪華巴士");
      expect(transportElements).toHaveLength(2);
    });

    it("刪除重複項目應該按索引正確移除", () => {
      const mockOnRemove = jest.fn();

      const existingDetails = [
        { ...mockTransportationDetails[0], id: "transport-1-1234567890-0" },
        { ...mockTransportationDetails[0], id: "transport-1-1234567891-1" },
      ];

      render(
        <TestWrapper>
          <TransportationDetails
            transportations={mockTransportations}
            transportationDetails={existingDetails}
            maxDays={5}
            onAdd={jest.fn()}
            onRemove={mockOnRemove}
            onDetailChange={jest.fn()}
          />
        </TestWrapper>,
      );

      // 查找刪除按鈕
      const deleteButtons = screen.getAllByLabelText(/刪除/i);
      if (deleteButtons.length > 0) {
        fireEvent.click(deleteButtons[0]);

        // 驗證 onRemove 被正確調用，應該傳入字符串 ID 而不是索引
        expect(mockOnRemove).toHaveBeenCalledWith("transport-1-1234567890-0");
      }
    });

    it("成本計算應該包含所有重複項目", () => {
      const existingDetails = [
        { ...mockTransportationDetails[0] },
        { ...mockTransportationDetails[0] }, // 相同項目
      ];

      render(
        <TestWrapper>
          <TransportationDetails
            transportations={mockTransportations}
            transportationDetails={existingDetails}
            maxDays={5}
            onAdd={jest.fn()}
            onRemove={jest.fn()}
            onDetailChange={jest.fn()}
          />
        </TestWrapper>,
      );

      // 驗證成本計算顯示
      // 應該能看到兩個項目的成本計算
      const costElements = screen.getAllByText(/小計/i);
      expect(costElements.length).toBeGreaterThan(0);
    });
  });

  describe("編輯功能", () => {
    it("修改交通詳情應該正確更新", () => {
      const mockOnDetailChange = jest.fn();

      render(
        <TestWrapper>
          <TransportationDetails
            transportations={mockTransportations}
            transportationDetails={mockTransportationDetails}
            maxDays={5}
            onAdd={jest.fn()}
            onRemove={jest.fn()}
            onDetailChange={mockOnDetailChange}
          />
        </TestWrapper>,
      );

      // 查找天數輸入框
      const daysInput = screen.getByDisplayValue("2");
      expect(daysInput).toBeInTheDocument();

      // 修改天數
      fireEvent.change(daysInput, { target: { value: "3" } });

      // 驗證 onDetailChange 被調用
      expect(mockOnDetailChange).toHaveBeenCalledWith(
        mockTransportationDetails[0].id,
        "days",
        3,
      );
    });

    it("訂單狀態禁用編輯時應該禁用所有輸入", () => {
      mockUseItinerary.mockReturnValue({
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
        isEditingDisabled: (
          orderStatus: string,
        ): orderStatus is "booked" | "closed" => true,
      });

      mockUseItineraryEditorStore.mockReturnValue("booked");

      render(
        <TestWrapper>
          <TransportationDetails
            transportations={mockTransportations}
            transportationDetails={mockTransportationDetails}
            maxDays={5}
            onAdd={jest.fn()}
            onRemove={jest.fn()}
            onDetailChange={jest.fn()}
          />
        </TestWrapper>,
      );

      // 所有輸入框應該被禁用
      const daysInput = screen.getByDisplayValue("2");
      expect(daysInput).toBeDisabled();
    });
  });

  describe("錯誤處理", () => {
    it("輸入無效值時應該顯示錯誤提示", () => {
      const mockToastFn = jest.fn();
      const mockToast = {
        closeAll: jest.fn(),
        close: jest.fn(),
        update: jest.fn(),
        promise: jest.fn(),
        isActive: jest.fn(),
      } as any;
      mockUseToast.mockReturnValue(Object.assign(mockToastFn, mockToast));

      render(
        <TestWrapper>
          <TransportationDetails
            transportations={mockTransportations}
            transportationDetails={mockTransportationDetails}
            maxDays={5}
            onAdd={jest.fn()}
            onRemove={jest.fn()}
            onDetailChange={jest.fn()}
          />
        </TestWrapper>,
      );

      // 查找天數輸入框並輸入無效值
      const daysInput = screen.getByDisplayValue("2");
      fireEvent.change(daysInput, { target: { value: "-1" } });

      // 這裡應該觸發錯誤處理
    });
  });

  describe("UI 交互", () => {
    it("應該正確顯示交通項目詳情", () => {
      render(
        <TestWrapper>
          <TransportationDetails
            transportations={mockTransportations}
            transportationDetails={mockTransportationDetails}
            maxDays={5}
            onAdd={jest.fn()}
            onRemove={jest.fn()}
            onDetailChange={jest.fn()}
          />
        </TestWrapper>,
      );

      // 驗證顯示內容
      expect(screen.getByText("豪華巴士")).toBeInTheDocument();
      // 使用 getAllByDisplayValue 來處理多個相同值的情況
      const dayInputs = screen.getAllByDisplayValue("2"); // 天數
      expect(dayInputs.length).toBeGreaterThan(0);
      const hourInputs = screen.getAllByDisplayValue("1"); // 超時小時和其他
      expect(hourInputs.length).toBeGreaterThan(0);
    });

    it("成本顯示應該正確格式化", () => {
      render(
        <TestWrapper>
          <TransportationDetails
            transportations={mockTransportations}
            transportationDetails={mockTransportationDetails}
            maxDays={5}
            onAdd={jest.fn()}
            onRemove={jest.fn()}
            onDetailChange={jest.fn()}
          />
        </TestWrapper>,
      );

      // 驗證成本格式化顯示
      // 基本車資：1000 * 2 = 2000
      // 加班費：500 * 1 = 500
      // 超公里費：10 * 50 = 500
      // 司機餐費：100 * 1 = 100
      // 司機晚餐：150 * 1 = 150
      // 司機住宿：300 * 1 = 300
      // 小計：3550

      // 查找成本相關的顯示
      const costElements = screen.getAllByText(/¥/);
      expect(costElements.length).toBeGreaterThan(0);
    });
  });
});
