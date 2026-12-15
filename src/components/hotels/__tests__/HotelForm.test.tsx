import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { HotelForm } from "../HotelForm";
import { Hotel } from "@/types/models/hotel";
import { ChakraProvider } from "@chakra-ui/react";

const mockHotel: Hotel = {
  id: "1",
  documentId: "doc1",
  name: "帝國飯店",
  websiteUrl: "https://www.imperialhotel.co.jp/",
  description: "位於東京的豪華飯店。",
  regionCode: "JP-13",
  createdAt: "2023-01-01T00:00:00.000Z",
  updatedAt: "2023-01-01T00:00:00.000Z",
  publishedAt: "2023-01-01T00:00:00.000Z",
};

const renderWithChakra = (ui: React.ReactElement) => {
  return render(<ChakraProvider>{ui}</ChakraProvider>);
};

describe("HotelForm", () => {
  const mockOnSubmit = jest.fn();
  const mockOnClose = jest.fn();

  beforeEach(() => {
    mockOnSubmit.mockClear();
    mockOnClose.mockClear();
  });

  test("renders correctly for creating a new hotel", () => {
    renderWithChakra(
      <HotelForm isOpen={true} onClose={mockOnClose} onSubmit={mockOnSubmit} />,
    );

    expect(screen.getByText("新增飯店")).toBeInTheDocument();
    expect(screen.getByTestId("hotel-name-input")).toHaveValue("");
    expect(screen.getByTestId("hotel-submit-button")).toBeInTheDocument();
  });

  test("renders correctly for editing an existing hotel", () => {
    renderWithChakra(
      <HotelForm
        isOpen={true}
        onClose={mockOnClose}
        onSubmit={mockOnSubmit}
        hotel={mockHotel}
      />,
    );

    expect(screen.getByText("編輯飯店")).toBeInTheDocument();
    expect(screen.getByTestId("hotel-name-input")).toHaveValue(mockHotel.name);
    expect(screen.getByTestId("hotel-submit-button")).toHaveTextContent("更新");
  });

  test("allows user to fill out and submit the form for a new hotel", async () => {
    const user = userEvent.setup();
    mockOnSubmit.mockResolvedValue(undefined);
    renderWithChakra(
      <HotelForm isOpen={true} onClose={mockOnClose} onSubmit={mockOnSubmit} />,
    );

    await user.type(screen.getByTestId("hotel-name-input"), "新飯店");
    await user.type(
      screen.getByTestId("hotel-websiteUrl-input"),
      "http://example.com/new-hotel",
    );
    await user.type(
      screen.getByTestId("hotel-description-input"),
      "這是一家全新的飯店。",
    );
    await user.clear(screen.getByTestId("hotel-regionCode-input"));
    await user.type(screen.getByTestId("hotel-regionCode-input"), "JP-27");

    await user.click(screen.getByTestId("hotel-submit-button"));

    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "新飯店",
          websiteUrl: "http://example.com/new-hotel",
          description: "這是一家全新的飯店。",
          regionCode: "JP-27",
        }),
      );
    });
  });

  test("allows user to edit and submit the form for an existing hotel", async () => {
    const user = userEvent.setup();
    mockOnSubmit.mockResolvedValue(undefined);
    renderWithChakra(
      <HotelForm
        isOpen={true}
        onClose={mockOnClose}
        onSubmit={mockOnSubmit}
        hotel={mockHotel}
      />,
    );

    await user.clear(screen.getByTestId("hotel-name-input"));
    await user.type(screen.getByTestId("hotel-name-input"), "更新後的飯店");

    await user.click(screen.getByTestId("hotel-submit-button"));

    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "更新後的飯店",
        }),
      );
    });
  });

  test("calls onClose when cancel button is clicked", async () => {
    const user = userEvent.setup();
    renderWithChakra(
      <HotelForm isOpen={true} onClose={mockOnClose} onSubmit={mockOnSubmit} />,
    );

    await user.click(screen.getByTestId("hotel-cancel-button"));
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });
});
