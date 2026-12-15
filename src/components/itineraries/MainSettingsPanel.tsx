import {
  VStack,
  FormControl,
  FormLabel,
  Input,
  NumberInput,
  NumberInputField,
  NumberInputStepper,
  NumberIncrementStepper,
  NumberDecrementStepper,
  Select,
  Button,
  HStack,
  useToast,
  Tooltip,
  Text,
  Box,
  Icon,
} from "@chakra-ui/react";
import { SingleDatepicker } from "chakra-dayzed-datepicker";
import { FaUser, FaPhone } from "react-icons/fa";
import { useItineraryEditorStore } from "@/store/itineraryEditorStore";
import { IMAGE_CATEGORIES, ImageCategory } from "@/types/models/itinerary";
import { useItinerary } from "@/hooks/useItinerary";
import { formatToLocalDate } from "@/lib/dateFormatters";

// MainSettingsPanel component
export default function MainSettingsPanel() {
  // 只訂閱需要的欄位，減少 re-render
  const name = useItineraryEditorStore((s) => s.data?.name);
  const subtitle = useItineraryEditorStore((s) => s.data?.subtitle);
  const contactName = useItineraryEditorStore((s) => s.data?.contactName);
  const customer = useItineraryEditorStore((s) => s.data?.customer); // 取得客戶資料
  const departureDate = useItineraryEditorStore((s) => s.data?.departureDate);
  const duration = useItineraryEditorStore((s) => s.data?.duration);
  const numberOfTravelers = useItineraryEditorStore(
    (s) => s.data?.numberOfTravelers,
  );
  const exchangeRate = useItineraryEditorStore((s) => s.data?.exchangeRate);
  const imageCategory = useItineraryEditorStore((s) => s.data?.imageCategory);
  const updateMainSettings = useItineraryEditorStore(
    (s) => s.updateMainSettings,
  );
  const orderStatus = useItineraryEditorStore((s) => s.data?.orderStatus);
  const { isEditingDisabled } = useItinerary();

  // 檢查是否應該禁用編輯功能
  const editingDisabled = orderStatus ? isEditingDisabled(orderStatus) : false;

  return (
    <Tooltip
      label={editingDisabled ? "行程已下定或已結案，無法編輯基本設定" : ""}
      isDisabled={!editingDisabled}
      placement="top"
      openDelay={500}
    >
      <VStack spacing={6} align="stretch">
        {/* 行程名稱（必填） */}
        <FormControl isRequired>
          <FormLabel>行程名稱</FormLabel>
          <Input
            value={name ?? ""}
            onChange={(e) => updateMainSettings({ name: e.target.value })}
            isDisabled={editingDisabled}
          />
        </FormControl>

        {/* 副標題（無長度限制） */}
        <FormControl>
          <FormLabel>副標題</FormLabel>
          <Input
            value={subtitle ?? ""}
            onChange={(e) => updateMainSettings({ subtitle: e.target.value })}
            isDisabled={editingDisabled}
          />
        </FormControl>

        {/* 聯絡人（必填） */}
        <FormControl isRequired>
          <FormLabel>聯絡人</FormLabel>
          {customer ? (
            // 已連結客戶時顯示客戶資訊
            <Box
              p={3}
              borderWidth="1px"
              borderRadius="md"
              bg="orange.50"
              borderColor="orange.200"
            >
              <VStack align="start" spacing={2}>
                <HStack spacing={2}>
                  <Icon as={FaUser} color="orange.500" />
                  <Text fontWeight="medium" color="orange.700">
                    {customer.name}
                  </Text>
                  <Text fontSize="sm" color="gray.600">
                    (已連結客戶)
                  </Text>
                </HStack>
                <HStack spacing={2}>
                  <Icon as={FaPhone} color="orange.500" />
                  <Text color="orange.600">{customer.mobile}</Text>
                </HStack>
              </VStack>
            </Box>
          ) : (
            // 未連結客戶時顯示輸入欄位
            <Input
              value={contactName ?? ""}
              onChange={(e) =>
                updateMainSettings({ contactName: e.target.value })
              }
              isDisabled={editingDisabled}
              placeholder="請輸入聯絡人姓名"
            />
          )}
        </FormControl>

        {/* 出發日期 - 會自動更新 dailyItinerary 的日期 */}
        <FormControl>
          <FormLabel>出發日期</FormLabel>
          <SingleDatepicker
            name="departureDate"
            date={departureDate ? new Date(departureDate) : undefined}
            onDateChange={(date) =>
              updateMainSettings({
                departureDate: date ? formatToLocalDate(date) : undefined,
              })
            }
            disabled={editingDisabled}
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
            }}
          />
        </FormControl>

        {/* 天數 - 會自動清理超出天數的 dailyItinerary */}
        <FormControl>
          <FormLabel>天數</FormLabel>
          <NumberInput
            min={1}
            value={duration ?? 1}
            onChange={(value, valueAsNumber) =>
              updateMainSettings({ duration: valueAsNumber })
            }
            isDisabled={editingDisabled}
          >
            <NumberInputField />
            <NumberInputStepper>
              <NumberIncrementStepper />
              <NumberDecrementStepper />
            </NumberInputStepper>
          </NumberInput>
        </FormControl>

        {/* 人數 */}
        <FormControl>
          <FormLabel>人數</FormLabel>
          <NumberInput
            min={1}
            value={numberOfTravelers ?? 1}
            onChange={(value, valueAsNumber) =>
              updateMainSettings({ numberOfTravelers: valueAsNumber })
            }
            isDisabled={editingDisabled}
          >
            <NumberInputField />
            <NumberInputStepper>
              <NumberIncrementStepper />
              <NumberDecrementStepper />
            </NumberInputStepper>
          </NumberInput>
        </FormControl>

        <FormControl>
          <FormLabel>日圓匯率</FormLabel>
          <NumberInput
            min={0.01}
            step={0.01}
            precision={2}
            defaultValue={exchangeRate ?? 0.22}
            onChange={(value, valueAsNumber) =>
              updateMainSettings({ exchangeRate: valueAsNumber })
            }
            inputMode="decimal"
            isDisabled={editingDisabled}
          >
            <NumberInputField />
            <NumberInputStepper>
              <NumberIncrementStepper />
              <NumberDecrementStepper />
            </NumberInputStepper>
          </NumberInput>
        </FormControl>

        {/* 照片類別選擇 */}
        <FormControl>
          <FormLabel>照片類別</FormLabel>
          <Select
            value={imageCategory || IMAGE_CATEGORIES[0].value}
            onChange={(e) =>
              updateMainSettings({
                imageCategory: e.target.value as ImageCategory,
              })
            }
            isDisabled={editingDisabled}
          >
            {IMAGE_CATEGORIES.map((category) => (
              <option key={category.value} value={category.value}>
                {category.label}
              </option>
            ))}
          </Select>
        </FormControl>
      </VStack>
    </Tooltip>
  );
}
