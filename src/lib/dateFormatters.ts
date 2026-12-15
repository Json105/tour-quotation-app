// 共用的日期時間格式化函數
// 這些函數可以在 React hooks 和 React PDF 組件中使用
// 統一使用 date-fns 處理時間，避免時區轉換問題

import {
  format,
  parse,
  isValid,
  addDays,
  parseISO,
  differenceInMinutes,
  isBefore,
  isAfter,
  addHours,
  addMinutes,
  startOfDay,
  setHours,
  setMinutes,
  getYear,
  getMonth,
  getDate,
  getHours,
  getMinutes,
} from "date-fns";
import { zhTW } from "date-fns/locale";

/**
 * 安全的日期解析函數，避免時區轉換問題
 * @param dateString - 日期字串 (YYYY-MM-DD 或 YYYY-MM-DDTHH:mm 格式)
 * @returns Date 對象
 */
export const parseLocalDateTime = (dateString: string): Date => {
  try {
    if (dateString.includes("T")) {
      // 解析 YYYY-MM-DDTHH:mm 格式
      const [datePart, timePart] = dateString.split("T");
      const [year, month, day] = datePart.split("-").map(Number);
      const [hours, minutes] = timePart.split(":").map(Number);

      // 使用 date-fns 創建本地時間
      let date = new Date(year, month - 1, day); // 先創建日期
      date = setHours(date, hours); // 設定小時
      date = setMinutes(date, minutes); // 設定分鐘
      return isValid(date) ? date : new Date();
    } else {
      // 解析 YYYY-MM-DD 格式
      const [year, month, day] = dateString.split("-").map(Number);
      const date = new Date(year, month - 1, day);
      return isValid(date) ? date : new Date();
    }
  } catch {
    // 如果解析失敗，返回當前時間
    return new Date();
  }
};

/**
 * 將 Date 對象轉換為本地時間字串格式
 * @param date - Date 對象
 * @returns YYYY-MM-DDTHH:mm 格式字串
 */
export const formatToLocalDateTime = (date: Date): string => {
  // 使用 date-fns 格式化，避免時區問題
  return format(date, "yyyy-MM-dd'T'HH:mm");
};

/**
 * 將 Date 對象轉換為本地日期字串格式（僅日期）
 * @param date - Date 對象
 * @returns YYYY-MM-DD 格式字串
 */
export const formatToLocalDate = (date: Date): string => {
  // 使用本地時間，避免時區轉換問題
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

// 格式化日期顯示（公開頁面版本）
export const formatDate = (dateString: string) => {
  const date = parseLocalDateTime(dateString);
  return format(date, "M/d (E)", { locale: zhTW });
};

// 格式化日期顯示（確認單版本）
export const formatDateSimple = (dateString: string) => {
  const date = parseLocalDateTime(dateString);
  return format(date, "yyyy年M月d日", { locale: zhTW });
};

// 格式化航班日期時間 - 從航班的 departureTime 中提取日期
export const formatFlightDate = (dateTime: string) => {
  const date = parseLocalDateTime(dateTime);
  return format(date, "yyyy年M月d日", { locale: zhTW });
};

// 格式化航班時間 - 只顯示時間部分（24小時制）
export const formatFlightTime = (dateTime: string) => {
  const date = parseLocalDateTime(dateTime);
  return format(date, "HH:mm");
};

// 格式化航班日期時間 - 同時顯示日期和時間
export const formatFlightDateTime = (dateTime: string) => {
  const date = parseLocalDateTime(dateTime);
  return format(date, "yyyy年M月d日 HH:mm", { locale: zhTW });
};

// 格式化航班日期時間（簡短版本，用於表格顯示）
export const formatFlightDateTimeShort = (dateTime: string) => {
  const date = parseLocalDateTime(dateTime);
  return format(date, "MM/dd HH:mm");
};

// 格式化出發日期
export const formatDepartureDate = (dateString: string) => {
  const date = parseLocalDateTime(dateString);
  return format(date, "yyyy年M月d日", { locale: zhTW });
};

// 計算回程日期
export const getReturnDate = (departureDate: string, duration: number) => {
  const departure = parseLocalDateTime(departureDate);
  const returnDate = addDays(departure, duration - 1);
  return format(returnDate, "yyyy年M月d日", { locale: zhTW });
};

// PDF 專用：格式化日期函數
export const formatDateForPDF = (dateString: string) => {
  const date = parseLocalDateTime(dateString);
  return format(date, "yyyy/MM/dd");
};

// PDF 專用：計算回程日期
export const getReturnDateForPDF = (
  departureDate: string,
  duration: number,
) => {
  const date = parseLocalDateTime(departureDate);
  const returnDate = addDays(date, duration - 1);
  return format(returnDate, "yyyy/MM/dd");
};

/**
 * 航班專用格式化函數
 */

// 格式化航班完整時間顯示（用於 FlightInfoPanel）
export const formatFlightTimeRange = (
  departureTime: string,
  arrivalTime: string,
) => {
  return `${formatFlightTime(departureTime)} - ${formatFlightTime(arrivalTime)}`;
};

// 計算飛行時間（分鐘）- 使用 date-fns
export const calculateFlightDuration = (
  departureTime: string,
  arrivalTime: string,
): number => {
  const departure = parseLocalDateTime(departureTime);
  const arrival = parseLocalDateTime(arrivalTime);
  return differenceInMinutes(arrival, departure);
};

// 格式化飛行時間顯示
export const formatFlightDuration = (durationMinutes: number): string => {
  const hours = Math.floor(durationMinutes / 60);
  const minutes = durationMinutes % 60;

  if (hours > 0) {
    return minutes > 0 ? `${hours}小時${minutes}分鐘` : `${hours}小時`;
  }
  return `${minutes}分鐘`;
};

// 驗證航班時間是否合理 - 使用 date-fns
export const validateFlightTiming = (
  departureTime: string,
  arrivalTime: string,
) => {
  const departure = parseLocalDateTime(departureTime);
  const arrival = parseLocalDateTime(arrivalTime);
  const now = new Date();

  const errors: { [key: string]: string } = {};

  // 檢查是否為過去時間 - 使用 date-fns
  if (isBefore(departure, now)) {
    errors.departureTime = "起飛時間不能是過去的時間";
  }

  // 檢查抵達時間是否晚於起飛時間 - 使用 date-fns
  if (!isAfter(arrival, departure)) {
    errors.arrivalTime = "抵達時間必須晚於起飛時間";
  }

  // 檢查飛行時間是否合理（最短30分鐘，最長24小時）- 使用 date-fns
  const duration = differenceInMinutes(arrival, departure);
  if (duration < 30) {
    errors.arrivalTime = "飛行時間至少需要30分鐘";
  } else if (duration > 1440) {
    // 24小時 = 1440分鐘
    errors.arrivalTime = "飛行時間不能超過24小時";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

// 生成快速設定時間 - 使用 date-fns
export const generateQuickDateTime = (
  type: "today" | "tomorrow" | "nextWeek",
  hour: number = 8,
) => {
  const now = new Date();
  let targetDate: Date;

  switch (type) {
    case "today":
      // 使用今天的日期
      targetDate = startOfDay(now);
      break;
    case "tomorrow":
      // 明天的日期
      targetDate = startOfDay(addDays(now, 1));
      break;
    case "nextWeek":
      // 下週同一天的日期
      targetDate = startOfDay(addDays(now, 7));
      break;
    default:
      targetDate = startOfDay(now);
  }

  // 使用 date-fns 設定時間
  targetDate = setHours(targetDate, hour);
  targetDate = setMinutes(targetDate, 0);

  // 使用 date-fns 格式化輸出
  return formatToLocalDateTime(targetDate);
};
