import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { PageHeaderCard } from "../PageHeaderCard";
import { ChakraProvider } from "@chakra-ui/react";

// Mock Chakra UI components that might cause issues in a non-browser environment
jest.mock("@chakra-ui/react", () => {
  const originalModule = jest.requireActual("@chakra-ui/react");
  return {
    ...originalModule,
    useColorModeValue: jest.fn((light, dark) => light), // Default to light mode for tests
  };
});

describe("PageHeaderCard", () => {
  const mockTitle = "Test Title";
  const mockDescription = "Test Description";

  const renderWithChakraProvider = (ui: React.ReactElement) => {
    return render(<ChakraProvider>{ui}</ChakraProvider>);
  };

  test("renders title and description correctly", () => {
    renderWithChakraProvider(
      <PageHeaderCard title={mockTitle} description={mockDescription} />,
    );

    expect(screen.getByText(mockTitle)).toBeInTheDocument();
    expect(screen.getByText(mockDescription)).toBeInTheDocument();
  });

  test("renders action button when provided", () => {
    const mockActionButtonText = "Click Me";
    const mockActionButton = <button>{mockActionButtonText}</button>;
    renderWithChakraProvider(
      <PageHeaderCard
        title={mockTitle}
        description={mockDescription}
        actionButton={mockActionButton}
      />,
    );

    expect(screen.getByText(mockActionButtonText)).toBeInTheDocument();
  });

  test("does not render action button when not provided", () => {
    renderWithChakraProvider(
      <PageHeaderCard title={mockTitle} description={mockDescription} />,
    );

    // Assuming the button would have a role 'button' if it existed
    // Or a more specific query if the button has unique text/attributes
    expect(screen.queryByRole("button")).toBeNull();
  });
});
