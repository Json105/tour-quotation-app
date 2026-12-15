// src/hooks/useItemList.ts
// 共用的項目列表管理 hook，支援搜尋、分頁和 SWR 查詢
import { useState, useEffect, useTransition } from "react";
import useSWR from "swr";
import Cookies from "js-cookie";
import { fetchAttractions } from "@/services/strapi/attraction";
import { fetchHotels } from "@/services/strapi/hotel";
import { fetchMeals } from "@/services/strapi/meal";
import { fetchTransportations } from "@/services/strapi/transportation";
import { Attraction } from "@/types/models/attraction";
import { Hotel } from "@/types/models/hotel";
import { Meal } from "@/types/models/meal";
import { Transportation } from "@/types/models/transportation";

// 支援的項目類型
export type ItemType = "attractions" | "hotels" | "meals" | "transportations";

// 地區編碼資料
export const REGION_CODES = [
  { code: "", name: "全部地區" },
  { code: "JP11", name: "札幌定山溪" },
  { code: "JP12", name: "小樽二世谷積丹" },
  { code: "JP13", name: "函館大沼松前" },
  { code: "JP14", name: "洞爺登別室蘭" },
  { code: "JP15", name: "富良野美瑛" },
  { code: "JP16", name: "旭川層雲峽" },
  { code: "JP17", name: "帶廣十勝星野" },
  { code: "JP18", name: "釧路阿寒根室" },
  { code: "JP19", name: "網走知床北見" },
  { code: "JP21", name: "仙台" },
  { code: "JP22", name: "山形" },
  { code: "JP23", name: "秋田" },
  { code: "JP24", name: "青森" },
  { code: "JP25", name: "岩手" },
  { code: "JP26", name: "福島" },
  { code: "JP27", name: "新潟" },
  { code: "JP31", name: "東京川越" },
  { code: "JP32", name: "橫浜鎌倉" },
  { code: "JP33", name: "箱根伊豆" },
  { code: "JP34", name: "山梨富士" },
  { code: "JP35", name: "軽井沢" },
  { code: "JP36", name: "栃木群馬" },
  { code: "JP37", name: "茨城千葉" },
  { code: "JP38", name: "新潟" },
  { code: "JP41", name: "名古屋" },
  { code: "JP42", name: "岐阜高山" },
  { code: "JP43", name: "富山立山黑部" },
  { code: "JP44", name: "金澤石川" },
  { code: "JP45", name: "松本長野" },
  { code: "JP46", name: "福井新潟" },
  { code: "JP51", name: "大阪" },
  { code: "JP52", name: "奈良宇治" },
  { code: "JP53", name: "京都" },
  { code: "JP54", name: "滋賀琵琶" },
  { code: "JP55", name: "神戶" },
  { code: "JP56", name: "丹後" },
  { code: "JP57", name: "和歌山" },
  { code: "JP58", name: "三重" },
  { code: "JP60", name: "四國" },
  { code: "JP61", name: "香川高松" },
  { code: "JP62", name: "德島淡路" },
  { code: "JP63", name: "高知中央" },
  { code: "JP64", name: "松山道後" },
  { code: "JP65", name: "愛媛四万十" },
  { code: "JP70", name: "山陸山陽" },
  { code: "JP71", name: "岡山倉敷" },
  { code: "JP72", name: "廣島瀨戶" },
  { code: "JP73", name: "鳥取米子" },
  { code: "JP74", name: "島根松江" },
  { code: "JP75", name: "山口岩國" },
  { code: "JP76", name: "兵庫丹後" },
  { code: "JP80", name: "九州" },
  { code: "JP81", name: "福岡柳川" },
  { code: "JP82", name: "熊本阿蘇" },
  { code: "JP83", name: "佐賀長崎" },
  { code: "JP84", name: "大分宮崎" },
  { code: "JP85", name: "霧島指宿" },
  { code: "JP86", name: "北九州下關" },
  { code: "JP91", name: "那霸宜野灣" },
  { code: "JP92", name: "豐見糸滿南城" },
  { code: "JP93", name: "北谷讀谷恩納" },
  { code: "JP94", name: "名護今歸仁" },
  { code: "JP95", name: "國頭離島" },
];

// 查詢參數介面
interface QueryParams {
  search?: string;
  regionCode?: string;
  page?: number;
  limit?: number;
}

// Hook 配置選項
interface UseItemListOptions {
  defaultLimit?: number; // 預設每頁項目數量
  enablePagination?: boolean; // 是否啟用分頁
  suspense?: boolean; // 是否使用 SWR suspense 模式
}

// Hook 回傳值型別
interface UseItemListResult<T> {
  // 資料
  items: T[];
  meta: any;

  // 載入狀態
  isValidating: boolean;
  error: any;

  // 搜尋狀態
  searchInput: string;
  setSearchInput: (value: string) => void;
  search: string;
  handleSearch: () => void;
  clearSearch: () => void;

  // 地區編碼篩選狀態
  regionCode: string;
  setRegionCode: (value: string) => void;

  // 分頁狀態（僅在 enablePagination=true 時有效）
  page: number;
  setPage: (page: number) => void;
  limit: number;
  setLimit: (limit: number) => void;
  inputPage: string;
  setInputPage: (page: string) => void;
  totalPage: number;
  totalCount: number;

  // 其他
  isPending: boolean;
  mutate: () => void;
}

// 類型對應的 fetcher 函數
const fetchers = {
  attractions: fetchAttractions,
  hotels: fetchHotels,
  meals: fetchMeals,
  transportations: fetchTransportations,
};

// 主要 hook 函數
export function useItemList<T = any>(
  type: ItemType,
  options: UseItemListOptions = {},
): UseItemListResult<T> {
  const {
    defaultLimit = 10,
    enablePagination = true,
    suspense = true,
  } = options;

  // 搜尋狀態
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  // 地區編碼篩選狀態
  const [regionCode, setRegionCode] = useState("");

  // 分頁狀態
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(defaultLimit);
  const [inputPage, setInputPage] = useState("1");
  const [isPending, startTransition] = useTransition();

  // 取得認證 token
  const token = Cookies.get("auth_token") || "";

  // 建立 SWR key
  const swrKey = enablePagination
    ? [type, { search, regionCode, page, limit }]
    : [type, { search, regionCode, limit }];

  // SWR fetcher 函數
  const fetcher = async (key: any[]) => {
    const [itemType, params] = key;
    const fetchFunction = fetchers[itemType as ItemType];

    if (!fetchFunction) {
      throw new Error(`不支援的項目類型: ${itemType}`);
    }

    const queryParams: QueryParams = { ...params };

    // 如果不啟用分頁，移除 page 參數但保留 limit
    if (!enablePagination) {
      delete queryParams.page;
    }

    return fetchFunction(token, queryParams);
  };

  // 使用 SWR 查詢資料
  const { data, isValidating, error, mutate } = useSWR(swrKey, fetcher, {
    suspense,
    revalidateOnFocus: false,
  });

  // 解構資料
  const items = data?.data || [];
  const meta = data?.meta || {
    pagination: {
      page: enablePagination ? page : 1,
      pageSize: limit,
      pageCount: 1,
      total: 0,
    },
  };

  // 分頁資訊
  const totalPage = meta.pagination?.pageCount || 1;
  const totalCount = meta.pagination?.total || 0;

  // 同步 inputPage 顯示
  useEffect(() => {
    if (enablePagination) {
      setInputPage(String(page));
    }
  }, [page, enablePagination]);

  // 搜尋處理函數
  const handleSearch = () => {
    startTransition(() => {
      setSearch(searchInput);
      if (enablePagination) {
        setPage(1); // 搜尋時重置到第一頁
      }
    });
  };

  // 清除搜尋
  const clearSearch = () => {
    setSearchInput("");
    setSearch("");
    setRegionCode("");
    if (enablePagination) {
      setPage(1);
    }
  };

  return {
    // 資料
    items: items as T[],
    meta,

    // 載入狀態
    isValidating,
    error,

    // 搜尋狀態
    searchInput,
    setSearchInput,
    search,
    handleSearch,
    clearSearch,

    // 地區編碼篩選狀態
    regionCode,
    setRegionCode,

    // 分頁狀態
    page,
    setPage,
    limit,
    setLimit,
    inputPage,
    setInputPage,
    totalPage,
    totalCount,

    // 其他
    isPending,
    mutate,
  };
}

// 特化版本的 hooks，提供更好的型別安全
export const useAttractionList = (options?: UseItemListOptions) =>
  useItemList<Attraction>("attractions", options);

export const useHotelList = (options?: UseItemListOptions) =>
  useItemList<Hotel>("hotels", options);

export const useMealList = (options?: UseItemListOptions) =>
  useItemList<Meal>("meals", options);

export const useTransportationList = (options?: UseItemListOptions) =>
  useItemList<Transportation>("transportations", options);
