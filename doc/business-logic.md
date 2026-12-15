# 商業邏輯文件

## 業務概覽

旅遊行程報價系統的商業邏輯圍繞旅行社的核心業務流程設計，從行程規劃、成本控制到客戶報價，提供完整的業務解決方案。系統支援 B2C (直客) 和 B2B (同業) 兩種不同的商業模式。

## 核心業務流程

### 主要業務流程圖

```mermaid
graph TD
    A[客戶詢價] --> B[行程規劃]
    B --> C[成本計算]
    C --> D{報價類型}
    D -->|直客B2C| E[加利潤報價]
    D -->|同業B2B| F[成本價報價]
    E --> G[產生報價單]
    F --> G
    G --> H[客戶確認]
    H --> I[產生確認單]
    I --> J[行程執行]
    J --> K[完成結案]
```

### 詳細業務階段

#### 1. 詢價階段

**目標**: 收集客戶需求，了解基本要求

**輸入資訊**:

- 旅遊目的地
- 出發日期與天數
- 旅客人數與組成
- 預算範圍
- 特殊需求

**輸出結果**:

- 初步行程概念
- 大概預算評估
- 可行性評估

#### 2. 行程規劃階段

**目標**: 設計符合客戶需求的詳細行程

**規劃原則**:

- **時間合理性**: 確保行程時間安排合理
- **地理邏輯性**: 景點安排符合地理位置邏輯
- **預算適配性**: 控制在客戶預算範圍內
- **體驗豐富性**: 提供多樣化的旅遊體驗

**規劃步驟**:

```typescript
// 行程規劃邏輯
function planItinerary(requirements: CustomerRequirements): Itinerary {
  // 1. 確定基本框架
  const framework = createItineraryFramework(requirements);

  // 2. 安排每日行程
  const dailyPlans = planDailyItineraries(framework);

  // 3. 選擇住宿
  const accommodations = selectHotels(dailyPlans, requirements.budget);

  // 4. 規劃餐食
  const meals = planMeals(dailyPlans, requirements.preferences);

  // 5. 安排交通
  const transportation = planTransportation(dailyPlans, requirements.groupSize);

  return combineItinerary({
    framework,
    dailyPlans,
    accommodations,
    meals,
    transportation,
  });
}
```

#### 3. 成本計算階段

**目標**: 精確計算行程總成本

**成本構成**:

- **固定成本**: 不隨人數變化的成本

  - 交通工具租賃
  - 導遊領隊費用
  - 行政管理費用

- **變動成本**: 隨人數變化的成本
  - 住宿費用 (按房間數)
  - 餐食費用 (按人頭)
  - 景點門票 (按人頭)
  - 機票費用 (按人頭)

**成本計算邏輯**:

```typescript
function calculateTotalCost(itinerary: Itinerary): CostBreakdown {
  const fixedCosts = calculateFixedCosts(itinerary);
  const variableCosts = calculateVariableCosts(itinerary);

  return {
    accommodation: calculateAccommodationCost(itinerary.dailyItineraries),
    meals: calculateMealsCost(itinerary.dailyItineraries, itinerary.travelers),
    attractions: calculateAttractionsCost(
      itinerary.dailyItineraries,
      itinerary.travelers,
    ),
    transportation: calculateTransportationCost(itinerary.transportation),
    flights: calculateFlightCost(itinerary.flight, itinerary.travelers),
    others: calculateOtherCosts(itinerary.otherItems),

    subtotal: fixedCosts + variableCosts,
    total: applyExchangeRate(
      fixedCosts + variableCosts,
      itinerary.exchangeRate,
    ),
  };
}
```

#### 4. 報價階段

**目標**: 根據客戶類型產生適當報價

**B2C 直客報價邏輯**:

```typescript
function generateB2CQuote(totalCost: number, profitMargin: number): QuoteInfo {
  const sellingPrice = totalCost * (1 + profitMargin);
  const profit = sellingPrice - totalCost;

  return {
    originalCost: totalCost,
    profitMargin: profitMargin,
    profitAmount: profit,
    sellingPrice: sellingPrice,
    pricePerPerson: sellingPrice / travelers,
    paymentTerms: generatePaymentTerms(sellingPrice),
    validUntil: addDays(new Date(), 30), // 報價有效期30天
  };
}
```

**B2B 同業報價邏輯**:

```typescript
function generateB2BQuote(
  totalCost: number,
  partnerLevel: PartnerLevel,
): QuoteInfo {
  const discount = getPartnerDiscount(partnerLevel);
  const finalPrice = totalCost * (1 - discount);

  return {
    originalCost: totalCost,
    partnerDiscount: discount,
    finalPrice: finalPrice,
    pricePerPerson: finalPrice / travelers,
    minimumQuantity: getMinimumQuantity(partnerLevel),
    paymentTerms: generateB2BPaymentTerms(finalPrice),
  };
}
```

## 定價策略

### 利潤率管理

#### 動態利潤率模型

```typescript
interface ProfitMarginRules {
  baseMargin: number; // 基礎利潤率
  seasonAdjustment: number; // 淡旺季調整
  groupSizeAdjustment: number; // 團體人數調整
  advanceBookingDiscount: number; // 早鳥優惠
  customerTypeAdjustment: number; // 客戶類型調整
}

function calculateDynamicMargin(
  itinerary: Itinerary,
  customer: Customer,
): number {
  const rules = getProfitMarginRules();
  let margin = rules.baseMargin;

  // 淡旺季調整
  margin += getSeasonAdjustment(itinerary.departureDate);

  // 團體大小調整
  margin += getGroupSizeAdjustment(itinerary.travelers);

  // 提前預訂優惠
  margin -= getAdvanceBookingDiscount(itinerary.departureDate);

  // 客戶忠誠度調整
  margin += getCustomerTypeAdjustment(customer.type, customer.loyaltyLevel);

  return Math.max(margin, 0.05); // 最低5%利潤率
}
```

#### 競爭性定價

```typescript
function getCompetitivePricing(itinerary: Itinerary): PriceRecommendation {
  const marketPrice = getMarketReferencePrice(
    itinerary.destination,
    itinerary.days,
  );
  const ourCost = calculateTotalCost(itinerary);

  return {
    marketPrice: marketPrice,
    ourCost: ourCost,
    recommendedPrice: calculateRecommendedPrice(ourCost, marketPrice),
    competitivePosition: evaluateCompetitivePosition(ourCost, marketPrice),
    priceAdjustmentSuggestions: generatePriceAdjustmentSuggestions(itinerary),
  };
}
```

### 促銷策略

#### 早鳥優惠邏輯

```typescript
function calculateEarlyBirdDiscount(
  departureDate: Date,
  bookingDate: Date,
): number {
  const daysBefore = getDaysBetween(bookingDate, departureDate);

  if (daysBefore >= 90) return 0.1; // 90天前訂購 10% 折扣
  if (daysBefore >= 60) return 0.08; // 60天前訂購 8% 折扣
  if (daysBefore >= 30) return 0.05; // 30天前訂購 5% 折扣

  return 0; // 無優惠
}
```

#### 團體優惠邏輯

```typescript
function calculateGroupDiscount(travelers: number): number {
  if (travelers >= 50) return 0.15; // 50人以上 15% 折扣
  if (travelers >= 30) return 0.12; // 30人以上 12% 折扣
  if (travelers >= 20) return 0.08; // 20人以上 8% 折扣
  if (travelers >= 15) return 0.05; // 15人以上 5% 折扣

  return 0; // 無優惠
}
```

## 風險管理

### 成本風險控制

#### 匯率風險管理

```typescript
interface ExchangeRateRisk {
  baseCurrency: string;
  targetCurrency: string;
  currentRate: number;
  volatility: number;
  riskLevel: "LOW" | "MEDIUM" | "HIGH";
}

function assessExchangeRateRisk(itinerary: Itinerary): ExchangeRateRisk {
  const volatility = getHistoricalVolatility(itinerary.currency);
  const daysToTravel = getDaysBetween(new Date(), itinerary.departureDate);

  return {
    baseCurrency: "TWD",
    targetCurrency: itinerary.currency,
    currentRate: itinerary.exchangeRate,
    volatility: volatility,
    riskLevel: assessRiskLevel(volatility, daysToTravel),
    hedgingRecommendation: generateHedgingRecommendation(
      volatility,
      daysToTravel,
    ),
  };
}
```

#### 供應商風險評估

```typescript
interface SupplierRisk {
  supplierId: string;
  reliabilityScore: number;
  financialStability: number;
  serviceQuality: number;
  overallRisk: "LOW" | "MEDIUM" | "HIGH";
}

function evaluateSupplierRisk(suppliers: Supplier[]): SupplierRisk[] {
  return suppliers.map((supplier) => ({
    supplierId: supplier.id,
    reliabilityScore: calculateReliabilityScore(supplier),
    financialStability: assessFinancialStability(supplier),
    serviceQuality: evaluateServiceQuality(supplier),
    overallRisk: calculateOverallRisk(supplier),
  }));
}
```

### 營運風險管理

#### 取消政策

```typescript
interface CancellationPolicy {
  daysBefore: number;
  penaltyRate: number;
  refundableAmount: number;
}

function getCancellationPolicy(
  itinerary: Itinerary,
  bookingDate: Date,
): CancellationPolicy[] {
  const totalPrice = itinerary.sellingPrice;

  return [
    {
      daysBefore: 45,
      penaltyRate: 0.1,
      refundableAmount: totalPrice * 0.9,
      description: "出發前45天取消，收取10%手續費",
    },
    {
      daysBefore: 30,
      penaltyRate: 0.3,
      refundableAmount: totalPrice * 0.7,
      description: "出發前30天取消，收取30%手續費",
    },
    {
      daysBefore: 15,
      penaltyRate: 0.5,
      refundableAmount: totalPrice * 0.5,
      description: "出發前15天取消，收取50%手續費",
    },
    {
      daysBefore: 7,
      penaltyRate: 0.8,
      refundableAmount: totalPrice * 0.2,
      description: "出發前7天取消，收取80%手續費",
    },
  ];
}
```

## 客戶關係管理

### 客戶分級制度

#### 客戶價值評估

```typescript
interface CustomerValue {
  customerId: string;
  totalRevenue: number; // 總營收貢獻
  frequency: number; // 消費頻率
  recency: number; // 最近消費時間
  referrals: number; // 推薦客戶數
  valueScore: number; // 綜合價值分數
  tier: "BRONZE" | "SILVER" | "GOLD" | "PLATINUM";
}

function calculateCustomerValue(customer: Customer): CustomerValue {
  const totalRevenue = getTotalRevenue(customer.id);
  const frequency = getConsumptionFrequency(customer.id);
  const recency = getRecencyScore(customer.lastBookingDate);
  const referrals = getReferralCount(customer.id);

  const valueScore =
    totalRevenue * 0.4 + frequency * 0.3 + recency * 0.2 + referrals * 0.1;

  return {
    customerId: customer.id,
    totalRevenue,
    frequency,
    recency,
    referrals,
    valueScore,
    tier: determineTier(valueScore),
  };
}
```

#### 客製化服務

```typescript
function getCustomizedServices(
  customer: Customer,
  itinerary: Itinerary,
): ServiceRecommendation[] {
  const customerProfile = getCustomerProfile(customer.id);
  const preferences = customerProfile.preferences;

  return [
    ...getAccommodationUpgrades(preferences.accommodationLevel),
    ...getMealRecommendations(preferences.cuisine),
    ...getActivitySuggestions(preferences.interests),
    ...getTransportationUpgrades(preferences.comfortLevel),
  ];
}
```

## 業務指標與分析

### 關鍵績效指標 (KPI)

#### 營收指標

```typescript
interface RevenueMetrics {
  totalRevenue: number; // 總營收
  averageOrderValue: number; // 平均訂單價值
  revenuePerCustomer: number; // 每客戶營收
  monthlyRecurringRevenue: number; // 月度重複營收
  seasonalTrends: SeasonalData[]; // 季節性趨勢
}

function calculateRevenueMetrics(period: DateRange): RevenueMetrics {
  const orders = getOrdersInPeriod(period);

  return {
    totalRevenue: orders.reduce((sum, order) => sum + order.amount, 0),
    averageOrderValue: calculateAverageOrderValue(orders),
    revenuePerCustomer: calculateRevenuePerCustomer(orders),
    monthlyRecurringRevenue: calculateMRR(orders),
    seasonalTrends: analyzeSeasonalTrends(orders),
  };
}
```

#### 營運指標

```typescript
interface OperationalMetrics {
  conversionRate: number; // 轉換率
  customerAcquisitionCost: number; // 客戶獲取成本
  customerLifetimeValue: number; // 客戶終身價值
  churnRate: number; // 客戶流失率
  netPromoterScore: number; // 淨推薦值
}
```

### 獲利分析

#### 產品獲利分析

```typescript
function analyzeProductProfitability(
  itineraries: Itinerary[],
): ProfitabilityAnalysis {
  return itineraries
    .map((itinerary) => {
      const revenue = itinerary.sellingPrice;
      const cost = itinerary.totalCost;
      const profit = revenue - cost;
      const margin = profit / revenue;

      return {
        itineraryId: itinerary.id,
        revenue,
        cost,
        profit,
        margin,
        profitabilityRank: calculateProfitabilityRank(margin),
      };
    })
    .sort((a, b) => b.margin - a.margin);
}
```

#### 客戶獲利分析

```typescript
function analyzeCustomerProfitability(
  customers: Customer[],
): CustomerProfitabilityAnalysis {
  return customers.map((customer) => {
    const revenue = getCustomerTotalRevenue(customer.id);
    const acquisitionCost = getCustomerAcquisitionCost(customer.id);
    const serviceCost = getCustomerServiceCost(customer.id);
    const totalCost = acquisitionCost + serviceCost;
    const profit = revenue - totalCost;

    return {
      customerId: customer.id,
      revenue,
      totalCost,
      profit,
      profitMargin: profit / revenue,
      lifetimeValue: calculateLifetimeValue(customer),
    };
  });
}
```

## 合規與法務

### 旅遊法規遵循

#### 必要證照與許可

- 旅行社營業執照
- 導遊執業證
- 責任保險
- 履約保證

#### 消費者保護

```typescript
interface ConsumerProtection {
  contractTerms: string[]; // 契約條款
  insuranceCoverage: InsurancePolicy; // 保險保障
  disputeResolution: string; // 爭議處理機制
  refundPolicy: RefundPolicy; // 退費政策
}

function ensureConsumerProtection(itinerary: Itinerary): ConsumerProtection {
  return {
    contractTerms: generateStandardContract(itinerary),
    insuranceCoverage: arrangeInsurance(itinerary),
    disputeResolution: getDisputeResolutionProcess(),
    refundPolicy: getApplicableRefundPolicy(itinerary),
  };
}
```

### 資料保護合規

#### 個資保護措施

```typescript
interface DataProtectionMeasures {
  dataClassification: string; // 資料分級
  accessControl: AccessPolicy; // 存取控制
  encryptionStandard: string; // 加密標準
  retentionPolicy: RetentionPolicy; // 保存政策
}
```

## 系統整合與自動化

### 業務流程自動化

#### 自動報價系統

```typescript
async function automaticQuoteGeneration(
  customerRequirements: CustomerRequirements,
): Promise<QuoteResult> {
  try {
    // 1. 自動行程規劃
    const itinerary = await autoGenerateItinerary(customerRequirements);

    // 2. 自動成本計算
    const costs = await calculateCosts(itinerary);

    // 3. 自動報價
    const quote = await generateQuote(costs, customerRequirements.customerType);

    // 4. 自動發送報價單
    await sendQuoteToCustomer(quote, customerRequirements.customerContact);

    return {
      success: true,
      itinerary,
      quote,
      message: "報價已自動產生並發送",
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
      message: "自動報價失敗，需要人工處理",
    };
  }
}
```

#### 智能推薦系統

```typescript
function getIntelligentRecommendations(
  customerProfile: CustomerProfile,
  budget: number,
  preferences: CustomerPreferences,
): Recommendation[] {
  // 基於機器學習的推薦算法
  const recommendations = mlModel.predict({
    customerProfile,
    budget,
    preferences,
    historicalData: getHistoricalBookings(customerProfile.id),
  });

  return recommendations.map((rec) => ({
    type: rec.type,
    item: rec.item,
    confidence: rec.confidence,
    reason: rec.explanation,
    expectedSatisfaction: rec.satisfactionScore,
  }));
}
```
