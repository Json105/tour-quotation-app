import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ChakraProvider } from "@chakra-ui/react";
import { jest } from "@jest/globals";
import { ItinerarySearchSelect } from "../ItinerarySearchSelect";

// Mock js-cookie
jest.mock("js-cookie", () => ({
  get: jest.fn(() => "mock-token"),
}));

// Mock SWR
const mockSWRData = {
  data: {
    data: [
      {
        id: "1",
        documentId: "itinerary-1",
        name: "日本東京 5 日遊",
        departureDate: "2024-12-01",
        duration: 5,
        numberOfTravelers: 4,
      },
      {
        id: "2",
        documentId: "itinerary-2",
        name: "日本大阪 3 日遊",
        departureDate: "2024-12-15",
        duration: 3,
        numberOfTravelers: 2,
      },
    ],
    meta: {
      total: 2,
      pageCount: 1,
    },
  },
  error: null,
  isValidating: false,
};

jest.mock("swr", () => ({
  __esModule: true,
  default: jest.fn(() => mockSWRData),
}));

// 測試工具函數
const renderWithProviders = (ui: React.ReactElement) => {
  return render(<ChakraProvider>{ui}</ChakraProvider>);
};

describe("ItinerarySearchSelect", () => {
  const mockSelectedItineraries = [
    {
      id: "1",
      documentId: "itinerary-1",
      name: "日本東京 5 日遊",
      departureDate: "2024-12-01",
    },
  ];

  const mockOnItinerariesChange = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("顯示現有行程欄位標籤", () => {
    renderWithProviders(
      <ItinerarySearchSelect
        selectedItineraries={[]}
        onItinerariesChange={mockOnItinerariesChange}
      />,
    );

    expect(screen.getByText("現有行程")).toBeInTheDocument();
  });

  it("當沒有選擇行程時顯示提示訊息", () => {
    renderWithProviders(
      <ItinerarySearchSelect
        selectedItineraries={[]}
        onItinerariesChange={mockOnItinerariesChange}
      />,
    );

    expect(screen.getByText("尚未選擇任何行程")).toBeInTheDocument();
  });

  it("顯示已選擇的行程為 Tag", () => {
    renderWithProviders(
      <ItinerarySearchSelect
        selectedItineraries={mockSelectedItineraries}
        onItinerariesChange={mockOnItinerariesChange}
      />,
    );

    expect(screen.getByText("日本東京 5 日遊")).toBeInTheDocument();
  });

  it("可以移除已選擇的行程", async () => {
    const user = userEvent.setup();

    renderWithProviders(
      <ItinerarySearchSelect
        selectedItineraries={mockSelectedItineraries}
        onItinerariesChange={mockOnItinerariesChange}
      />,
    );

    // 點擊 Tag 的關閉按鈕
    const closeButton = screen.getByRole("button", { name: "移除行程" });
    await user.click(closeButton);

    expect(mockOnItinerariesChange).toHaveBeenCalledWith([]);
  });

  it("點擊新增行程按鈕開啟搜尋對話框", async () => {
    const user = userEvent.setup();

    renderWithProviders(
      <ItinerarySearchSelect
        selectedItineraries={[]}
        onItinerariesChange={mockOnItinerariesChange}
      />,
    );

    const addButton = screen.getByText("新增行程");
    await user.click(addButton);

    await waitFor(() => {
      expect(screen.getByText("選擇現有行程")).toBeInTheDocument();
    });
  });

  it("在搜尋對話框中顯示行程列表", async () => {
    const user = userEvent.setup();

    renderWithProviders(
      <ItinerarySearchSelect
        selectedItineraries={[]}
        onItinerariesChange={mockOnItinerariesChange}
      />,
    );

    const addButton = screen.getByText("新增行程");
    await user.click(addButton);

    await waitFor(() => {
      expect(screen.getByText("日本東京 5 日遊")).toBeInTheDocument();
      expect(screen.getByText("日本大阪 3 日遊")).toBeInTheDocument();
    });
  });

  it("可以搜尋行程", async () => {
    const user = userEvent.setup();

    renderWithProviders(
      <ItinerarySearchSelect
        selectedItineraries={[]}
        onItinerariesChange={mockOnItinerariesChange}
      />,
    );

    const addButton = screen.getByText("新增行程");
    await user.click(addButton);

    await waitFor(() => {
      const searchInput =
        screen.getByPlaceholderText("搜尋行程名稱或聯絡人...");
      expect(searchInput).toBeInTheDocument();
    });
  });

  it("顯示錯誤訊息", () => {
    renderWithProviders(
      <ItinerarySearchSelect
        selectedItineraries={[]}
        onItinerariesChange={mockOnItinerariesChange}
        isInvalid={true}
        errorMessage="請選擇至少一個行程"
      />,
    );

    expect(screen.getByText("請選擇至少一個行程")).toBeInTheDocument();
  });

  it("顯示行程的詳細資訊", async () => {
    const user = userEvent.setup();

    renderWithProviders(
      <ItinerarySearchSelect
        selectedItineraries={[]}
        onItinerariesChange={mockOnItinerariesChange}
      />,
    );

    const addButton = screen.getByText("新增行程");
    await user.click(addButton);

    await waitFor(() => {
      expect(screen.getByText("5 天")).toBeInTheDocument();
      expect(screen.getByText("4 人")).toBeInTheDocument();
      expect(screen.getByText("3 天")).toBeInTheDocument();
      expect(screen.getByText("2 人")).toBeInTheDocument();
    });
  });

  it("顯示已選擇行程的勾選狀態", async () => {
    const user = userEvent.setup();

    renderWithProviders(
      <ItinerarySearchSelect
        selectedItineraries={mockSelectedItineraries}
        onItinerariesChange={mockOnItinerariesChange}
      />,
    );

    const addButton = screen.getByText("新增行程");
    await user.click(addButton);

    await waitFor(() => {
      // 已選擇的行程應該顯示「已選擇」badge
      expect(screen.getByText("已選擇")).toBeInTheDocument();
      // 應該顯示勾選標記
      expect(screen.getByText("✓")).toBeInTheDocument();
    });
  });

  it("點擊完成選擇按鈕套用暫時選擇", async () => {
    const user = userEvent.setup();

    renderWithProviders(
      <ItinerarySearchSelect
        selectedItineraries={[]}
        onItinerariesChange={mockOnItinerariesChange}
      />,
    );

    const addButton = screen.getByText("新增行程");
    await user.click(addButton);

    await waitFor(() => {
      expect(screen.getByText("日本東京 5 日遊")).toBeInTheDocument();
    });

    // 點擊行程卡片進行選擇
    const itineraryCard = screen.getByText("日本東京 5 日遊");
    await user.click(itineraryCard);

    // 點擊完成選擇按鈕
    const confirmButton = screen.getByText("完成選擇");
    await user.click(confirmButton);

    // 驗證回調函數被調用，包含選擇的行程
    expect(mockOnItinerariesChange).toHaveBeenCalledWith([
      expect.objectContaining({
        id: "1",
        name: "日本東京 5 日遊",
      }),
    ]);
  });

  it("點擊取消按鈕不套用暫時選擇", async () => {
    const user = userEvent.setup();

    renderWithProviders(
      <ItinerarySearchSelect
        selectedItineraries={[]}
        onItinerariesChange={mockOnItinerariesChange}
      />,
    );

    const addButton = screen.getByText("新增行程");
    await user.click(addButton);

    await waitFor(() => {
      expect(screen.getByText("日本東京 5 日遊")).toBeInTheDocument();
    });

    // 點擊行程卡片進行選擇
    const itineraryCard = screen.getByText("日本東京 5 日遊");
    await user.click(itineraryCard);

    // 點擊取消按鈕
    const cancelButton = screen.getByText("取消");
    await user.click(cancelButton);

    // 驗證回調函數沒有被調用
    expect(mockOnItinerariesChange).not.toHaveBeenCalled();
  });
});
