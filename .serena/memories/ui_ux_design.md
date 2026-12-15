# UI/UX 設計原則與 Chakra UI 規範

## 設計哲學

- **一致性**: 整個應用的介面和互動模式應保持高度一致，降低使用者的學習成本。
- **清晰度**: 介面元素和資訊層級清晰易懂，避免模棱兩可的設計。
- **效率**: 最佳化使用者操作流程，減少點擊次數和不必要的步驟。
- **響應式**: 確保在桌面、平板和行動裝置上都有一致且良好的使用者體驗。
- **無障礙設計 (A11y)**: 遵循 WCAG 標準，確保所有使用者都能順利使用。

## UI 框架：Chakra UI

- **唯一選擇**: 本專案**唯一指定**的 UI 框架是 Chakra UI。
- **禁止**: 禁止引入或使用任何其他 UI 框架，如 Material-UI, Ant Design, Bootstrap 等。

### Chakra UI 使用規範

1.  **元件優先**: 盡可能使用 Chakra UI 提供的現成元件 (`<Box>`, `<Button>`, `<Table>`)，而不是手寫 HTML 標籤。
2.  **深色模式 (Dark Mode)**:
    - 所有元件都必須支援深色模式。
    - **嚴格要求**: 使用 `useColorModeValue` hook 來定義顏色、背景等會隨模式變化的樣式。
    - **範例**:
      ```typescript
      import { useColorModeValue } from "@chakra-ui/react";
      const bgColor = useColorModeValue("gray.50", "gray.800");
      const textColor = useColorModeValue("gray.800", "whiteAlpha.900");
      ```
3.  **響應式設計**:

    - 使用 Chakra UI 提供的響應式樣式語法，直接在 props 中傳入陣列或物件。
    - **陣列語法**: `width={['100%', '80%', '60%']}` (對應 `base`, `sm`, `md` 斷點)
    - **物件語法**: `fontSize={{ base: '16px', md: '18px', lg: '20px' }}` (更具語意)
    - 優先使用物件語法，因為可讀性更高。

4.  **主題系統 (`src/styles/theme.ts`)**:

    - 專案的顏色、字體、斷點等全域樣式都在此檔案中統一配置。
    - 新增自定義顏色或樣式時，應優先考慮擴充主題，而不是在元件中寫死。

5.  **通知與回饋**:
    - **`useToast`**: 用於顯示操作成功、失敗或警告的短暫通知。
    - **`AlertDialog`**: 用於需要使用者確認的破壞性操作（如刪除）。
    - **載入狀態**:
      - **`Spinner` / `Skeleton`**: 用於指示資料正在載入。
      - **`Suspense`**: 搭配 SWR 的 `suspense: true` 選項，實現元件級的載入狀態管理。

## 共用元件 (`src/components/common/`)

- 將在多個地方重複使用的元件提取到此目錄下。
- **`SearchInputGroup`**: 統一的搜尋輸入框，包含搜尋、清除、地區篩選功能。
- **`PaginationControls`**: 統一的分頁控制器。
- **`SuspenseTableWrapper`**: 結合 `Suspense` 和錯誤邊界，為資料表格提供統一的載入和錯誤狀態顯示。

## 介面語言

- 所有介面文字、標籤、錯誤訊息都必須使用**繁體中文**。
