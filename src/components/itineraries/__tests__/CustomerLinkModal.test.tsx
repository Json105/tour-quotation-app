// CustomerLinkModal 元件功能測試
import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { ChakraProvider } from "@chakra-ui/react";
import CustomerLinkModal from "../CustomerLinkModal";
import { Customer, CustomerFormData } from "@/types/models/customer";

// Mock 外部依賴
jest.mock("swr");
jest.mock("js-cookie");
jest.mock("@/services/strapi/customer");
jest.mock("@/components/customers/CustomerForm");

import useSWR from "swr";
import Cookies from "js-cookie";
import * as customerService from "@/services/strapi/customer";
import { CustomerForm } from "@/components/customers/CustomerForm";

// Mock 實現
const mockUseSWR = useSWR as jest.MockedFunction<typeof useSWR>;
const mockCustomerService = customerService as jest.Mocked<
  typeof customerService
>;

// 測試數據
const mockCustomers: Customer[] = [
  {
    id: "customer-1",
    documentId: "doc-customer-1",
    name: "王小明",
    mobile: "0912345678",
    address: "台北市信義區",
    notes: "VIP客戶",
    createdAt: "2025-01-01T00:00:00Z",
    updatedAt: "2025-01-01T00:00:00Z",
    publishedAt: "2025-01-01T00:00:00Z",
  },
  {
    id: "customer-2",
    documentId: "doc-customer-2",
    name: "李美麗",
    mobile: "0987654321",
    address: "高雄市左營區",
    createdAt: "2025-01-01T00:00:00Z",
    updatedAt: "2025-01-01T00:00:00Z",
    publishedAt: "2025-01-01T00:00:00Z",
  },
];

const mockCurrentCustomer: Customer = {
  id: "current-customer",
  documentId: "doc-current-customer",
  name: "陳大華",
  mobile: "0955555555",
  address: "台中市西屯區",
  createdAt: "2025-01-01T00:00:00Z",
  updatedAt: "2025-01-01T00:00:00Z",
  publishedAt: "2025-01-01T00:00:00Z",
};

// Toast mock
const mockToast = jest.fn();
jest.mock("@chakra-ui/react", () => ({
  ...jest.requireActual("@chakra-ui/react"),
  useToast: () => mockToast,
}));

// 測試用 Wrapper
const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ChakraProvider>{children}</ChakraProvider>
);

// 基本 props
const baseProps = {
  isOpen: true,
  onClose: jest.fn(),
  onLinkCustomer: jest.fn(),
  onUnlinkCustomer: jest.fn(),
};

describe("CustomerLinkModal - 客戶連結功能測試", () => {
  beforeEach(() => {
    // 重置所有 mocks
    jest.clearAllMocks();

    // 默認 Cookie mock
    (Cookies.get as jest.Mock).mockReturnValue("mock-auth-token");

    // 默認 SWR mock
    mockUseSWR.mockReturnValue({
      data: { data: [] },
      error: null,
      isLoading: false,
      mutate: jest.fn(),
      isValidating: false,
    });

    // 默認 CustomerForm mock
    (CustomerForm as jest.Mock).mockImplementation(
      ({
        isOpen,
        onClose,
        onSubmit,
      }: {
        isOpen: boolean;
        onClose: () => void;
        onSubmit: (data: CustomerFormData) => void;
      }) =>
        isOpen ? (
          <div data-testid="customer-form-modal">
            <button
              onClick={() =>
                onSubmit({
                  name: "新客戶",
                  mobile: "0911111111",
                  address: "新地址",
                })
              }
            >
              提交新客戶
            </button>
            <button onClick={onClose}>關閉表單</button>
          </div>
        ) : null,
    );
  });

  describe("基本渲染功能", () => {
    it("Modal 開啟時正確渲染", () => {
      render(
        <TestWrapper>
          <CustomerLinkModal {...baseProps} />
        </TestWrapper>,
      );

      expect(screen.getByText("客戶連結管理")).toBeInTheDocument();
      expect(screen.getByText("搜尋現有客戶")).toBeInTheDocument();
      expect(screen.getByRole("tab", { name: /新建客戶/ })).toBeInTheDocument();
      expect(
        screen.getByPlaceholderText("輸入客戶名稱或電話搜尋..."),
      ).toBeInTheDocument();
    });

    it("Modal 關閉時不渲染", () => {
      render(
        <TestWrapper>
          <CustomerLinkModal {...baseProps} isOpen={false} />
        </TestWrapper>,
      );

      expect(screen.queryByText("客戶連結管理")).not.toBeInTheDocument();
    });

    it("顯示目前連結的客戶資訊", () => {
      render(
        <TestWrapper>
          <CustomerLinkModal
            {...baseProps}
            currentCustomer={mockCurrentCustomer}
          />
        </TestWrapper>,
      );

      expect(screen.getByText("目前已連結客戶")).toBeInTheDocument();
      expect(screen.getByText("陳大華")).toBeInTheDocument();
    });
  });

  describe("搜尋功能測試", () => {
    it("輸入搜尋關鍵字並點擊搜尋", async () => {
      mockUseSWR.mockReturnValue({
        data: { data: mockCustomers },
        error: null,
        isLoading: false,
        mutate: jest.fn(),
        isValidating: false,
      });

      render(
        <TestWrapper>
          <CustomerLinkModal {...baseProps} />
        </TestWrapper>,
      );

      const searchInput =
        screen.getByPlaceholderText("輸入客戶名稱或電話搜尋...");
      const searchButton = screen.getByText("搜尋");

      // 輸入搜尋關鍵字
      fireEvent.change(searchInput, { target: { value: "王小明" } });
      expect(searchInput).toHaveValue("王小明");

      // 點擊搜尋按鈕
      fireEvent.click(searchButton);

      // 等待搜尋結果顯示
      await waitFor(() => {
        expect(screen.getByText("王小明")).toBeInTheDocument();
        expect(screen.getByText("李美麗")).toBeInTheDocument();
      });
    });

    it("按 Enter 鍵觸發搜尋", async () => {
      mockUseSWR.mockReturnValue({
        data: { data: mockCustomers },
        error: null,
        isLoading: false,
        mutate: jest.fn(),
        isValidating: false,
      });

      render(
        <TestWrapper>
          <CustomerLinkModal {...baseProps} />
        </TestWrapper>,
      );

      const searchInput =
        screen.getByPlaceholderText("輸入客戶名稱或電話搜尋...");

      // 輸入搜尋關鍵字並按 Enter
      fireEvent.change(searchInput, { target: { value: "李美麗" } });
      fireEvent.keyDown(searchInput, { key: "Enter" });

      // 等待搜尋結果顯示
      await waitFor(() => {
        expect(screen.getByText("李美麗")).toBeInTheDocument();
      });
    });

    it("空白搜尋關鍵字禁用搜尋按鈕", () => {
      render(
        <TestWrapper>
          <CustomerLinkModal {...baseProps} />
        </TestWrapper>,
      );

      const searchButton = screen.getByText("搜尋");
      expect(searchButton).toBeDisabled();
    });

    it("顯示載入狀態", () => {
      mockUseSWR.mockReturnValue({
        data: null,
        error: null,
        isLoading: true,
        mutate: jest.fn(),
        isValidating: false,
      });

      render(
        <TestWrapper>
          <CustomerLinkModal {...baseProps} />
        </TestWrapper>,
      );

      const searchInput =
        screen.getByPlaceholderText("輸入客戶名稱或電話搜尋...");
      fireEvent.change(searchInput, { target: { value: "test" } });
      fireEvent.keyDown(searchInput, { key: "Enter" });

      expect(screen.getByText("搜尋中...")).toBeInTheDocument();
    });

    it("顯示搜尋錯誤訊息", () => {
      mockUseSWR.mockReturnValue({
        data: null,
        error: new Error("網路連線異常，請稍後再試"),
        isLoading: false,
        mutate: jest.fn(),
        isValidating: false,
      });

      render(
        <TestWrapper>
          <CustomerLinkModal {...baseProps} />
        </TestWrapper>,
      );

      const searchInput =
        screen.getByPlaceholderText("輸入客戶名稱或電話搜尋...");
      fireEvent.change(searchInput, { target: { value: "test" } });
      fireEvent.keyDown(searchInput, { key: "Enter" });

      // 檢查錯誤狀態的 Alert
      const alerts = screen.getAllByRole("alert");
      const errorAlert = alerts.find(
        (alert) => alert.getAttribute("data-status") === "error",
      );
      expect(errorAlert).toBeInTheDocument();
      expect(screen.getByText("搜尋失敗")).toBeInTheDocument();
      expect(screen.getByText("網路連線異常，請稍後再試")).toBeInTheDocument();
    });

    it("顯示無搜尋結果訊息", () => {
      mockUseSWR.mockReturnValue({
        data: { data: [] },
        error: null,
        isLoading: false,
        mutate: jest.fn(),
        isValidating: false,
      });

      render(
        <TestWrapper>
          <CustomerLinkModal {...baseProps} />
        </TestWrapper>,
      );

      const searchInput =
        screen.getByPlaceholderText("輸入客戶名稱或電話搜尋...");
      fireEvent.change(searchInput, { target: { value: "不存在的客戶" } });
      fireEvent.keyDown(searchInput, { key: "Enter" });

      expect(screen.getByText("未找到客戶")).toBeInTheDocument();
      expect(
        screen.getByText(/沒有找到符合「不存在的客戶」的客戶/),
      ).toBeInTheDocument();
    });
  });

  describe("客戶選擇功能測試", () => {
    beforeEach(() => {
      mockUseSWR.mockReturnValue({
        data: { data: mockCustomers },
        error: null,
        isLoading: false,
        mutate: jest.fn(),
        isValidating: false,
      });
    });

    it("選擇客戶功能", async () => {
      render(
        <TestWrapper>
          <CustomerLinkModal {...baseProps} />
        </TestWrapper>,
      );

      // 先觸發搜尋
      const searchInput =
        screen.getByPlaceholderText("輸入客戶名稱或電話搜尋...");
      fireEvent.change(searchInput, { target: { value: "王小明" } });
      fireEvent.keyDown(searchInput, { key: "Enter" });

      // 等待搜尋結果顯示
      await waitFor(() => {
        expect(screen.getByText("王小明")).toBeInTheDocument();
      });

      // 點擊選擇客戶按鈕
      const selectButtons = screen.getAllByText("選擇");
      fireEvent.click(selectButtons[0]);

      // 確認按鈕狀態改變
      expect(screen.getByText("取消選擇")).toBeInTheDocument();
      expect(screen.getByText("連結客戶")).toBeInTheDocument();
    });

    it("取消選擇客戶功能", async () => {
      render(
        <TestWrapper>
          <CustomerLinkModal {...baseProps} />
        </TestWrapper>,
      );

      // 先觸發搜尋並選擇客戶
      const searchInput =
        screen.getByPlaceholderText("輸入客戶名稱或電話搜尋...");
      fireEvent.change(searchInput, { target: { value: "王小明" } });
      fireEvent.keyDown(searchInput, { key: "Enter" });

      await waitFor(() => {
        expect(screen.getByText("王小明")).toBeInTheDocument();
      });

      // 選擇客戶
      const selectButtons = screen.getAllByText("選擇");
      fireEvent.click(selectButtons[0]);

      // 取消選擇
      const cancelButton = screen.getByText("取消選擇");
      fireEvent.click(cancelButton);

      expect(screen.queryByText("連結客戶")).not.toBeInTheDocument();
    });

    it("連結選中的客戶", async () => {
      const mockOnLinkCustomer = jest.fn();
      const mockOnClose = jest.fn();

      render(
        <TestWrapper>
          <CustomerLinkModal
            {...baseProps}
            onLinkCustomer={mockOnLinkCustomer}
            onClose={mockOnClose}
          />
        </TestWrapper>,
      );

      // 搜尋並選擇客戶
      const searchInput =
        screen.getByPlaceholderText("輸入客戶名稱或電話搜尋...");
      fireEvent.change(searchInput, { target: { value: "王小明" } });
      fireEvent.keyDown(searchInput, { key: "Enter" });

      await waitFor(() => {
        expect(screen.getByText("王小明")).toBeInTheDocument();
      });

      // 選擇客戶
      const selectButtons = screen.getAllByText("選擇");
      fireEvent.click(selectButtons[0]);

      // 連結客戶
      const linkButton = screen.getByText("連結客戶");
      fireEvent.click(linkButton);

      expect(mockOnLinkCustomer).toHaveBeenCalledWith(mockCustomers[0]);
      expect(mockOnClose).toHaveBeenCalled();
    });

    it("顯示目前連結客戶的標示", async () => {
      mockUseSWR.mockReturnValue({
        data: { data: [mockCurrentCustomer, ...mockCustomers] },
        error: null,
        isLoading: false,
        mutate: jest.fn(),
        isValidating: false,
      });

      render(
        <TestWrapper>
          <CustomerLinkModal
            {...baseProps}
            currentCustomer={mockCurrentCustomer}
          />
        </TestWrapper>,
      );

      // 搜尋
      const searchInput =
        screen.getByPlaceholderText("輸入客戶名稱或電話搜尋...");
      fireEvent.change(searchInput, { target: { value: "陳大華" } });
      fireEvent.keyDown(searchInput, { key: "Enter" });

      await waitFor(() => {
        expect(screen.getByText("目前連結")).toBeInTheDocument();
      });
    });
  });

  describe("取消連結功能測試", () => {
    it("取消連結目前客戶", () => {
      const mockOnUnlinkCustomer = jest.fn();
      const mockOnClose = jest.fn();

      render(
        <TestWrapper>
          <CustomerLinkModal
            {...baseProps}
            currentCustomer={mockCurrentCustomer}
            onUnlinkCustomer={mockOnUnlinkCustomer}
            onClose={mockOnClose}
          />
        </TestWrapper>,
      );

      // 點擊取消連結按鈕
      const unlinkButton = screen.getByLabelText("取消連結");
      fireEvent.click(unlinkButton);

      expect(mockOnUnlinkCustomer).toHaveBeenCalled();
      expect(mockOnClose).toHaveBeenCalled();
    });
  });

  describe("新建客戶功能測試", () => {
    it("切換到新建客戶 Tab", () => {
      render(
        <TestWrapper>
          <CustomerLinkModal {...baseProps} />
        </TestWrapper>,
      );

      // 點擊新建客戶 Tab
      const newCustomerTab = screen.getByRole("tab", { name: /新建客戶/ });
      fireEvent.click(newCustomerTab);

      expect(
        screen.getByText("新建的客戶將自動選擇並可立即連結到此行程。"),
      ).toBeInTheDocument();
      expect(screen.getByText("開始新建客戶")).toBeInTheDocument();
    });

    it("開啟新建客戶表單", () => {
      render(
        <TestWrapper>
          <CustomerLinkModal {...baseProps} />
        </TestWrapper>,
      );

      // 切換到新建客戶 Tab
      const newCustomerTab = screen.getByRole("tab", { name: /新建客戶/ });
      fireEvent.click(newCustomerTab);

      // 點擊開始新建客戶按鈕
      const startCreateButton = screen.getByText("開始新建客戶");
      fireEvent.click(startCreateButton);

      expect(screen.getByTestId("customer-form-modal")).toBeInTheDocument();
    });

    it("成功新建客戶並自動連結", async () => {
      const mockOnLinkCustomer = jest.fn();
      const mockOnClose = jest.fn();
      const mockMutate = jest.fn();

      mockUseSWR.mockReturnValue({
        data: { data: [] },
        error: null,
        isLoading: false,
        mutate: mockMutate,
        isValidating: false,
      });

      const newCustomer: Customer = {
        id: "new-customer",
        documentId: "doc-new-customer",
        name: "新客戶",
        mobile: "0911111111",
        address: "新地址",
        createdAt: "2025-01-01T00:00:00Z",
        updatedAt: "2025-01-01T00:00:00Z",
        publishedAt: "2025-01-01T00:00:00Z",
      };

      mockCustomerService.createCustomer.mockResolvedValue(newCustomer);

      render(
        <TestWrapper>
          <CustomerLinkModal
            {...baseProps}
            onLinkCustomer={mockOnLinkCustomer}
            onClose={mockOnClose}
          />
        </TestWrapper>,
      );

      // 切換到新建客戶 Tab 並開啟表單
      const newCustomerTab = screen.getByRole("tab", { name: /新建客戶/ });
      fireEvent.click(newCustomerTab);

      const startCreateButton = screen.getByText("開始新建客戶");
      fireEvent.click(startCreateButton);

      // 提交新客戶表單
      const submitButton = screen.getByText("提交新客戶");
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockCustomerService.createCustomer).toHaveBeenCalledWith(
          "mock-auth-token",
          {
            name: "新客戶",
            mobile: "0911111111",
            address: "新地址",
          },
        );
        expect(mockMutate).toHaveBeenCalled();
        expect(mockOnLinkCustomer).toHaveBeenCalledWith(newCustomer);
        expect(mockOnClose).toHaveBeenCalled();
        expect(mockToast).toHaveBeenCalledWith({
          title: "客戶新增成功",
          description: "已成功新增客戶「新客戶」",
          status: "success",
          duration: 3000,
          isClosable: true,
        });
      });
    });

    it("新建客戶失敗時顯示錯誤訊息", async () => {
      const mockMutate = jest.fn();

      mockUseSWR.mockReturnValue({
        data: { data: [] },
        error: null,
        isLoading: false,
        mutate: mockMutate,
        isValidating: false,
      });

      mockCustomerService.createCustomer.mockRejectedValue(
        new Error("新增失敗"),
      );

      render(
        <TestWrapper>
          <CustomerLinkModal {...baseProps} />
        </TestWrapper>,
      );

      // 切換到新建客戶 Tab 並開啟表單
      const newCustomerTab = screen.getByRole("tab", { name: /新建客戶/ });
      fireEvent.click(newCustomerTab);

      const startCreateButton = screen.getByText("開始新建客戶");
      fireEvent.click(startCreateButton);

      // 提交新客戶表單
      const submitButton = screen.getByText("提交新客戶");
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockToast).toHaveBeenCalledWith({
          title: "客戶新增失敗",
          description: "新增失敗",
          status: "error",
          duration: 5000,
          isClosable: true,
        });
      });
    });

    it("關閉新建客戶表單", () => {
      render(
        <TestWrapper>
          <CustomerLinkModal {...baseProps} />
        </TestWrapper>,
      );

      // 開啟新建客戶表單
      const newCustomerTab = screen.getByRole("tab", { name: /新建客戶/ });
      fireEvent.click(newCustomerTab);

      const startCreateButton = screen.getByText("開始新建客戶");
      fireEvent.click(startCreateButton);

      // 關閉表單
      const closeFormButton = screen.getByText("關閉表單");
      fireEvent.click(closeFormButton);

      expect(
        screen.queryByTestId("customer-form-modal"),
      ).not.toBeInTheDocument();
    });
  });

  describe("Modal 行為測試", () => {
    it("關閉 Modal", () => {
      const mockOnClose = jest.fn();

      render(
        <TestWrapper>
          <CustomerLinkModal {...baseProps} onClose={mockOnClose} />
        </TestWrapper>,
      );

      // 點擊取消按鈕
      const cancelButton = screen.getByText("取消");
      fireEvent.click(cancelButton);

      expect(mockOnClose).toHaveBeenCalled();
    });

    it("Modal 重新開啟時重置狀態", () => {
      const { rerender } = render(
        <TestWrapper>
          <CustomerLinkModal {...baseProps} isOpen={false} />
        </TestWrapper>,
      );

      // 重新開啟 Modal
      rerender(
        <TestWrapper>
          <CustomerLinkModal {...baseProps} isOpen={true} />
        </TestWrapper>,
      );

      // 確認搜尋框已清空且聚焦
      const searchInput =
        screen.getByPlaceholderText("輸入客戶名稱或電話搜尋...");
      expect(searchInput).toHaveValue("");

      // 確認預設在搜尋現有客戶 Tab
      expect(screen.getByText("搜尋現有客戶")).toBeInTheDocument();
    });
  });

  describe("邊界情況測試", () => {
    it("處理未知錯誤", async () => {
      mockCustomerService.createCustomer.mockRejectedValue("未知錯誤");

      render(
        <TestWrapper>
          <CustomerLinkModal {...baseProps} />
        </TestWrapper>,
      );

      // 開啟新建客戶表單並提交
      const newCustomerTab = screen.getByRole("tab", { name: /新建客戶/ });
      fireEvent.click(newCustomerTab);

      const startCreateButton = screen.getByText("開始新建客戶");
      fireEvent.click(startCreateButton);

      const submitButton = screen.getByText("提交新客戶");
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockToast).toHaveBeenCalledWith({
          title: "客戶新增失敗",
          description: "發生未知錯誤",
          status: "error",
          duration: 5000,
          isClosable: true,
        });
      });
    });

    it("處理無 Auth Token 情況", async () => {
      (Cookies.get as jest.Mock).mockReturnValue("");

      // 設定當搜尋觸發時，SWR 會被呼叫
      mockUseSWR.mockImplementation((key, fetcher) => {
        if (Array.isArray(key) && key[0] === "customers") {
          // 當 SWR 被觸發時，會執行 fetcher 函數
          if (fetcher) {
            fetcher([key[0], key[1]]);
          }
        }
        return {
          data: { data: [] },
          error: null,
          isLoading: false,
          mutate: jest.fn(),
          isValidating: false,
        };
      });

      render(
        <TestWrapper>
          <CustomerLinkModal {...baseProps} />
        </TestWrapper>,
      );

      // 觸發搜尋
      const searchInput =
        screen.getByPlaceholderText("輸入客戶名稱或電話搜尋...");
      fireEvent.change(searchInput, { target: { value: "test" } });
      fireEvent.keyDown(searchInput, { key: "Enter" });

      // 等待異步操作完成
      await waitFor(() => {
        // 確認仍然可以正常執行 (使用空字串作為 token)
        expect(Cookies.get).toHaveBeenCalledWith("auth_token");
      });
    });
  });
});
