import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TransportationForm } from "../TransportationForm";
import { Transportation } from "@/types/models/transportation";
import { ChakraProvider } from "@chakra-ui/react";

const mockTransportation: Transportation = {
  id: "1",
  documentId: "doc1",
  name: "豪華巴士",
  displayName: "豪華45人座巴士",
  dailyRate: 50000,
  overtimeFee: 5000,
  extraMileageFee: 100,
  driverLunchFee: 1000,
  driverDinnerFee: 1500,
  driverAccommodationFee: 3000,
  createdAt: "2023-01-01T00:00:00.000Z",
  updatedAt: "2023-01-01T00:00:00.000Z",
};

const renderWithChakra = (ui: React.ReactElement) => {
  return render(<ChakraProvider>{ui}</ChakraProvider>);
};

describe("TransportationForm", () => {
  const mockOnSubmit = jest.fn();
  const mockOnClose = jest.fn();

  beforeEach(() => {
    mockOnSubmit.mockClear();
    mockOnClose.mockClear();
  });

  test("renders correctly for creating a new transportation", () => {
    renderWithChakra(
      <TransportationForm
        isOpen={true}
        onClose={mockOnClose}
        onSubmit={mockOnSubmit}
      />,
    );

    expect(screen.getByText("新增交通工具")).toBeInTheDocument();
    expect(screen.getByTestId("transportation-name-input")).toHaveValue("");
    expect(
      screen.getByTestId("transportation-submit-button"),
    ).toBeInTheDocument();
  });

  test("renders correctly for editing an existing transportation", () => {
    renderWithChakra(
      <TransportationForm
        isOpen={true}
        onClose={mockOnClose}
        onSubmit={mockOnSubmit}
        transportation={mockTransportation}
      />,
    );

    expect(screen.getByText("編輯交通工具")).toBeInTheDocument();
    expect(screen.getByTestId("transportation-name-input")).toHaveValue(
      mockTransportation.name,
    );
    expect(screen.getByTestId("transportation-dailyRate-input")).toHaveValue(
      String(mockTransportation.dailyRate),
    );
    expect(
      screen.getByTestId("transportation-submit-button"),
    ).toHaveTextContent("更新儲存");
  });

  test("allows user to fill out and submit the form for a new transportation", async () => {
    const user = userEvent.setup();
    mockOnSubmit.mockResolvedValue(undefined);
    renderWithChakra(
      <TransportationForm
        isOpen={true}
        onClose={mockOnClose}
        onSubmit={mockOnSubmit}
      />,
    );

    await user.type(screen.getByTestId("transportation-name-input"), "新車種");
    await user.type(
      screen.getByTestId("transportation-displayName-input"),
      "新車種顯示名稱",
    );
    fireEvent.change(screen.getByTestId("transportation-dailyRate-input"), {
      target: { value: "60000" },
    });

    await user.click(screen.getByTestId("transportation-submit-button"));

    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "新車種",
          displayName: "新車種顯示名稱",
          dailyRate: 60000,
        }),
      );
    });
  });

  test("allows user to edit and submit the form for an existing transportation", async () => {
    const user = userEvent.setup();
    mockOnSubmit.mockResolvedValue(undefined);
    renderWithChakra(
      <TransportationForm
        isOpen={true}
        onClose={mockOnClose}
        onSubmit={mockOnSubmit}
        transportation={mockTransportation}
      />,
    );

    await user.clear(screen.getByTestId("transportation-name-input"));
    await user.type(
      screen.getByTestId("transportation-name-input"),
      "更新後的車種",
    );
    fireEvent.change(screen.getByTestId("transportation-dailyRate-input"), {
      target: { value: "55000" },
    });

    await user.click(screen.getByTestId("transportation-submit-button"));

    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "更新後的車種",
          dailyRate: 55000,
        }),
      );
    });
  });

  test("calls onClose when cancel button is clicked", async () => {
    const user = userEvent.setup();
    renderWithChakra(
      <TransportationForm
        isOpen={true}
        onClose={mockOnClose}
        onSubmit={mockOnSubmit}
      />,
    );

    await user.click(screen.getByTestId("transportation-cancel-button"));
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });
});
