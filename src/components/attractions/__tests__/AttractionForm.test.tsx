// src/components/attractions/__tests__/AttractionForm.test.tsx
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AttractionForm } from "../AttractionForm";
import { Attraction } from "@/types/models/attraction";
import * as uploadService from "@/services/strapi/upload";
import React from "react";

// Mock external services
jest.mock("@/services/strapi/upload", () => ({
  uploadFile: jest.fn(),
  deleteFile: jest.fn(),
}));

// Mock Chakra UI's useToast and other components that may cause issues in test environment
jest.mock("@chakra-ui/react", () => ({
  ...jest.requireActual("@chakra-ui/react"),
  useToast: () => jest.fn(),
}));

const mockUploadFile = uploadService.uploadFile as jest.Mock;
const mockDeleteFile = uploadService.deleteFile as jest.Mock;

const mockAttraction: Attraction = {
  id: "1",
  documentId: "doc1",
  name: "Test Attraction",
  cost: 100,
  websiteUrl: "http://example.com",
  description: "Test Description",
  regionCode: "JP-13",
  images: [
    { id: "img1", name: "image1.jpg", url: "/uploads/image1.jpg" },
    { id: "img2", name: "image2(春).jpg", url: "/uploads/image2.jpg" },
  ],
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-01T00:00:00Z",
  publishedAt: "2024-01-01T00:00:00Z",
};

const mockFile = new File(["dummy content"], "test-image.png", {
  type: "image/png",
});

describe("AttractionForm Image Management", () => {
  const onSubmitMock = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    mockUploadFile.mockResolvedValue([
      { id: "newImg", name: "newImage.jpg", url: "/uploads/newImage.jpg" },
    ]);
    mockDeleteFile.mockResolvedValue(undefined);
    onSubmitMock.mockResolvedValue(undefined);
  });

  test("should display initial images in edit mode", () => {
    render(
      <AttractionForm
        isOpen={true}
        onClose={() => {}}
        attraction={mockAttraction}
        onSubmit={onSubmitMock}
      />,
    );

    expect(screen.getByAltText("image1.jpg")).toBeInTheDocument();
    expect(screen.getByAltText("image2(春).jpg")).toBeInTheDocument();
  });

  test("should allow adding a new image", async () => {
    const user = userEvent.setup();
    render(
      <AttractionForm
        isOpen={true}
        onClose={() => {}}
        onSubmit={onSubmitMock}
      />,
    );

    await user.type(
      screen.getByTestId("attraction-name-input"),
      "New Attraction Name",
    );

    // Target the third upload slot ("夏"), which is at index 2
    const fileInput = screen.getByTestId("file-input-2");
    await user.upload(fileInput, mockFile);

    await waitFor(() => {
      expect(mockUploadFile).toHaveBeenCalled();
    });

    await waitFor(() => {
      expect(screen.getByAltText("newImage.jpg")).toBeInTheDocument();
    });
  });

  test("should allow deleting an existing image", async () => {
    const user = userEvent.setup();
    render(
      <AttractionForm
        isOpen={true}
        onClose={() => {}}
        attraction={mockAttraction}
        onSubmit={onSubmitMock}
      />,
    );

    const imageToDelete = screen.getByAltText("image1.jpg");
    expect(imageToDelete).toBeInTheDocument();

    const deleteButtons = screen.getAllByLabelText("刪除圖片");
    await user.click(deleteButtons[0]);

    const confirmButton = await screen.findByText("確認刪除");
    await user.click(confirmButton);

    await waitFor(() => {
      expect(mockDeleteFile).toHaveBeenCalledWith("img1");
    });

    await waitFor(() => {
      expect(imageToDelete).not.toBeInTheDocument();
    });
  });

  test("should submit with the correct list of images after modifications", async () => {
    const user = userEvent.setup();
    render(
      <AttractionForm
        isOpen={true}
        onClose={() => {}}
        attraction={mockAttraction}
        onSubmit={onSubmitMock}
      />,
    );

    // 1. Delete the first image
    const deleteButton1 = screen.getAllByLabelText("刪除圖片")[0];
    await user.click(deleteButton1);
    await user.click(await screen.findByText("確認刪除"));

    await waitFor(() => {
      expect(screen.queryByAltText("image1.jpg")).not.toBeInTheDocument();
    });

    // 2. Add a new image to the first slot (index 0)
    const fileInput = screen.getByTestId("file-input-0");
    await user.upload(fileInput, mockFile);

    await waitFor(() => {
      expect(screen.getByAltText("newImage.jpg")).toBeInTheDocument();
    });

    // 3. Submit the form
    const submitButton = screen.getByRole("button", { name: "更新" });
    await user.click(submitButton);

    // 4. Assert onSubmit was called with correct data
    await waitFor(() => {
      expect(onSubmitMock).toHaveBeenCalledTimes(1);
      const submittedData = onSubmitMock.mock.calls[0][0];

      expect(submittedData.images).toHaveLength(2);
      expect(submittedData.images.some((img: any) => img.id === "img2")).toBe(
        true,
      );
      expect(submittedData.images.some((img: any) => img.id === "newImg")).toBe(
        true,
      );
    });
  });
});
