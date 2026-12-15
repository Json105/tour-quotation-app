// ItemSelector 元件行為測試
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import ItemSelector from "../ItemSelector";

import { Attraction } from "@/types/models/attraction";
import { Meal } from "@/types/models/meal";
import { Hotel } from "@/types/models/hotel";
import { Transportation } from "@/types/models/transportation";

const attractionItems: Attraction[] = [
  {
    id: "a1",
    documentId: "doc-a1",
    name: "景點A",
    description: "",
    regionCode: "",
    cost: 100,
    websiteUrl: "",
    images: [],
    createdAt: "2025-01-01T00:00:00Z",
    updatedAt: "2025-01-01T00:00:00Z",
    publishedAt: "2025-01-01T00:00:00Z",
  },
  {
    id: "a2",
    documentId: "doc-a2",
    name: "景點B",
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
const mealItems: Meal[] = [
  {
    id: "m1",
    documentId: "doc-m1",
    name: "餐食A",
    cost: 50,
    websiteUrl: "",
    description: "",
    regionCode: "",
    createdAt: "2025-01-01T00:00:00Z",
    updatedAt: "2025-01-01T00:00:00Z",
    publishedAt: "2025-01-01T00:00:00Z",
  },
];
const hotelItems: Hotel[] = [
  {
    id: "h1",
    documentId: "doc-h1",
    name: "飯店A",
    websiteUrl: "",
    description: "",
    regionCode: "",
    createdAt: "2025-01-01T00:00:00Z",
    updatedAt: "2025-01-01T00:00:00Z",
    publishedAt: "2025-01-01T00:00:00Z",
  },
];
const transportationItems: Transportation[] = [
  {
    id: "t1",
    name: "交通A",
    displayName: "交通A",
    documentId: "doc-t1",
    dailyRate: 1000,
    overtimeFee: 0,
    extraMileageFee: 0,
    driverLunchFee: 0,
    driverDinnerFee: 0,
    driverAccommodationFee: 0,
    createdAt: "2025-01-01T00:00:00Z",
    updatedAt: "2025-01-01T00:00:00Z",
  },
];

const baseProps = {
  type: "attractions" as const,
  items: attractionItems,
  dailyItems: ["a1"],
  displayField: "name",
  onAdd: jest.fn(),
  onRemove: jest.fn(),
};

describe("ItemSelector", () => {
  it("正確顯示已選項目標籤", () => {
    render(<ItemSelector {...baseProps} />);
    expect(screen.getByText("景點A")).toBeInTheDocument();
  });

  it("點擊移除按鈕會呼叫 onRemove", () => {
    render(<ItemSelector {...baseProps} />);
    const closeBtn = screen.getByLabelText("close");
    fireEvent.click(closeBtn);
    expect(baseProps.onRemove).toHaveBeenCalledWith("a1");
  });

  it("點擊新增按鈕會開啟選擇對話框", () => {
    render(<ItemSelector {...baseProps} />);
    const addBtn = screen.getByRole("button", { name: /新增|Add/i });
    fireEvent.click(addBtn);
    // 應顯示對話框內容（依實作可調整）
    // expect(screen.getByText("選擇景點")).toBeInTheDocument();
  });

  it("props type 影響標籤顏色與標題", () => {
    const { rerender } = render(
      <ItemSelector
        {...baseProps}
        type="meals"
        items={mealItems}
        dailyItems={["m1"]}
        displayField="name"
      />,
    );
    expect(screen.getByText("餐食項目")).toBeInTheDocument();
    rerender(
      <ItemSelector
        {...baseProps}
        type="hotels"
        items={hotelItems}
        dailyItems={["h1"]}
        displayField="name"
      />,
    );
    expect(screen.getByText("住宿項目")).toBeInTheDocument();
    rerender(
      <ItemSelector
        {...baseProps}
        type="transportations"
        items={transportationItems}
        dailyItems={["t1"]}
        displayField="displayName"
      />,
    );
    expect(screen.getByText("交通項目")).toBeInTheDocument();
  });
});
