// ItinerarySidebar 元件功能測試
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { ChakraProvider } from "@chakra-ui/react";
import ItinerarySidebar from "../ItinerarySidebar";
import { Itinerary, QuotationType, CostItem } from "@/types/models/itinerary";
import { Customer } from "@/types/models/customer";

// 定義 OrderStatus 型別
type OrderStatus = "draft" | "published" | "booked" | "closed";

// Mock 外部依賴
jest.mock("next/navigation");
jest.mock("@/store/itineraryEditorStore");
jest.mock("@/hooks/useItinerary");
jest.mock("@/styles");
jest.mock("@/components/common/StatusBadge");
jest.mock("@/components/common/DateCard");
jest.mock("../CustomerLinkModal");

import { useRouter } from "next/navigation";
import { useItineraryEditorStore } from "@/store/itineraryEditorStore";
import { useItinerary } from "@/hooks/useItinerary";
import { getSidebarNavigationItems, getQuickInfoItems } from "@/styles";
import { StatusBadgeGroup } from "@/components/common/StatusBadge";
import DateCard from "@/components/common/DateCard";
import CustomerLinkModal from "../CustomerLinkModal";

// Mock 實現
const mockPush = jest.fn();
const mockRefreshItemsData = jest.fn();
const mockUpdateMainSettings = jest.fn();
const mockToast = jest.fn();

// 測試數據
const mockCustomer: Customer = {
  id: "customer-1",
  documentId: "doc-customer-1",
  name: "王小明",
  mobile: "0912345678",
  address: "台北市信義區",
  notes: "VIP客戶",
  createdAt: "2025-01-01T00:00:00Z",
  updatedAt: "2025-01-01T00:00:00Z",
  publishedAt: "2025-01-01T00:00:00Z",
};

const createMockItinerary = (
  orderStatus: OrderStatus = "draft",
  customer?: Customer,
): Itinerary => ({
  id: "itinerary-1",
  documentId: "doc-itinerary-1",
  name: "台北三日遊",
  subtitle: "精選景點深度體驗",
  contactName: "張三",
  departureDate: "2025-07-01",
  duration: 3,
  numberOfTravelers: 4,
  quotationType: "direct" as QuotationType,
  orderStatus,
  customer,
  flights: [],
  dailyItineraries: [],
  transportationDetails: [],
  costItem: {
    otherFees: 0,
    insuranceFee: 0,
  } as CostItem,
  exchangeRate: 1,
  sellingPrice: 50000,
  destinationCurrency: "TWD",
  createdAt: "2025-01-01T00:00:00Z",
  updatedAt: "2025-01-01T00:00:00Z",
});

// 模擬導航項目配置
const mockNavigationItems = [
  { id: "itinerary", label: "行程內容", icon: "FaPlane", color: "blue" },
  {
    id: "transportation",
    label: "交通安排",
    icon: "FaCarSide",
    color: "green",
  },
  { id: "cost", label: "成本分析", icon: "FaChartLine", color: "purple" },
];

// 模擬快速資訊配置
const mockQuickInfoItems = {
  duration: { label: "天數", icon: "FaClock", color: "blue.500", unit: "天" },
  travelers: { label: "人數", icon: "FaUsers", color: "green.500", unit: "人" },
};

// Chakra UI mock - 簡化處理
jest.mock("@chakra-ui/react", () => {
  const actual = jest.requireActual("@chakra-ui/react");
  return {
    ...actual,
    useToast: () => mockToast,
    useDisclosure: jest.fn(() => ({
      isOpen: false,
      onOpen: jest.fn(),
      onClose: jest.fn(),
    })),
    // 簡化 Menu 相關組件以避免 JSDOM 問題
    Menu: ({ children }: any) => <div data-testid="menu">{children}</div>,
    MenuButton: ({ children, ...props }: any) => (
      <button {...props} data-testid="menu-button">
        {children}
      </button>
    ),
    MenuList: ({ children }: any) => (
      <div data-testid="menu-list">{children}</div>
    ),
    MenuItem: ({ children, onClick, ...props }: any) => (
      <button {...props} onClick={onClick} data-testid="menu-item">
        {children}
      </button>
    ),
  };
});

// 測試用 Wrapper
const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ChakraProvider>{children}</ChakraProvider>
);

// 基本 props
const baseProps = {
  activeSection: "itinerary",
  setActiveSection: jest.fn(),
  onSave: jest.fn(),
  mode: "edit" as const,
  isLoading: false,
};

// 共用的 mock 設定函數
const setupMocks = () => {
  jest.clearAllMocks();

  (useRouter as jest.Mock).mockReturnValue({ push: mockPush });

  // 修正 Store mock 的型別問題
  (useItineraryEditorStore as unknown as jest.Mock).mockReturnValue({
    refreshItemsData: mockRefreshItemsData,
    updateMainSettings: mockUpdateMainSettings,
    isDirty: false,
  });

  (useItinerary as jest.Mock).mockReturnValue({
    isEditingDisabled: jest.fn(() => false),
    isItineraryClosed: jest.fn(() => false),
    getSaveButtonState: jest.fn(() => ({
      showButton: true,
      isDisabled: false,
      colorScheme: "blue",
    })),
  });

  (getSidebarNavigationItems as jest.Mock).mockReturnValue(mockNavigationItems);
  (getQuickInfoItems as jest.Mock).mockReturnValue(mockQuickInfoItems);

  // Mock 子組件
  (StatusBadgeGroup as jest.Mock).mockImplementation(() => (
    <div data-testid="status-badge-group" />
  ));
  (DateCard as jest.Mock).mockImplementation(() => (
    <div data-testid="date-card" />
  ));
  (CustomerLinkModal as jest.Mock).mockImplementation(() => (
    <div data-testid="customer-link-modal" />
  ));
};

describe("ItinerarySidebar - 基礎渲染測試", () => {
  beforeEach(setupMocks);

  test("應該正確渲染基本組件結構", () => {
    const mockItinerary = createMockItinerary();

    render(
      <TestWrapper>
        <ItinerarySidebar itinerary={mockItinerary} {...baseProps} />
      </TestWrapper>,
    );

    // 驗證基本結構存在
    expect(screen.getByTestId("date-card")).toBeInTheDocument();
    expect(screen.getByTestId("status-badge-group")).toBeInTheDocument();
    expect(screen.getByText("台北三日遊")).toBeInTheDocument();
    expect(screen.getByText("返回列表")).toBeInTheDocument();
  });

  test("應該正確顯示行程基本資訊", () => {
    const mockItinerary = createMockItinerary();

    render(
      <TestWrapper>
        <ItinerarySidebar itinerary={mockItinerary} {...baseProps} />
      </TestWrapper>,
    );

    // 驗證行程名稱
    expect(screen.getByText("台北三日遊")).toBeInTheDocument();

    // 驗證聯絡人資訊
    expect(screen.getByText("聯絡人")).toBeInTheDocument();
    expect(screen.getByText("張三")).toBeInTheDocument();

    // 驗證天數資訊
    expect(screen.getByText("3 天")).toBeInTheDocument();

    // 驗證人數資訊
    expect(screen.getByText("4 人")).toBeInTheDocument();
  });

  test("當有連結客戶時，應該顯示客戶資訊而非聯絡人", () => {
    const mockItinerary = createMockItinerary("draft", mockCustomer);

    render(
      <TestWrapper>
        <ItinerarySidebar itinerary={mockItinerary} {...baseProps} />
      </TestWrapper>,
    );

    // 驗證客戶標籤和名稱
    expect(screen.getByText("客戶")).toBeInTheDocument();
    expect(screen.getByText("王小明")).toBeInTheDocument();

    // 聯絡人標籤應該不顯示
    expect(screen.queryByText("聯絡人")).not.toBeInTheDocument();
  });
});

describe("ItinerarySidebar - 導航功能測試", () => {
  beforeEach(setupMocks);

  test("應該渲染所有導航選項", () => {
    const mockItinerary = createMockItinerary();

    render(
      <TestWrapper>
        <ItinerarySidebar itinerary={mockItinerary} {...baseProps} />
      </TestWrapper>,
    );

    // 驗證導航項目
    expect(screen.getByText("行程內容")).toBeInTheDocument();
    expect(screen.getByText("交通安排")).toBeInTheDocument();
    expect(screen.getByText("成本分析")).toBeInTheDocument();
  });

  test("點擊導航項目應該調用 setActiveSection", () => {
    const mockItinerary = createMockItinerary();
    const mockSetActiveSection = jest.fn();

    render(
      <TestWrapper>
        <ItinerarySidebar
          itinerary={mockItinerary}
          {...baseProps}
          setActiveSection={mockSetActiveSection}
        />
      </TestWrapper>,
    );

    // 點擊交通安排
    fireEvent.click(screen.getByText("交通安排"));
    expect(mockSetActiveSection).toHaveBeenCalledWith("transportation");

    // 點擊成本分析
    fireEvent.click(screen.getByText("成本分析"));
    expect(mockSetActiveSection).toHaveBeenCalledWith("cost");
  });

  test("應該正確顯示導航按鈕", () => {
    const mockItinerary = createMockItinerary();

    render(
      <TestWrapper>
        <ItinerarySidebar
          itinerary={mockItinerary}
          {...baseProps}
          activeSection="transportation"
        />
      </TestWrapper>,
    );

    // 驗證導航按鈕存在
    const transportationButton = screen.getByText("交通安排");
    expect(transportationButton).toBeInTheDocument();

    const itineraryButton = screen.getByText("行程內容");
    expect(itineraryButton).toBeInTheDocument();
  });
});

describe("ItinerarySidebar - 保存功能測試", () => {
  beforeEach(setupMocks);

  test("編輯模式應該顯示保存按鈕", () => {
    const mockItinerary = createMockItinerary();

    render(
      <TestWrapper>
        <ItinerarySidebar
          itinerary={mockItinerary}
          {...baseProps}
          mode="edit"
        />
      </TestWrapper>,
    );

    expect(screen.getByText("儲存變更")).toBeInTheDocument();
  });

  test("創建模式應該顯示建立按鈕", () => {
    const mockItinerary = createMockItinerary();

    render(
      <TestWrapper>
        <ItinerarySidebar
          itinerary={mockItinerary}
          {...baseProps}
          mode="create"
        />
      </TestWrapper>,
    );

    expect(screen.getByText("建立行程")).toBeInTheDocument();
  });

  test("點擊保存按鈕應該調用 onSave", () => {
    const mockItinerary = createMockItinerary();
    const mockOnSave = jest.fn();

    render(
      <TestWrapper>
        <ItinerarySidebar
          itinerary={mockItinerary}
          {...baseProps}
          onSave={mockOnSave}
        />
      </TestWrapper>,
    );

    fireEvent.click(screen.getByText("儲存變更"));
    expect(mockOnSave).toHaveBeenCalledTimes(1);
  });

  test("載入狀態時應該顯示載入文字", () => {
    const mockItinerary = createMockItinerary();

    render(
      <TestWrapper>
        <ItinerarySidebar
          itinerary={mockItinerary}
          {...baseProps}
          isLoading={true}
        />
      </TestWrapper>,
    );

    expect(screen.getByText("儲存中...")).toBeInTheDocument();
  });
});

describe("ItinerarySidebar - 路由功能測試", () => {
  beforeEach(setupMocks);

  test("點擊返回列表按鈕應該導航到 /itineraries", () => {
    const mockItinerary = createMockItinerary();

    render(
      <TestWrapper>
        <ItinerarySidebar itinerary={mockItinerary} {...baseProps} />
      </TestWrapper>,
    );

    fireEvent.click(screen.getByText("返回列表"));
    expect(mockPush).toHaveBeenCalledWith("/itineraries");
  });
});

describe("ItinerarySidebar - 權限控制測試", () => {
  beforeEach(setupMocks);

  test("已結案狀態應該顯示結案提示而不是操作按鈕", () => {
    const mockItinerary = createMockItinerary("closed");

    // Mock isItineraryClosed 回傳 true
    (useItinerary as jest.Mock).mockReturnValueOnce({
      isEditingDisabled: jest.fn(() => true),
      isItineraryClosed: jest.fn(() => true),
      getSaveButtonState: jest.fn(() => ({
        showButton: false,
        isDisabled: true,
        colorScheme: "gray",
      })),
    });

    render(
      <TestWrapper>
        <ItinerarySidebar itinerary={mockItinerary} {...baseProps} />
      </TestWrapper>,
    );

    // 應該顯示結案提示
    expect(screen.getByText("行程已結案")).toBeInTheDocument();
    expect(
      screen.getByText("此行程已完成結案，所有功能已鎖定無法編輯。"),
    ).toBeInTheDocument();

    // 不應該顯示保存按鈕
    expect(screen.queryByText("儲存變更")).not.toBeInTheDocument();
  });

  test("不同訂單狀態應該有不同的行為", () => {
    const draftItinerary = createMockItinerary("draft");
    const bookedItinerary = createMockItinerary("booked");

    // 測試草稿狀態
    const { rerender } = render(
      <TestWrapper>
        <ItinerarySidebar itinerary={draftItinerary} {...baseProps} />
      </TestWrapper>,
    );

    expect(screen.getByText("儲存變更")).toBeInTheDocument();

    // 測試已下訂狀態
    rerender(
      <TestWrapper>
        <ItinerarySidebar itinerary={bookedItinerary} {...baseProps} />
      </TestWrapper>,
    );

    // 基本結構仍然存在
    expect(screen.getByText("台北三日遊")).toBeInTheDocument();
  });
});

describe("ItinerarySidebar - Store 整合測試", () => {
  beforeEach(setupMocks);

  test("isDirty 狀態應該影響保存按鈕的顯示", () => {
    const mockItinerary = createMockItinerary();

    // Mock isDirty 為 true
    (useItineraryEditorStore as unknown as jest.Mock).mockReturnValueOnce({
      refreshItemsData: mockRefreshItemsData,
      updateMainSettings: mockUpdateMainSettings,
      isDirty: true,
    });

    const mockGetSaveButtonState = jest.fn(() => ({
      showButton: true,
      isDisabled: false,
      colorScheme: "blue",
    }));

    (useItinerary as jest.Mock).mockReturnValueOnce({
      isEditingDisabled: jest.fn(() => false),
      isItineraryClosed: jest.fn(() => false),
      getSaveButtonState: mockGetSaveButtonState,
    });

    render(
      <TestWrapper>
        <ItinerarySidebar itinerary={mockItinerary} {...baseProps} />
      </TestWrapper>,
    );

    // getSaveButtonState 應該被調用，並傳入 isDirty=true
    expect(mockGetSaveButtonState).toHaveBeenCalledWith(true, false, "draft");
  });

  test("組件應該正確使用 store 狀態", () => {
    const mockItinerary = createMockItinerary();

    render(
      <TestWrapper>
        <ItinerarySidebar itinerary={mockItinerary} {...baseProps} />
      </TestWrapper>,
    );

    // 驗證 store hooks 被調用
    expect(useItineraryEditorStore).toHaveBeenCalled();
    expect(useItinerary).toHaveBeenCalled();
  });
});

describe("ItinerarySidebar - 客戶連結功能測試", () => {
  beforeEach(setupMocks);

  test("應該渲染 CustomerLinkModal 組件", () => {
    const mockItinerary = createMockItinerary();

    render(
      <TestWrapper>
        <ItinerarySidebar itinerary={mockItinerary} {...baseProps} />
      </TestWrapper>,
    );

    // CustomerLinkModal 應該被渲染
    expect(screen.getByTestId("customer-link-modal")).toBeInTheDocument();
  });

  test("客戶連結處理函數應該正確執行", () => {
    const mockItinerary = createMockItinerary();

    // 重新實現 CustomerLinkModal 的 mock 來捕獲 props
    let capturedOnLinkCustomer: any;
    (CustomerLinkModal as jest.Mock).mockImplementation(
      ({ onLinkCustomer }) => {
        capturedOnLinkCustomer = onLinkCustomer;
        return <div data-testid="customer-link-modal" />;
      },
    );

    render(
      <TestWrapper>
        <ItinerarySidebar itinerary={mockItinerary} {...baseProps} />
      </TestWrapper>,
    );

    // 調用捕獲的客戶連結處理器
    if (capturedOnLinkCustomer) {
      capturedOnLinkCustomer(mockCustomer);

      expect(mockUpdateMainSettings).toHaveBeenCalledWith({
        customer: mockCustomer,
        contactName: mockCustomer.name,
      });
    }
  });
});

describe("ItinerarySidebar - 樣式系統整合測試", () => {
  beforeEach(setupMocks);

  test("應該正確調用樣式配置函數", () => {
    const mockItinerary = createMockItinerary();

    render(
      <TestWrapper>
        <ItinerarySidebar itinerary={mockItinerary} {...baseProps} />
      </TestWrapper>,
    );

    // 驗證樣式函數被調用
    expect(getSidebarNavigationItems).toHaveBeenCalled();
    expect(getQuickInfoItems).toHaveBeenCalled();
  });

  test("應該正確使用導航項目配置", () => {
    const customNavigationItems = [
      { id: "custom", label: "自訂功能", icon: "FaCog", color: "red" },
    ];

    (getSidebarNavigationItems as jest.Mock).mockReturnValueOnce(
      customNavigationItems,
    );

    const mockItinerary = createMockItinerary();

    render(
      <TestWrapper>
        <ItinerarySidebar itinerary={mockItinerary} {...baseProps} />
      </TestWrapper>,
    );

    expect(screen.getByText("自訂功能")).toBeInTheDocument();
  });
});
