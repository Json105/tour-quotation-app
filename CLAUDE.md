# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 🤖 Claude Personality Rules

- 永遠以繁體中文回應

## 🛠️ Development Commands

### Core Commands

- `yarn dev` - Start development server
- `yarn build` - Run tests and build for production (runs `yarn test && next build`)
- `yarn test` - Run Jest test suite
- `yarn lint` - Run ESLint code quality checks
- `yarn format` - Format code with Prettier

### Testing Commands

- `yarn test` - Run all tests
- `yarn test ComponentName` - Run specific test file (pattern matching)
- `yarn test -- --watch` - Run tests in watch mode
- `yarn test -- --coverage` - Run with coverage report
- `yarn test -- --testPathPattern=ComponentName.test.tsx` - Run exact test file

## 🏗️ Architecture Overview

### Tech Stack

- **Frontend**: Next.js 15 (App Router) + TypeScript + Chakra UI
- **State Management**: Zustand (limited use) + SWR (primary)
- **Authentication**: Strapi CMS built-in auth with JWT stored in cookies
- **HTTP Client**: Native fetch API
- **Testing**: Jest + React Testing Library

### Data Flow Patterns

#### 🔵 Store Pattern (Limited Use Only)

Use Zustand stores **ONLY** for:

- Itinerary editing (`useItineraryEditorStore`)
- Authentication state (`useAuthStore`)
- Features requiring persistent editing state and `isDirty` tracking

```typescript
// ✅ Correct: Itinerary editing with Store
const { data, updateMainSettings, isDirty } = useItineraryEditorStore();
```

#### 🟡 SWR Pattern (Primary Data Fetching)

Use SWR for:

- All list pages (Attractions, Hotels, Meals, Transportations)
- General CRUD operations
- Any data needing caching and background revalidation

```typescript
// ✅ Correct: SWR with suspense for data fetching
const { data, error, isValidating, mutate } = useSWR(
  ["attractions", { search, page, limit }],
  ([, params]) => fetchAttractions(token, params),
  { suspense: true },
);

// ✅ After CRUD operations, trigger revalidation
await createAttraction(token, formData);
mutate();
```

#### 🔷 Direct API Pattern

Use direct API calls for:

- Public pages (no authentication required)
- One-time data loading
- Data that doesn't need caching

### Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── (auth)/            # Authentication pages
│   ├── (main)/            # Main functionality pages
│   └── (public)/          # Public view pages
├── components/            # React components by feature
├── services/strapi/       # API service layer (all Strapi interactions)
├── store/                 # Zustand stores (limited use)
├── types/models/          # TypeScript type definitions
├── hooks/                 # Custom React hooks
└── styles/               # Centralized styling system
```

## 🔐 Authentication System

- **Backend**: Strapi CMS built-in authentication
- **Token Storage**: JWT in cookies (`auth_token`)
- **API Headers**: All requests use `Bearer ${token}`

```typescript
// ✅ Correct authentication pattern
const token = Cookies.get("auth_token") || "";
const response = await fetch(`${strapiUrl}/attractions`, {
  headers: {
    Authorization: `Bearer ${token}`,
  },
});
```

## 📝 Type System

### Type Organization

- All types in `src/types/models/`
- One file per resource (attraction.ts, hotel.ts, etc.)
- Consistent naming patterns

### Required Types for Each Resource

```typescript
interface Resource {
  id: string;
  documentId: string;
  // ... resource-specific properties
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
}

interface ResourceFormData
  extends Omit<Resource, "id" | "createdAt" | "updatedAt" | "publishedAt"> {}

interface ResourceQueryParams {
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}
```

### Data Transformation

Each API service must include mapping functions:

```typescript
function mapResource(data: any): Resource {
  if (!data) throw new Error("資料為空，無法轉換為 Resource");
  return {
    id: String(data.id),
    documentId: data.documentId,
    // ... other property mappings
  };
}
```

## 🎨 UI Guidelines

### Chakra UI Requirements

- Use Chakra UI components exclusively
- Support dark mode with `useColorModeValue()`
- Implement responsive design with Chakra's responsive syntax

```typescript
// ✅ Correct: Chakra UI with dark mode support
import { Box, Button, useColorModeValue } from "@chakra-ui/react";

const bgColor = useColorModeValue("gray.50", "gray.900");

<Box
  display={{ base: 'block', md: 'flex' }}
  maxW={{ base: 'full', lg: '7xl' }}
  bg={bgColor}
/>
```

### Styling System

- `src/styles/theme.ts`: Chakra UI theme configuration
- `src/styles/design-tokens.ts`: Design tokens (gradients, colors)
- `src/styles/business-config.ts`: Business logic configurations
- `src/styles/icon-system.ts`: Icon system management
- Import from `@/styles` for consistency

## ⚠️ Error Handling

### Store Pattern Error Handling

```typescript
try {
  const result = await apiCall();
  set({ data: result, error: null });
} catch (error) {
  const errorMessage = error instanceof Error ? error.message : "操作失敗";
  set({ error: errorMessage });
  throw error;
}
```

### SWR Pattern Error Handling

```typescript
const { data, error } = useSWR(key, fetcher, {
  onError: (error) => {
    console.error('SWR Error:', error)
  }
})

if (error) {
  return <ErrorComponent message={error.message} />
}
```

## 🚫 Important Restrictions

### DO NOT suggest or use:

- Other state management libraries (Redux, React Query, etc.)
- Other UI frameworks (Material-UI, Ant Design, etc.)
- External authentication services (Auth0, Firebase, NextAuth.js)
- Other HTTP clients (axios, ky)
- localStorage/sessionStorage (use cookies)
- Creating new Zustand stores for non-Itinerary resources

### Code Style Requirements:

- Use arrow functions instead of function declarations
- Strict TypeScript (avoid `any` type)
- Chinese comments and error messages
- Follow existing patterns in the codebase

## 🧪 Testing

### Testing Framework

- **Framework**: Jest + React Testing Library + @testing-library/user-event
- **Test Location**: `__tests__/` directories alongside components
- **Test Naming**: `ComponentName.test.tsx` or `functionName.test.ts`

### Testing Best Practices

#### 1. Use Test Utils

```typescript
// ✅ Use the provided test utilities
import {
  renderWithProviders,
  createMockAttraction,
  waitForDOMUpdate
} from '@/test-utils';

// Instead of manual setup
const { render } = renderWithProviders(<MyComponent />);
```

#### 2. Mock Data Creation

```typescript
// ✅ Use standardized mock creators
const mockAttraction = createMockAttraction({
  name: '特定測試名稱',
  cost: 500
});

// ✅ Create mock functions with return values
const mockCallback = createMockFunction('success');
const mockAsyncCallback = createAsyncMockFunction({ data: 'result' });

// ✅ Create typed mock functions when needed
const mockTypedFunction = createTypedMockFunction<(id: string) => void>();

// ❌ Avoid creating mock data manually
const mockAttraction = { id: '1', name: 'test', ... };
```

#### 3. Async Testing

```typescript
// ✅ Proper async testing with act wrapper
import { act } from "@testing-library/react";

test("async operation", async () => {
  await act(async () => {
    // Trigger async operations
    fireEvent.click(button);
  });

  // Assert results
  expect(screen.getByText("Success")).toBeInTheDocument();
});
```

#### 4. SWR Mocking

```typescript
// ✅ Mock SWR responses consistently
jest.mock("swr", () => ({
  __esModule: true,
  default: jest.fn(() => createMockSWRResponse(mockData)),
}));
```

#### 5. Console Output Management

The test setup automatically suppresses expected console errors/warnings:

- API error messages from service tests
- React act() warnings
- Expected validation errors

```typescript
// ✅ For tests that need complete console suppression
test(
  "noisy test",
  suppressConsoleInTest(async () => {
    // Test logic that produces console output
  }),
);
```

### Testing Categories

#### Unit Tests

- **Focus**: Individual functions and components
- **Location**: Alongside source files
- **Pattern**: Test pure functions, component rendering, user interactions

#### Integration Tests

- **Focus**: Component interactions with stores/services
- **Pattern**: Test complete user workflows

#### Service Tests

- **Focus**: API interactions and data transformations
- **Pattern**: Mock fetch responses, test error handling

### Common Test Patterns

#### Form Testing

```typescript
test('form submission', async () => {
  const onSubmit = jest.fn();
  renderWithProviders(<MyForm onSubmit={onSubmit} />);

  await fillAndSubmitForm({
    '名稱': '測試名稱',
    '價格': '100'
  });

  expect(onSubmit).toHaveBeenCalledWith(expectedData);
});
```

#### Store Testing

```typescript
test("store actions", async () => {
  const { result } = renderHook(() => useMyStore());

  await act(async () => {
    await result.current.createItem(mockData);
  });

  expect(result.current.items).toContain(mockData);
});
```

### Test Commands

- `yarn test` - Run all tests
- `yarn test --watch` - Run tests in watch mode
- `yarn test ComponentName` - Run specific test file
- `yarn test -- --coverage` - Run with coverage report

### Test Configuration

- **Setup**: `jest.setup.js` - Global test configuration
- **Utils**: `src/test-utils.tsx` - Testing utilities
- **Timeout**: 10 seconds for complex component tests
- **Mocks**: Automatic mocking of browser APIs (IntersectionObserver, ResizeObserver)

## 📚 Key Documentation

For detailed architecture understanding, refer to:

- `doc/architecture.md` - System architecture overview
- `doc/PlantUML/AI_ASSISTANT_RULES.md` - Comprehensive development rules
- `.cursorrules` - Cursor-specific development guidelines
- `README.md` - Project setup and overview

## 🔄 Development Workflow

1. **Data Flow**: Choose correct pattern (Store vs SWR vs Direct API)
2. **Types**: Define complete types in `types/models/`
3. **API Services**: Implement CRUD functions in `services/strapi/`
4. **Error Handling**: Implement pattern-appropriate error handling
5. **UI Consistency**: Use Chakra UI with dark mode support
6. **Authentication**: Ensure API requests include Bearer token
7. **Testing**: Run `yarn lint` and `yarn test` before commits

## 🔄 Git Commit Conventions

Use conventional commit format:

- `feat:` New features
- `fix:` Bug fixes
- `docs:` Documentation changes
- `style:` Code formatting (no logic changes)
- `refactor:` Code restructuring
- `test:` Test-related changes
- `chore:` Build process or auxiliary tools

## ⚡ Performance Considerations

### Image Optimization

- Use Next.js Image component for automatic optimization
- Store images in Strapi CMS for centralized management
- Lazy load images below the fold

### Data Fetching

- SWR provides automatic caching and revalidation
- Use `suspense: true` for better loading states
- Implement pagination for large datasets

## 🛡️ Security Best Practices

- JWT tokens stored in httpOnly cookies (`auth_token`)
- All API requests require Bearer token authentication
- Never commit sensitive data or API keys
- Input validation on both client and server

## 🧹 Code Quality Tools

### Pre-commit Hooks (Husky + lint-staged)

Automatically runs on git commit:

- ESLint for code quality
- Prettier for code formatting
- Only on staged files for performance

### Manual Checks

- `yarn lint` - Check code quality
- `yarn format` - Format all files
- `yarn test` - Run all tests
