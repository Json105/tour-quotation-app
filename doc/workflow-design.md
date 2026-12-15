# 介面流程與使用者體驗設計

## 使用者旅程概覽

旅遊行程報價系統的使用者介面設計以簡化工作流程、提高效率為核心目標。主要服務旅行社業務人員，從行程建立到客戶交付的完整業務流程。

## 主要使用者角色

### 1. 業務人員 (Sales Representative)

**主要任務**:

- 接收客戶詢價
- 建立和編輯行程
- 產生報價單
- 客戶溝通協調

**系統權限**:

- 檢視所有行程
- 建立新行程
- 編輯自己建立的行程
- 產生報價單和確認單

### 2. 行程規劃師 (Itinerary Planner)

**主要任務**:

- 設計詳細行程內容
- 管理景點、餐食、飯店資料
- 成本控制與優化
- 品質把關

**系統權限**:

- 完整的行程編輯權限
- 元件資料管理權限
- 成本計算與調整
- 進階報表功能

### 3. 管理員 (Administrator)

**主要任務**:

- 系統設定管理
- 使用者權限管理
- 資料備份與維護
- 業務指標監控

**系統權限**:

- 所有功能完整權限
- 系統設定權限
- 使用者管理權限
- 資料管理權限

## 核心工作流程設計

### 1. 登入與儀表板流程

#### 登入流程

```mermaid
graph TD
    A[進入登入頁面] --> B{輸入帳密}
    B -->|正確| C[驗證成功]
    B -->|錯誤| D[顯示錯誤訊息]
    D --> B
    C --> E[重導向至儀表板]
    E --> F[載入使用者權限]
    F --> G[顯示個人化儀表板]
```

#### 儀表板設計

**版面配置**:

- **頂部導覽列**: Logo、主選單、使用者選單
- **側邊選單**: 功能導覽、快速連結
- **主要內容區**: 儀表板卡片、快速操作
- **狀態列**: 系統通知、快速統計

**核心元件**:

```tsx
// 儀表板主要區塊
<Dashboard>
  <StatsCards>
    <StatCard title="本月行程數" value={monthlyItineraries} />
    <StatCard title="待報價行程" value={pendingQuotes} />
    <StatCard title="本月營收" value={monthlyRevenue} />
    <StatCard title="轉換率" value={conversionRate} />
  </StatsCards>

  <QuickActions>
    <Button>建立新行程</Button>
    <Button>檢視待處理項目</Button>
    <Button>產生報表</Button>
  </QuickActions>

  <RecentActivities>
    {recentItineraries.map((item) => (
      <ActivityItem key={item.id} {...item} />
    ))}
  </RecentActivities>
</Dashboard>
```

### 2. 行程管理流程

#### 行程列表頁面

**功能特色**:

- **智能搜尋**: 支援多欄位模糊搜尋
- **進階篩選**: 按狀態、日期、客戶類型篩選
- **批次操作**: 多選刪除、匯出
- **快速預覽**: hover 顯示行程摘要

**互動設計**:

```tsx
<ItineraryListPage>
  <SearchAndFilter>
    <SearchInput placeholder="搜尋行程名稱、客戶..." />
    <FilterDropdown options={filterOptions} />
    <DateRangePicker />
  </SearchAndFilter>

  <ActionBar>
    <Button variant="primary">建立新行程</Button>
    <Button>批次匯出</Button>
    <ViewModeToggle /> {/* 表格/卡片檢視切換 */}
  </ActionBar>

  <ItineraryTable>
    {itineraries.map((itinerary) => (
      <ItineraryRow
        key={itinerary.id}
        data={itinerary}
        onEdit={() => navigateToEdit(itinerary.id)}
        onDuplicate={() => duplicateItinerary(itinerary.id)}
        onDelete={() => deleteItinerary(itinerary.id)}
      />
    ))}
  </ItineraryTable>

  <Pagination />
</ItineraryListPage>
```

#### 行程建立流程

**步驟設計**:

1. **基本資訊設定**: 行程名稱、日期、人數
2. **行程內容規劃**: 每日行程安排
3. **成本計算確認**: 檢視與調整成本
4. **報價產生**: 選擇報價模式並產生

**進度指示器**:

```tsx
<CreateItineraryWizard>
  <ProgressSteps
    steps={["基本資訊", "行程規劃", "成本計算", "產生報價"]}
    currentStep={currentStep}
  />

  <StepContent>
    {currentStep === 1 && <BasicInfoForm />}
    {currentStep === 2 && <ItineraryPlanningForm />}
    {currentStep === 3 && <CostCalculationForm />}
    {currentStep === 4 && <QuoteGenerationForm />}
  </StepContent>

  <WizardActions>
    <Button onClick={goToPreviousStep}>上一步</Button>
    <Button variant="primary" onClick={goToNextStep}>
      {isLastStep ? "完成" : "下一步"}
    </Button>
  </WizardActions>
</CreateItineraryWizard>
```

### 3. 行程編輯介面設計

#### 版面配置策略

**三欄式布局**:

- **左側邊欄** (20%): 行程設定與導覽
- **主編輯區** (60%): 每日行程編輯
- **右側邊欄** (20%): 成本計算與預覽

```tsx
<ItineraryEditor>
  <LeftSidebar>
    <ItinerarySettings />
    <NavigationPanel />
    <QuickActions />
  </LeftSidebar>

  <MainEditingArea>
    <TabNavigation>
      {dailyItineraries.map((day, index) => (
        <Tab key={index}>第 {index + 1} 天</Tab>
      ))}
    </TabNavigation>

    <DailyItineraryEditor day={currentDay} onUpdate={updateDailyItinerary} />
  </MainEditingArea>

  <RightSidebar>
    <CostCalculationPanel />
    <FlightInfoPanel />
    <PreviewPanel />
  </RightSidebar>
</ItineraryEditor>
```

#### 每日行程編輯器

**時間軸設計**:

```tsx
<DailyItineraryEditor>
  <DayHeader>
    <DateDisplay>{currentDate}</DateDisplay>
    <DayTitle editable>{dayTitle}</DayTitle>
    <AddItemDropdown>
      <MenuItem onClick={() => addAttraction()}>新增景點</MenuItem>
      <MenuItem onClick={() => addMeal()}>新增餐食</MenuItem>
      <MenuItem onClick={() => addHotel()}>新增住宿</MenuItem>
    </AddItemDropdown>
  </DayHeader>

  <Timeline>
    {dayItems.map((item, index) => (
      <TimelineItem
        key={item.id}
        type={item.type}
        data={item}
        onEdit={() => editItem(item)}
        onDelete={() => deleteItem(item.id)}
        onMove={(direction) => moveItem(item.id, direction)}
      />
    ))}
  </Timeline>

  <AddItemButton onClick={() => showItemSelector()}>+ 新增項目</AddItemButton>
</DailyItineraryEditor>
```

### 4. 元件管理流程

#### 統一的元件管理介面

**共用元件設計**:

```tsx
<ComponentManagementPage componentType="attractions">
  <PageHeader>
    <Title>景點管理</Title>
    <BreadcrumbNavigation />
  </PageHeader>

  <FilterAndSearchBar>
    <SearchInput />
    <CategoryFilter />
    <PriceRangeFilter />
  </FilterAndSearchBar>

  <ComponentTable
    columns={attractionColumns}
    data={attractions}
    actions={[
      { label: "編輯", action: editAttraction },
      { label: "複製", action: duplicateAttraction },
      { label: "刪除", action: deleteAttraction },
    ]}
  />

  <FloatingActionButton onClick={() => createNewAttraction()}>
    + 新增景點
  </FloatingActionButton>
</ComponentManagementPage>
```

#### 元件編輯表單

**動態表單設計**:

```tsx
<ComponentForm type={componentType}>
  <FormSection title="基本資訊">
    <Input name="name" label="名稱" required />
    <Select name="category" label="分類" options={categories} />
    <Textarea name="description" label="描述" />
  </FormSection>

  <FormSection title="價格資訊">
    <NumberInput name="price" label="價格" />
    <Select name="currency" label="幣別" />
    <Checkbox name="hasGroupDiscount" label="團體優惠" />
  </FormSection>

  <FormSection title="圖片管理">
    <ImageUploader multiple onUpload={handleImageUpload} maxFiles={5} />
    <ImageGallery images={componentImages} />
  </FormSection>

  <FormActions>
    <Button onClick={handleCancel}>取消</Button>
    <Button variant="primary" onClick={handleSave}>
      儲存
    </Button>
  </FormActions>
</ComponentForm>
```

### 5. 成本計算與報價流程

#### 即時成本計算介面

**成本面板設計**:

```tsx
<CostCalculationPanel>
  <CostSummary>
    <CostItem label="住宿費用" amount={accommodationCost} />
    <CostItem label="餐食費用" amount={mealsCost} />
    <CostItem label="景點費用" amount={attractionsCost} />
    <CostItem label="交通費用" amount={transportationCost} />
    <CostItem label="機票費用" amount={flightCost} />
    <CostItem label="其他費用" amount={otherCosts} />
    <Divider />
    <TotalCost amount={totalCost} />
  </CostSummary>

  <ProfitMarginControl>
    <Slider
      label="利潤率"
      value={profitMargin}
      onChange={updateProfitMargin}
      min={0}
      max={0.5}
      step={0.01}
    />
    <ProfitAmount>{profitAmount}</ProfitAmount>
  </ProfitMarginControl>

  <FinalPrice>
    <QuotationType>
      <Radio value="B2C">直客報價</Radio>
      <Radio value="B2B">同業報價</Radio>
    </QuotationType>
    <PriceDisplay>{finalPrice}</PriceDisplay>
  </FinalPrice>
</CostCalculationPanel>
```

#### 報價單產生流程

**報價單配置介面**:

```tsx
<QuoteGenerationModal>
  <QuoteSettings>
    <Select label="報價模板" options={quoteTemplates} />
    <DatePicker label="有效期限" />
    <Textarea label="備註說明" />
  </QuoteSettings>

  <QuotePreview>
    <PDFViewer>
      <QuotationPDF itinerary={itinerary} />
    </PDFViewer>
  </QuotePreview>

  <ActionButtons>
    <Button onClick={downloadPDF}>下載 PDF</Button>
    <Button onClick={sendByEmail}>寄送郵件</Button>
    <Button variant="primary" onClick={generatePublicLink}>
      產生公開連結
    </Button>
  </ActionButtons>
</QuoteGenerationModal>
```

## 響應式設計策略

### 桌面端設計 (>=1024px)

**主要特色**:

- 三欄式版面充分利用螢幕空間
- 豐富的滑鼠互動 (hover effects, context menus)
- 鍵盤快捷鍵支援
- 多視窗工作流程

### 平板端設計 (768px-1023px)

**適應性調整**:

- 側邊欄可收合設計
- 觸控友善的操作區域
- 簡化的導覽結構
- 手勢操作支援

```tsx
<ResponsiveLayout>
  {isDesktop && <FullLayout />}
  {isTablet && <TabletLayout />}
  {isMobile && <MobileLayout />}
</ResponsiveLayout>
```

### 行動端設計 (<=767px)

**最佳化策略**:

- 單欄式垂直布局
- 底部標籤導覽
- 大型觸控按鈕
- 滑動操作為主

## 無障礙設計實作

### 鍵盤導覽支援

**焦點管理**:

```tsx
<KeyboardNavigableTable>
  {rows.map((row, index) => (
    <TableRow
      key={row.id}
      tabIndex={0}
      onKeyDown={(e) => handleKeyNavigation(e, index)}
      aria-label={`行程 ${row.name}`}
    >
      {/* 行內容 */}
    </TableRow>
  ))}
</KeyboardNavigableTable>
```

### 螢幕閱讀器支援

**語義化標記**:

```tsx
<form role="form" aria-labelledby="form-title">
  <h2 id="form-title">建立新行程</h2>

  <fieldset>
    <legend>基本資訊</legend>
    <Input
      aria-label="行程名稱"
      aria-required="true"
      aria-describedby="name-help"
    />
    <div id="name-help">請輸入行程的正式名稱</div>
  </fieldset>
</form>
```

## 效能優化設計

### 載入體驗最佳化

**漸進式載入**:

```tsx
<ItineraryListPage>
  <Suspense fallback={<TableSkeleton />}>
    <LazyItineraryTable />
  </Suspense>

  <Suspense fallback={<ChartSkeleton />}>
    <LazyAnalyticsChart />
  </Suspense>
</ItineraryListPage>
```

### 即時更新機制

**樂觀更新**:

```tsx
const updateItinerary = async (updates) => {
  // 立即更新 UI
  optimisticUpdate(updates);

  try {
    // 背景同步到伺服器
    await syncToServer(updates);
  } catch (error) {
    // 錯誤時回滾
    rollbackUpdate();
    showErrorMessage(error);
  }
};
```

## 錯誤處理與使用者回饋

### 錯誤狀態設計

**友善錯誤訊息**:

```tsx
<ErrorBoundary
  fallback={({ error, resetError }) => (
    <ErrorState>
      <ErrorIcon />
      <ErrorTitle>載入失敗</ErrorTitle>
      <ErrorMessage>{getLocalizedErrorMessage(error)}</ErrorMessage>
      <ErrorActions>
        <Button onClick={resetError}>重試</Button>
        <Button variant="outline" onClick={reportError}>
          回報問題
        </Button>
      </ErrorActions>
    </ErrorState>
  )}
>
  <ComponentContent />
</ErrorBoundary>
```

### 成功回饋機制

**操作確認**:

```tsx
const showSuccessMessage = (action) => {
  toast({
    title: "操作成功",
    description: `${action}已完成`,
    status: "success",
    duration: 3000,
    isClosable: true,
    position: "top-right",
  });
};
```

## 使用者體驗細節

### 微互動設計

**按鈕回饋**:

```css
.btn-primary {
  transition: all 0.2s ease-in-out;
  transform: translateY(0);
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(33, 150, 243, 0.3);
}

.btn-primary:active {
  transform: translateY(0);
}
```

### 載入狀態設計

**智能載入指示器**:

```tsx
<LoadingState type="calculating">
  <Spinner />
  <LoadingMessage>
    正在計算成本...
    <ProgressBar value={calculationProgress} />
  </LoadingMessage>
</LoadingState>
```

### 空狀態設計

**引導式空狀態**:

```tsx
<EmptyState>
  <EmptyStateIcon />
  <EmptyStateTitle>還沒有行程</EmptyStateTitle>
  <EmptyStateDescription>建立您的第一個行程開始使用系統</EmptyStateDescription>
  <EmptyStateAction>
    <Button variant="primary" size="lg">
      建立新行程
    </Button>
  </EmptyStateAction>
</EmptyState>
```
