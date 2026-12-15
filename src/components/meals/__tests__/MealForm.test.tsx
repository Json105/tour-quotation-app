import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import MealForm from "../MealForm";
import { Meal } from "@/types/models/meal";
import { ChakraProvider } from "@chakra-ui/react";

const mockMeal: Meal = {
  id: "1",
  documentId: "doc1",
  name: "懷石料理",
  cost: 10000,
  websiteUrl: "http://example.com/kaiseki",
  description: "傳統的日本多道菜晚餐。",
  regionCode: "JP-26",
  createdAt: "2023-01-01T00:00:00.000Z",
  updatedAt: "2023-01-01T00:00:00.000Z",
  publishedAt: "2023-01-01T00:00:00.000Z",
};

const renderWithChakra = (ui: React.ReactElement) => {
  return render(<ChakraProvider>{ui}</ChakraProvider>);
};

describe("MealForm", () => {
  const mockOnSubmit = jest.fn();
  const mockOnClose = jest.fn();

  beforeEach(() => {
    mockOnSubmit.mockClear();
    mockOnClose.mockClear();
  });

  test("renders correctly for creating a new meal", () => {
    renderWithChakra(
      <MealForm isOpen={true} onClose={mockOnClose} onSubmit={mockOnSubmit} />,
    );

    expect(screen.getByText("新增餐食")).toBeInTheDocument();
    expect(screen.getByTestId("meal-name-input")).toHaveValue("");
    expect(screen.getByTestId("meal-submit-button")).toBeInTheDocument();
  });

  test("renders correctly for editing an existing meal", () => {
    renderWithChakra(
      <MealForm
        isOpen={true}
        onClose={mockOnClose}
        onSubmit={mockOnSubmit}
        meal={mockMeal}
      />,
    );

    expect(screen.getByText("編輯餐食")).toBeInTheDocument();
    expect(screen.getByTestId("meal-name-input")).toHaveValue(mockMeal.name);
    expect(screen.getByTestId("meal-cost-input")).toHaveValue(
      String(mockMeal.cost),
    );
    expect(screen.getByTestId("meal-submit-button")).toHaveTextContent("更新");
  });

  test("allows user to fill out and submit the form for a new meal", async () => {
    const user = userEvent.setup();
    renderWithChakra(
      <MealForm isOpen={true} onClose={mockOnClose} onSubmit={mockOnSubmit} />,
    );

    await user.type(screen.getByTestId("meal-name-input"), "新餐食");
    fireEvent.change(screen.getByTestId("meal-cost-input"), {
      target: { value: "5000" },
    });
    await user.type(
      screen.getByTestId("meal-websiteUrl-input"),
      "http://example.com/new",
    );
    await user.type(
      screen.getByTestId("meal-description-input"),
      "新餐食的描述。",
    );
    await user.clear(screen.getByTestId("meal-regionCode-input"));
    await user.type(screen.getByTestId("meal-regionCode-input"), "JP-13");

    await user.click(screen.getByTestId("meal-submit-button"));

    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "新餐食",
          cost: 5000,
          websiteUrl: "http://example.com/new",
          description: "新餐食的描述。",
          regionCode: "JP-13",
        }),
      );
    });
  });

  test("allows user to edit and submit the form for an existing meal", async () => {
    const user = userEvent.setup();
    renderWithChakra(
      <MealForm
        isOpen={true}
        onClose={mockOnClose}
        onSubmit={mockOnSubmit}
        meal={mockMeal}
      />,
    );

    await user.clear(screen.getByTestId("meal-name-input"));
    await user.type(screen.getByTestId("meal-name-input"), "更新後的餐食");
    fireEvent.change(screen.getByTestId("meal-cost-input"), {
      target: { value: "12000" },
    });

    await user.click(screen.getByTestId("meal-submit-button"));

    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "更新後的餐食",
          cost: 12000,
        }),
      );
    });
  });

  test("calls onClose when cancel button is clicked", async () => {
    const user = userEvent.setup();
    renderWithChakra(
      <MealForm isOpen={true} onClose={mockOnClose} onSubmit={mockOnSubmit} />,
    );

    await user.click(screen.getByTestId("meal-cancel-button"));
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });
});
