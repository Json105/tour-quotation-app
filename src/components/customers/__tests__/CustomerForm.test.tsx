import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ChakraProvider } from "@chakra-ui/react";
import { jest } from "@jest/globals";
import { CustomerForm } from "../CustomerForm";
import { Customer } from "@/types/models/customer";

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
    ],
    meta: {
      total: 1,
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

describe("CustomerForm", () => {
  const mockOnClose = jest.fn();
  const mockOnSubmit = jest.fn();

  const mockCustomer: Customer = {
    id: "1",
    documentId: "customer-1",
    name: "測試客戶",
    mobile: "0912345678",
    createdAt: "2024-01-01T00:00:00.000Z",
    updatedAt: "2024-01-01T00:00:00.000Z",
    itineraries: [
      {
        id: "1",
        documentId: "itinerary-1",
        name: "日本東京 5 日遊",
        departureDate: "2024-12-01",
      },
    ],
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockOnSubmit.mockResolvedValue(undefined);
  });

  describe("新增客戶模式", () => {
    it("顯示新增客戶標題", () => {
      renderWithProviders(
        <CustomerForm
          isOpen={true}
          onClose={mockOnClose}
          onSubmit={mockOnSubmit}
        />,
      );

      expect(screen.getByRole("dialog")).toHaveTextContent("新增客戶");
    });

    it("顯示所有必要欄位", () => {
      renderWithProviders(
        <CustomerForm
          isOpen={true}
          onClose={mockOnClose}
          onSubmit={mockOnSubmit}
        />,
      );

      expect(screen.getByLabelText("客戶名稱")).toBeInTheDocument();
      expect(screen.getByLabelText("聯絡電話")).toBeInTheDocument();
      expect(screen.getByText("現有行程")).toBeInTheDocument();
    });

    it("顯示尚未選擇任何行程的提示", () => {
      renderWithProviders(
        <CustomerForm
          isOpen={true}
          onClose={mockOnClose}
          onSubmit={mockOnSubmit}
        />,
      );

      expect(screen.getByText("尚未選擇任何行程")).toBeInTheDocument();
    });

    it("可以填寫客戶資料並提交", async () => {
      const user = userEvent.setup();

      renderWithProviders(
        <CustomerForm
          isOpen={true}
          onClose={mockOnClose}
          onSubmit={mockOnSubmit}
        />,
      );

      // 填寫客戶名稱
      const nameInput = screen.getByLabelText("客戶名稱");
      await user.type(nameInput, "新客戶");

      // 填寫聯絡電話
      const mobileInput = screen.getByLabelText("聯絡電話");
      await user.type(mobileInput, "0987654321");

      // 提交表單
      const submitButton = screen.getByRole("button", { name: "新增客戶" });
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalledWith({
          name: "新客戶",
          mobile: "0987654321",
          itineraries: [],
        });
      });
    });

    it("可以選擇行程並提交", async () => {
      const user = userEvent.setup();

      renderWithProviders(
        <CustomerForm
          isOpen={true}
          onClose={mockOnClose}
          onSubmit={mockOnSubmit}
        />,
      );

      // 填寫客戶名稱
      const nameInput = screen.getByLabelText("客戶名稱");
      await user.type(nameInput, "新客戶");

      // 填寫聯絡電話
      const mobileInput = screen.getByLabelText("聯絡電話");
      await user.type(mobileInput, "0987654321");

      // 點擊新增行程
      const addItineraryButton = screen.getByRole("button", {
        name: "新增行程",
      });
      await user.click(addItineraryButton);

      // 等待搜尋對話框開啟
      await waitFor(() => {
        expect(screen.getByText("選擇現有行程")).toBeInTheDocument();
      });

      // 選擇行程
      await waitFor(() => {
        const itineraryCard = screen.getByText("日本東京 5 日遊");
        expect(itineraryCard).toBeInTheDocument();
      });

      const itineraryCard = screen.getByText("日本東京 5 日遊");
      await user.click(itineraryCard);

      // 關閉對話框
      const completeButton = screen.getByRole("button", { name: "完成選擇" });
      await user.click(completeButton);

      // 提交表單
      const submitButton = screen.getByRole("button", { name: "新增客戶" });
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalledWith({
          name: "新客戶",
          mobile: "0987654321",
          itineraries: ["1"],
        });
      });
    });
  });

  describe("編輯客戶模式", () => {
    it("顯示編輯客戶標題", () => {
      renderWithProviders(
        <CustomerForm
          isOpen={true}
          onClose={mockOnClose}
          onSubmit={mockOnSubmit}
          customer={mockCustomer}
        />,
      );

      expect(screen.getByRole("dialog")).toHaveTextContent("編輯客戶");
    });

    it("預填客戶資料", async () => {
      renderWithProviders(
        <CustomerForm
          isOpen={true}
          onClose={mockOnClose}
          onSubmit={mockOnSubmit}
          customer={mockCustomer}
        />,
      );

      await waitFor(() => {
        const nameInput = screen.getByDisplayValue("測試客戶");
        const mobileInput = screen.getByDisplayValue("0912345678");

        expect(nameInput).toBeInTheDocument();
        expect(mobileInput).toBeInTheDocument();
      });
    });

    it("顯示客戶現有的行程", async () => {
      renderWithProviders(
        <CustomerForm
          isOpen={true}
          onClose={mockOnClose}
          onSubmit={mockOnSubmit}
          customer={mockCustomer}
        />,
      );

      await waitFor(() => {
        expect(screen.getByText("日本東京 5 日遊")).toBeInTheDocument();
      });
    });

    it("可以移除現有行程", async () => {
      const user = userEvent.setup();

      renderWithProviders(
        <CustomerForm
          isOpen={true}
          onClose={mockOnClose}
          onSubmit={mockOnSubmit}
          customer={mockCustomer}
        />,
      );

      // 等待行程標籤載入
      await waitFor(() => {
        expect(screen.getByText("日本東京 5 日遊")).toBeInTheDocument();
      });

      // 點擊移除按鈕 (Chakra UI TagCloseButton)
      const removeButton = screen.getByRole("button", { name: "移除行程" });
      await user.click(removeButton);

      // 提交表單
      const submitButton = screen.getByRole("button", { name: "儲存變更" });
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalledWith({
          name: "測試客戶",
          mobile: "0912345678",
          itineraries: [],
        });
      });
    });
  });

  describe("表單驗證", () => {
    it("客戶名稱為必填", async () => {
      const user = userEvent.setup();

      renderWithProviders(
        <CustomerForm
          isOpen={true}
          onClose={mockOnClose}
          onSubmit={mockOnSubmit}
        />,
      );

      // 只填寫聯絡電話
      const mobileInput = screen.getByLabelText("聯絡電話");
      await user.type(mobileInput, "0987654321");

      // 提交表單
      const submitButton = screen.getByRole("button", { name: "新增客戶" });
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText("客戶名稱為必填欄位")).toBeInTheDocument();
      });

      expect(mockOnSubmit).not.toHaveBeenCalled();
    });

    it("聯絡電話為必填", async () => {
      const user = userEvent.setup();

      renderWithProviders(
        <CustomerForm
          isOpen={true}
          onClose={mockOnClose}
          onSubmit={mockOnSubmit}
        />,
      );

      // 只填寫客戶名稱
      const nameInput = screen.getByLabelText("客戶名稱");
      await user.type(nameInput, "測試客戶");

      // 提交表單
      const submitButton = screen.getByRole("button", { name: "新增客戶" });
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText("聯絡電話為必填欄位")).toBeInTheDocument();
      });

      expect(mockOnSubmit).not.toHaveBeenCalled();
    });
  });
});
