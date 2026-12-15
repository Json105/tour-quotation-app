// src/store/__tests__/itineraryEditorStore.test.ts
import {
  useItineraryEditorStore,
  initItineraryEditorForCreate,
} from "../itineraryEditorStore";
import { useItineraryStore } from "../itineraryStore";
import * as strapiItinerary from "@/services/strapi/itinerary";
import * as strapiHotel from "@/services/strapi/hotel";
import * as strapiAttraction from "@/services/strapi/attraction";
import * as strapiMeal from "@/services/strapi/meal";
import Cookies from "js-cookie";
import {
  Itinerary,
  DailyItinerary,
  CostItem,
  TransportationDetail,
} from "@/types/models/itinerary";
import { Flight } from "@/types/models/flight";
import { Hotel } from "@/types/models/hotel";
import { Attraction } from "@/types/models/attraction";
import { Meal } from "@/types/models/meal";

// Mock Cookies
jest.mock("js-cookie", () => ({
  get: jest.fn(),
  set: jest.fn(),
  remove: jest.fn(),
}));

// Mock strapi services
jest.mock("@/services/strapi/itinerary", () => ({
  getItinerary: jest.fn(),
  // createItinerary and updateItinerary are part of useItineraryStore, which will be mocked separately
}));

jest.mock("@/services/strapi/hotel", () => ({
  getHotel: jest.fn(),
}));

jest.mock("@/services/strapi/attraction", () => ({
  getAttraction: jest.fn(),
}));

jest.mock("@/services/strapi/meal", () => ({
  getMeal: jest.fn(),
}));

// Mock useItineraryStore
const mockCreateItinerary = jest.fn();
const mockUpdateItinerary = jest.fn();

jest.mock("../itineraryStore", () => ({
  useItineraryStore: {
    getState: jest.fn(() => ({
      createItinerary: mockCreateItinerary,
      updateItinerary: mockUpdateItinerary,
    })),
  },
}));

const mockApiGetItinerary = strapiItinerary.getItinerary as jest.Mock;
const mockGetHotel = strapiHotel.getHotel as jest.Mock;
const mockGetAttraction = strapiAttraction.getAttraction as jest.Mock;
const mockGetMeal = strapiMeal.getMeal as jest.Mock;
const mockCookiesGet = Cookies.get as jest.Mock;
// Use the mock functions directly
const mockItineraryStoreCreate = mockCreateItinerary;
const mockItineraryStoreUpdate = mockUpdateItinerary;

const getDefaultItinerary = (): Itinerary => {
  const today = new Date(); // Fixed date for consistent testing
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, "0");
  const dd = String(today.getDate()).padStart(2, "0");
  const dateStr = `${yyyy}-${mm}-${dd}T00:00:00.000Z`;
  return {
    id: "",
    documentId: "",
    name: "",
    subtitle: "",
    contactName: "",
    departureDate: dateStr,
    duration: 1,
    numberOfTravelers: 1,
    quotationType: "direct",
    flights: [],
    dailyItineraries: [],
    costItem: { otherFees: 0, insuranceFee: 0 },
    exchangeRate: 0,
    orderStatus: "draft",
    createdAt: "",
    updatedAt: "",
    transportationDetails: [],
    sellingPrice: 0,
    destinationCurrency: "jpy",
  };
};

const mockFetchedItinerary: Itinerary = {
  ...getDefaultItinerary(),
  id: "fetched-id",
  documentId: "fetched-doc-id",
  name: "Fetched Itinerary",
  subtitle: "Fetched Subtitle",
};

describe("useItineraryEditorStore", () => {
  beforeEach(() => {
    useItineraryEditorStore.getState().reset();
    jest.clearAllMocks();
    mockCookiesGet.mockReturnValue("mock-auth-token");
    // Reset mocks for itineraryStore actions
    mockItineraryStoreCreate.mockReset();
    mockItineraryStoreUpdate.mockReset();
    // Ensure the mock for getItinerary is also reset if it's used across tests
    mockApiGetItinerary.mockReset();
    // Reset mocks for strapi services
    mockGetHotel.mockReset();
    mockGetAttraction.mockReset();
    mockGetMeal.mockReset();
    // Global fetchById spy removed.
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("should have correct initial state", () => {
    const { data, isLoading, error, isDirty, mode } =
      useItineraryEditorStore.getState();
    expect(data).toBeNull();
    expect(isLoading).toBe(false);
    expect(error).toBeNull();
    expect(isDirty).toBe(false);
    expect(mode).toBe("create");
  });

  it("reset action should reset state to initial values", () => {
    useItineraryEditorStore.setState({
      data: mockFetchedItinerary,
      isLoading: true,
      error: "some error",
      isDirty: true,
      mode: "edit",
    });
    useItineraryEditorStore.getState().reset();
    const { data, isLoading, error, isDirty, mode } =
      useItineraryEditorStore.getState();
    expect(data).toBeNull();
    expect(isLoading).toBe(false);
    expect(error).toBeNull();
    expect(isDirty).toBe(false);
    expect(mode).toBe("create");
  });

  describe("fetchById action", () => {
    // No special beforeEach/afterEach for fetchById restoration needed now.

    it("should fetch itinerary and update state on success", async () => {
      mockApiGetItinerary.mockResolvedValueOnce(mockFetchedItinerary);
      await useItineraryEditorStore.getState().fetchById("fetched-doc-id");
      const { data, isLoading, error, mode, isDirty } =
        useItineraryEditorStore.getState();
      expect(isLoading).toBe(false);
      expect(error).toBeNull();
      expect(data).toEqual(mockFetchedItinerary);
      expect(mode).toBe("edit");
      expect(isDirty).toBe(false);
      expect(mockApiGetItinerary).toHaveBeenCalledWith(
        "mock-auth-token",
        "fetched-doc-id",
      );
    });

    it("should set error state on fetch failure", async () => {
      mockApiGetItinerary.mockRejectedValueOnce(new Error("Fetch failed"));
      await useItineraryEditorStore.getState().fetchById("id-1");
      const { data, isLoading, error } = useItineraryEditorStore.getState();
      expect(isLoading).toBe(false);
      expect(error).toBe("Fetch failed");
      expect(data).toBeNull();
    });

    it("should set error state if itinerary is not found", async () => {
      mockApiGetItinerary.mockResolvedValueOnce(null);
      await useItineraryEditorStore.getState().fetchById("id-not-found");
      const { data, isLoading, error } = useItineraryEditorStore.getState();
      expect(isLoading).toBe(false);
      expect(error).toBe("找不到行程");
      expect(data).toBeNull();
    });
  });

  describe("setData action", () => {
    it("should set data and mode, initializing with default if data is null", () => {
      const newData = { name: "New Name" };
      useItineraryEditorStore.getState().setData(newData, "create");
      const state = useItineraryEditorStore.getState();
      expect(state.data?.name).toBe("New Name");
      expect(state.data?.duration).toBe(getDefaultItinerary().duration); // Check if default is merged
      expect(state.mode).toBe("create");
      expect(state.isDirty).toBe(false);
    });

    it("should merge with existing data if data is not null", () => {
      useItineraryEditorStore.setState({
        data: { ...getDefaultItinerary(), id: "existing-id", name: "Old Name" },
        mode: "edit",
      });
      const updates = { name: "Updated Name", subtitle: "Updated Subtitle" };
      useItineraryEditorStore.getState().setData(updates); // Mode not changed
      const state = useItineraryEditorStore.getState();
      expect(state.data?.id).toBe("existing-id");
      expect(state.data?.name).toBe("Updated Name");
      expect(state.data?.subtitle).toBe("Updated Subtitle");
      expect(state.mode).toBe("edit");
      expect(state.isDirty).toBe(false);
    });
  });

  it("setMode action should update mode", () => {
    useItineraryEditorStore.getState().setMode("edit");
    expect(useItineraryEditorStore.getState().mode).toBe("edit");
  });

  it("setDirty action should update isDirty", () => {
    useItineraryEditorStore.getState().setDirty(true);
    expect(useItineraryEditorStore.getState().isDirty).toBe(true);
  });

  it("setError action should update error", () => {
    useItineraryEditorStore.getState().setError("Test Error");
    expect(useItineraryEditorStore.getState().error).toBe("Test Error");
  });

  describe("update actions", () => {
    beforeEach(() => {
      // Ensure data is initialized for update actions
      useItineraryEditorStore.setState({
        data: getDefaultItinerary(),
        isDirty: false,
      });
    });

    it("updateMainSettings should update data and set isDirty", () => {
      const updates = { name: "Updated Main Settings Name" };
      useItineraryEditorStore.getState().updateMainSettings(updates);
      const state = useItineraryEditorStore.getState();
      expect(state.data?.name).toBe("Updated Main Settings Name");
      expect(state.isDirty).toBe(true);
    });

    it("updateFlights should update flights and set isDirty", () => {
      const newFlights: Flight[] = [
        {
          id: "fl1",
          type: "單程",
          flightNumber: "FL123",
          departureTime: "10:00",
          arrivalTime: "12:00",
          departureAirport: "JFK",
          arrivalAirport: "LAX",
          baggageAllowance: "20kg",
          mealType: "包含",
          price: 300,
        },
      ];
      useItineraryEditorStore.getState().updateFlights(newFlights);
      const state = useItineraryEditorStore.getState();
      expect(state.data?.flights).toEqual(newFlights);
      expect(state.isDirty).toBe(true);
    });

    it("updateCost should update costItem and set isDirty", () => {
      const newCost: CostItem = { otherFees: 100, insuranceFee: 50 };
      useItineraryEditorStore.getState().updateCost(newCost);
      const state = useItineraryEditorStore.getState();
      expect(state.data?.costItem).toEqual(newCost);
      expect(state.isDirty).toBe(true);
    });

    it("updateTransportationDetails should update transportationDetails and set isDirty", () => {
      const newDetails: TransportationDetail[] = [
        {
          id: "td1",
          name: "Bus Service",
          displayName: "Bus",
          documentId: "doc-bus-1",
          dailyRate: 200,
          overtimeFee: 0,
          extraMileageFee: 0,
          driverLunchFee: 10,
          driverDinnerFee: 0,
          driverAccommodationFee: 0,
          createdAt: "2024-01-01T00:00:00Z",
          updatedAt: "2024-01-01T00:00:00Z",
          days: 1,
          overtimeHours: 0,
          overtimeKilometers: 0,
          driverLunchCount: 1,
          driverDinnerCount: 0,
          driverAccommodationCount: 0,
        },
      ];
      useItineraryEditorStore
        .getState()
        .updateTransportationDetails(newDetails);
      const state = useItineraryEditorStore.getState();
      expect(state.data?.transportationDetails).toEqual(newDetails);
      expect(state.isDirty).toBe(true);
    });

    describe("updateDailyItinerary", () => {
      it("should add new daily itinerary if not exists", () => {
        const dailyUpdate = { title: "Day 1 Title", description: "Day 1 Desc" };
        useItineraryEditorStore.getState().updateDailyItinerary(1, dailyUpdate);
        const state = useItineraryEditorStore.getState();
        const departureDate =
          state.data?.departureDate || getDefaultItinerary().departureDate;
        const expectedDate = new Date(departureDate);
        expectedDate.setDate(expectedDate.getDate() + 1 - 1); // Day 1 means 0 offset from departureDate
        const expectedDateStr = expectedDate.toISOString().split("T")[0];

        expect(state.data?.dailyItineraries.length).toBe(1);
        expect(state.data?.dailyItineraries[0].date).toBe(expectedDateStr);
        expect(state.data?.dailyItineraries[0].title).toBe("Day 1 Title");
        expect(state.isDirty).toBe(true);
      });

      it("should update existing daily itinerary", () => {
        const departureDate = getDefaultItinerary().departureDate;
        const initialDaily: DailyItinerary = {
          date: new Date(departureDate).toISOString().split("T")[0],
          title: "Old Title",
          description: "Old Desc",
          items: { attractions: [], meals: [], hotels: [] },
        };
        useItineraryEditorStore.setState({
          data: {
            ...getDefaultItinerary(),
            departureDate,
            dailyItineraries: [initialDaily],
          },
        });
        const dailyUpdate = { title: "Updated Day 1 Title" };
        useItineraryEditorStore.getState().updateDailyItinerary(1, dailyUpdate); // Updating Day 1
        const state = useItineraryEditorStore.getState();
        expect(state.data?.dailyItineraries.length).toBe(1);
        expect(state.data?.dailyItineraries[0].title).toBe(
          "Updated Day 1 Title",
        );
        expect(state.data?.dailyItineraries[0].description).toBe("Old Desc"); // Should merge
        expect(state.isDirty).toBe(true);
      });
    });
  });

  describe("saveToApi action", () => {
    const currentItineraryData = {
      ...getDefaultItinerary(),
      documentId: "existing-doc-id",
      name: "Existing Name",
    };

    it("should call createItinerary from itineraryStore in create mode and then fetchById", async () => {
      useItineraryEditorStore.setState({
        data: { ...getDefaultItinerary(), name: "New Create Name" },
        mode: "create",
      });
      const createdItinerary = {
        ...getDefaultItinerary(),
        documentId: "created-doc-id",
        name: "New Create Name",
      };

      mockItineraryStoreCreate.mockResolvedValueOnce(createdItinerary);

      const fetchByIdSpy = jest.spyOn(
        useItineraryEditorStore.getState(),
        "fetchById",
      );
      // Simulate the effect of fetchById being called successfully after creation
      fetchByIdSpy.mockImplementationOnce(async (id: string) => {
        useItineraryEditorStore.setState({
          data: createdItinerary,
          isLoading: false,
          error: null,
          mode: "edit",
          isDirty: false,
        });
      });

      const resultId = await useItineraryEditorStore.getState().saveToApi();

      expect(mockItineraryStoreCreate).toHaveBeenCalledWith(
        expect.objectContaining({ name: "New Create Name" }),
      );
      expect(useItineraryEditorStore.getState().fetchById).toHaveBeenCalledWith(
        "created-doc-id",
      );
      expect(resultId).toBe("created-doc-id");
      expect(useItineraryEditorStore.getState().data).toEqual(createdItinerary);
      expect(useItineraryEditorStore.getState().mode).toBe("edit");
    });

    it("should call updateItinerary from itineraryStore in edit mode and then fetchById", async () => {
      useItineraryEditorStore.setState({
        data: currentItineraryData,
        mode: "edit",
      });

      const updatedItinerary = {
        ...currentItineraryData,
        name: "Updated Name by API",
      };
      mockItineraryStoreUpdate.mockResolvedValueOnce(undefined);

      const fetchByIdSpy = jest.spyOn(
        useItineraryEditorStore.getState(),
        "fetchById",
      );
      // Simulate the effect of fetchById being called successfully after update
      fetchByIdSpy.mockImplementationOnce(async (id: string) => {
        useItineraryEditorStore.setState({
          data: updatedItinerary,
          isLoading: false,
          error: null,
          mode: "edit",
          isDirty: false,
        });
      });

      const resultId = await useItineraryEditorStore.getState().saveToApi();

      expect(mockItineraryStoreUpdate).toHaveBeenCalledWith(
        "existing-doc-id",
        expect.objectContaining({ name: "Existing Name" }),
      );
      expect(useItineraryEditorStore.getState().fetchById).toHaveBeenCalledWith(
        "existing-doc-id",
      );
      fetchByIdSpy.mockRestore();
      expect(resultId).toBe("existing-doc-id");
      expect(useItineraryEditorStore.getState().data).toEqual(updatedItinerary);
    });

    it("should throw error if data is null", async () => {
      useItineraryEditorStore.setState({ data: null }); // fetchById spy is active here but won't be called
      await expect(
        useItineraryEditorStore.getState().saveToApi(),
      ).rejects.toThrow("沒有可儲存的資料");
    });

    it("should throw error if createItinerary fails", async () => {
      useItineraryEditorStore.setState({
        data: getDefaultItinerary(),
        mode: "create",
      });
      mockItineraryStoreCreate.mockRejectedValueOnce(
        new Error("Create API failed"),
      );
      await expect(
        useItineraryEditorStore.getState().saveToApi(),
      ).rejects.toThrow("Create API failed");
    });

    it("should throw error if createItinerary returns no documentId", async () => {
      useItineraryEditorStore.setState({
        data: getDefaultItinerary(),
        mode: "create",
      });
      mockItineraryStoreCreate.mockResolvedValueOnce({
        ...getDefaultItinerary(),
        documentId: null,
      } as any);
      await expect(
        useItineraryEditorStore.getState().saveToApi(),
      ).rejects.toThrow("建立失敗");
    });

    it("should throw error if updateItinerary fails", async () => {
      useItineraryEditorStore.setState({
        data: currentItineraryData,
        mode: "edit",
      });
      mockItineraryStoreUpdate.mockRejectedValueOnce(
        new Error("Update API failed"),
      );
      await expect(
        useItineraryEditorStore.getState().saveToApi(),
      ).rejects.toThrow("Update API failed");
    });
  });

  describe("initItineraryEditorForCreate function", () => {
    it("should initialize the store for create mode with default data", () => {
      useItineraryEditorStore.setState({
        data: mockFetchedItinerary,
        isLoading: true,
        error: "some error",
        isDirty: true,
        mode: "edit",
      });

      initItineraryEditorForCreate();

      const state = useItineraryEditorStore.getState();
      const defaultData = getDefaultItinerary();

      expect(state.data?.id).toBe(defaultData.id);
      expect(state.data?.name).toBe(defaultData.name);
      expect(state.data?.departureDate).toBe(defaultData.departureDate);
      expect(state.isLoading).toBe(false);
      expect(state.error).toBeNull();
      expect(state.isDirty).toBe(false);
      expect(state.mode).toBe("create");
    });
  });

  describe("refreshItemsData action", () => {
    const mockHotel: Hotel = {
      id: "hotel-1",
      documentId: "hotel-doc-1",
      name: "更新後的飯店名稱",
      description: "測試飯店描述", // 新增缺少的 description 屬性
      websiteUrl: "https://updated-hotel.com",
      regionCode: "TK",
      createdAt: "2024-01-01T00:00:00Z",
      updatedAt: "2024-01-01T00:00:00Z",
      publishedAt: "2024-01-01T00:00:00Z",
    };

    const mockItineraryWithHotels: Itinerary = {
      ...getDefaultItinerary(),
      id: "test-itinerary",
      documentId: "test-doc-id",
      dailyItineraries: [
        {
          date: "2024-01-01",
          title: "測試第一天",
          description: "測試行程描述",
          items: {
            attractions: [],
            meals: [],
            hotels: [
              {
                ...mockHotel,
                name: "原始飯店名稱", // 舊的名稱
                websiteUrl: "https://old-hotel.com", // 舊的網址
                cost: 5000, // 用戶輸入的房價
                mealType: "一泊二食", // 用戶選擇的餐食型態
                note: "這是用戶的內部註記", // 用戶輸入的內部註記
              },
            ],
          },
        },
      ],
    };

    it("should refresh hotel data while preserving custom fields including note", async () => {
      // 設定初始狀態
      useItineraryEditorStore.setState({
        data: mockItineraryWithHotels,
        isLoading: false,
        error: null,
        isDirty: false,
      });

      // Mock API 回傳更新後的飯店資料
      mockGetHotel.mockResolvedValueOnce(mockHotel);

      // 執行 refreshItemsData
      await useItineraryEditorStore.getState().refreshItemsData();

      const state = useItineraryEditorStore.getState();
      const updatedHotel = state.data?.dailyItineraries[0].items.hotels[0];

      // 驗證飯店基本資料已更新
      expect(updatedHotel?.name).toBe("更新後的飯店名稱");
      expect(updatedHotel?.websiteUrl).toBe("https://updated-hotel.com");

      // 驗證用戶自訂欄位被保留，包括 note
      expect(updatedHotel?.cost).toBe(5000);
      expect(updatedHotel?.mealType).toBe("一泊二食");
      expect(updatedHotel?.note).toBe("這是用戶的內部註記");

      // 驗證狀態更新
      expect(state.isDirty).toBe(true);
      expect(state.isLoading).toBe(false);
      expect(state.error).toBeNull();

      // 驗證 API 被正確調用
      expect(mockGetHotel).toHaveBeenCalledWith(
        "mock-auth-token",
        "hotel-doc-1",
      );
    });

    it("should preserve hotel data when API fails", async () => {
      // 設定初始狀態
      useItineraryEditorStore.setState({
        data: mockItineraryWithHotels,
        isLoading: false,
        error: null,
        isDirty: false,
      });

      // Mock API 失敗
      mockGetHotel.mockRejectedValueOnce(new Error("API Error"));

      // 執行 refreshItemsData
      await useItineraryEditorStore.getState().refreshItemsData();

      const state = useItineraryEditorStore.getState();
      const hotel = state.data?.dailyItineraries[0].items.hotels[0];

      // 驗證原始資料被保留，包括 note
      expect(hotel?.name).toBe("原始飯店名稱");
      expect(hotel?.cost).toBe(5000);
      expect(hotel?.mealType).toBe("一泊二食");
      expect(hotel?.note).toBe("這是用戶的內部註記");

      // 驗證狀態更新
      expect(state.isDirty).toBe(true);
      expect(state.isLoading).toBe(false);
    });

    it("should handle hotels without documentId", async () => {
      const itineraryWithHotelNoDocId = {
        ...mockItineraryWithHotels,
        dailyItineraries: [
          {
            ...mockItineraryWithHotels.dailyItineraries[0],
            items: {
              ...mockItineraryWithHotels.dailyItineraries[0].items,
              hotels: [
                {
                  ...mockItineraryWithHotels.dailyItineraries[0].items
                    .hotels[0],
                  documentId: "", // 沒有 documentId
                },
              ],
            },
          },
        ],
      };

      useItineraryEditorStore.setState({
        data: itineraryWithHotelNoDocId,
        isLoading: false,
        error: null,
        isDirty: false,
      });

      await useItineraryEditorStore.getState().refreshItemsData();

      const state = useItineraryEditorStore.getState();
      const hotel = state.data?.dailyItineraries[0].items.hotels[0];

      // 驗證原始資料被保留，包括 note
      expect(hotel?.note).toBe("這是用戶的內部註記");
      expect(hotel?.cost).toBe(5000);
      expect(hotel?.mealType).toBe("一泊二食");

      // 驗證沒有調用 API
      expect(mockGetHotel).not.toHaveBeenCalled();
    });

    it("should throw error when no data exists", async () => {
      useItineraryEditorStore.setState({
        data: null,
        isLoading: false,
        error: null,
        isDirty: false,
      });

      await expect(
        useItineraryEditorStore.getState().refreshItemsData(),
      ).rejects.toThrow("沒有行程資料可以重新整理");
    });

    it("should throw error when no auth token exists", async () => {
      mockCookiesGet.mockReturnValue("");

      useItineraryEditorStore.setState({
        data: mockItineraryWithHotels,
        isLoading: false,
        error: null,
        isDirty: false,
      });

      await expect(
        useItineraryEditorStore.getState().refreshItemsData(),
      ).rejects.toThrow("未找到認證 token");
    });
  });
});
