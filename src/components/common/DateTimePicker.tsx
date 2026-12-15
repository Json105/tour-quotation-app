import {
  VStack,
  HStack,
  FormControl,
  FormLabel,
  Select,
  Text,
} from "@chakra-ui/react";
import { SingleDatepicker } from "chakra-dayzed-datepicker";
import { format } from "date-fns";
import { zhTW } from "date-fns/locale";
import {
  parseLocalDateTime,
  formatToLocalDateTime,
} from "@/lib/dateFormatters";

interface DateTimePickerProps {
  value?: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  isInvalid?: boolean;
  placeholder?: string;
}

/**
 * 日期時間選擇器組件
 * 使用純字串操作和統一的 dateFormatters，避免時區轉換問題
 */
export default function DateTimePicker({
  value,
  onChange,
  onBlur,
  isInvalid,
  placeholder,
}: DateTimePickerProps) {
  /**
   * 從日期時間字串中安全解析日期部分
   * 使用本地時間構造函數避免時區轉換
   */
  const getDateFromValue = (val?: string): Date | undefined => {
    if (!val) return undefined;
    try {
      // 從 YYYY-MM-DDTHH:mm 格式中解析，只取日期部分
      const datePart = val.split("T")[0]; // YYYY-MM-DD
      if (!datePart) return undefined;

      // 使用 YYYY, MM-1, DD 格式創建本地日期，避免時區問題
      const [year, month, day] = datePart.split("-").map(Number);
      return new Date(year, month - 1, day); // month 需要減 1
    } catch {
      return undefined;
    }
  };

  /**
   * 從日期時間字串中提取時間部分
   */
  const getTimeFromValue = (val?: string) => {
    if (!val) return { hours: "08", minutes: "00" };
    try {
      // 從 YYYY-MM-DDTHH:mm 格式中提取時間部分
      const timePart = val.split("T")[1] || "08:00";
      const [hours, minutes] = timePart.split(":");
      return {
        hours: hours.padStart(2, "0"),
        minutes: minutes.padStart(2, "0"),
      };
    } catch {
      return { hours: "08", minutes: "00" };
    }
  };

  const selectedDate = getDateFromValue(value);
  const { hours, minutes } = getTimeFromValue(value);

  /**
   * 處理日期變更（純字串操作，避免時區轉換）
   */
  const handleDateChange = (date: Date | null) => {
    if (date) {
      // 直接從 Date 對象取得年月日，避免時區轉換
      const year = date.getFullYear();
      const month = (date.getMonth() + 1).toString().padStart(2, "0");
      const day = date.getDate().toString().padStart(2, "0");

      // 純字串組合，避免任何 Date 對象操作
      const dateTimeString = `${year}-${month}-${day}T${hours}:${minutes}`;
      onChange(dateTimeString);
    }
  };

  /**
   * 處理時間變更（純字串操作）
   */
  const handleTimeChange = (newHours: string, newMinutes: string) => {
    if (value && value.includes("T")) {
      // 保持原有日期，只更新時間部分
      const datePart = value.split("T")[0];
      const dateTimeString = `${datePart}T${newHours}:${newMinutes}`;
      onChange(dateTimeString);
    } else {
      // 如果沒有日期，使用今天的日期
      const today = new Date();
      const year = today.getFullYear();
      const month = (today.getMonth() + 1).toString().padStart(2, "0");
      const day = today.getDate().toString().padStart(2, "0");
      const dateTimeString = `${year}-${month}-${day}T${newHours}:${newMinutes}`;
      onChange(dateTimeString);
    }
  };

  // 生成小時選項 (00-23)
  const hourOptions = Array.from({ length: 24 }, (_, i) =>
    i.toString().padStart(2, "0"),
  );

  // 生成分鐘選項 (00-59, 1分鐘間隔)
  const minuteOptions = Array.from({ length: 60 }, (_, i) =>
    (i * 1).toString().padStart(2, "0"),
  );

  return (
    <VStack spacing={3} align="stretch">
      {/* 日期選擇器 */}
      <SingleDatepicker
        name="date-picker"
        date={selectedDate}
        onDateChange={handleDateChange}
        configs={{
          dateFormat: "yyyy-MM-dd",
          dayNames: ["日", "一", "二", "三", "四", "五", "六"],
          monthNames: [
            "一月",
            "二月",
            "三月",
            "四月",
            "五月",
            "六月",
            "七月",
            "八月",
            "九月",
            "十月",
            "十一月",
            "十二月",
          ],
          firstDayOfWeek: 1, // 星期一為一週的開始
        }}
        propsConfigs={{
          inputProps: {
            placeholder: placeholder || "選擇日期",
            isInvalid,
            onBlur,
          },
        }}
      />

      {/* 時間選擇器 */}
      <HStack spacing={2}>
        <FormControl flex="1">
          <FormLabel fontSize="sm" color="gray.600">
            小時
          </FormLabel>
          <Select
            value={hours}
            onChange={(e) => handleTimeChange(e.target.value, minutes)}
            size="sm"
          >
            {hourOptions.map((hour) => (
              <option key={hour} value={hour}>
                {hour}
              </option>
            ))}
          </Select>
        </FormControl>

        <Text alignSelf="end" pb={2} fontSize="xl" fontWeight="bold">
          :
        </Text>

        <FormControl flex="1">
          <FormLabel fontSize="sm" color="gray.600">
            分鐘
          </FormLabel>
          <Select
            value={minutes}
            onChange={(e) => handleTimeChange(hours, e.target.value)}
            size="sm"
          >
            {minuteOptions.map((minute) => (
              <option key={minute} value={minute}>
                {minute}
              </option>
            ))}
          </Select>
        </FormControl>
      </HStack>

      {/* 顯示完整的日期時間 */}
      {selectedDate && (
        <Text fontSize="xs" color="gray.500" textAlign="center">
          {format(selectedDate, "yyyy年MM月dd日", { locale: zhTW })} {hours}:
          {minutes}
        </Text>
      )}
    </VStack>
  );
}
