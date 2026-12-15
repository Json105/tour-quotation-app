import React, { useState, useEffect, useRef } from "react";
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  Button,
  VStack,
  HStack,
  Box,
  Text,
  FormControl,
  FormLabel,
  Input,
  Textarea,
  Grid,
  Card,
  CardHeader,
  CardBody,
  Divider,
  useToast,
} from "@chakra-ui/react";
import { Itinerary, QuotationSheet } from "@/types/models/itinerary";
import { useItinerary } from "@/hooks/useItinerary";

interface QuotationSheetModalProps {
  isOpen: boolean;
  onClose: () => void;
  itinerary: Itinerary;
  onUpdate: (quotationSheet: QuotationSheet) => void;
}

export default function QuotationSheetModal({
  isOpen,
  onClose,
  itinerary,
  onUpdate,
}: QuotationSheetModalProps) {
  const { formatDateSimple, formatTransportationInfo } = useItinerary();
  const toast = useToast();
  const hasShownSaveToastRef = useRef(false);

  // 預設小團參團須知&報名流程
  const defaultMiniTourInfo = `- 小團採用現地包車旅遊模式，由當地中文司機兼服務人員協助接送與行程協調；性質上仍屬自由行，兩地機場通關需由旅客自行辦理。

- 所有行程內容與天數均可依旅客需求客製調整，可選擇全包式規劃（含機票、住宿、包車、餐食與門票），或部分項目自理。

- 報名流程：請透過官方聯繫管道（**@demo_minitour**）與規劃顧問確認行程需求，並取得客製化報價單。

- 確認報名後，請提供旅客有效證件影本以利作業訂房、訂車與票務；確認資源到位並提供最終報價後，將依雙方約定辦理訂金收付、行程微調與尾款結清。

- 付訂後如因個人因素取消或異動，將依旅遊定型化契約相關規定辦理。

- 出發前將提供行前說明資料及當團司導聯繫方式，於旅程期間提供即時協助。`;

  // 預設行程費用包含
  const defaultCostInclusions = `- 表列飯店住宿、餐食、景點門票及包車交通等費用。
- 表列來回經濟艙機票、兩地機場稅與燃油附加費（依實際報價項目為準）。
- 車輛燃油費、過路費、停車費及司導餐宿費用。
- 依旅遊契約規定投保旅遊責任險與意外醫療險。`;

  // 預設行程費用不包含
  const defaultCostExclusions = `- 連續假期、大型節慶及旺季期間產生之機票與房價差額。
- 示範行程僅供參考，實際價格將依出發日期、航班與客製項目調整。
- 個人證照新辦或換發相關費用。
- 司導服務小費建議（依實際行程報價單約定，於當地支付）。
- 行程表未載明之額外開支（如現地臨時加點或超時用車等費用）。
- 純屬個人之消費（如行李超重費、飲料酒類、洗衣、通訊及私人購物等）。`;

  // 價格備註和住宿備註不設預設值，僅作為 placeholder
  const priceNotesPlaceholder = `孩童佔床折抵金額（範例）
孩童不佔床折抵金額（範例）
單人房差另計
以上價格為每人費用，需滿${itinerary.numberOfTravelers}人以上成團`;

  const accommodationNotesPlaceholder = `全程提供雙人房(兩床)
如需三人房或單人房請另洽詢
入住飯店均含早餐`;

  // 生成出發日期和天數的顯示文字
  const generateTripInfo = () => {
    const departureDate = new Date(itinerary.departureDate);
    const month = departureDate.getMonth() + 1;
    const day = departureDate.getDate();
    const nights = itinerary.duration - 1;
    return `${month}/${day}出發${itinerary.duration}天${nights}夜 (由系統自動產生)`;
  };

  // 生成人數和價格的顯示文字
  const generatePriceInfo = () => {
    const price = itinerary.sellingPrice || 79900;
    return `${itinerary.numberOfTravelers}人以上NT$${price.toLocaleString()}每位 (由系統自動產生)`;
  };

  // 初始化表單資料
  const [formData, setFormData] = useState<QuotationSheet>({
    miniTourInfo: defaultMiniTourInfo,
    costInclusions: defaultCostInclusions,
    costExclusions: defaultCostExclusions,
    priceNotes: "", // 不設預設值
    accommodationNotes: "", // 不設預設值
  });

  // 當 modal 開啟時，載入現有資料
  useEffect(() => {
    if (isOpen) {
      // 重置 toast 提示狀態
      hasShownSaveToastRef.current = false;

      if (itinerary.quotationSheet) {
        // 確保現有資料包含新欄位，如果沒有則使用預設值，避免 undefined 造成受控元件問題
        setFormData({
          miniTourInfo:
            itinerary.quotationSheet.miniTourInfo || defaultMiniTourInfo,
          costInclusions:
            itinerary.quotationSheet.costInclusions || defaultCostInclusions,
          costExclusions:
            itinerary.quotationSheet.costExclusions || defaultCostExclusions,
          priceNotes: itinerary.quotationSheet.priceNotes || "", // 不設預設值
          accommodationNotes: itinerary.quotationSheet.accommodationNotes || "", // 不設預設值
        });
      } else {
        // 如果沒有現有資料，重置為預設值
        setFormData({
          miniTourInfo: defaultMiniTourInfo,
          costInclusions: defaultCostInclusions,
          costExclusions: defaultCostExclusions,
          priceNotes: "", // 不設預設值
          accommodationNotes: "", // 不設預設值
        });
      }
    }
  }, [
    isOpen,
    itinerary,
    defaultMiniTourInfo,
    defaultCostInclusions,
    defaultCostExclusions,
  ]);

  // 處理輸入變更
  const handleInputChange = (field: keyof QuotationSheet, value: string) => {
    const updatedData = {
      ...formData,
      [field]: value,
    };

    setFormData(updatedData);
    onUpdate(updatedData); // 即時更新
  };

  // 判斷是否為第一次編輯報價單
  const isFirstTimeEdit =
    !itinerary.quotationSheet ||
    (!itinerary.quotationSheet.miniTourInfo?.trim() &&
      !itinerary.quotationSheet.costInclusions?.trim() &&
      !itinerary.quotationSheet.costExclusions?.trim() &&
      !itinerary.quotationSheet.priceNotes?.trim() &&
      !itinerary.quotationSheet.accommodationNotes?.trim());

  // 處理建立報價單
  const handleCreate = () => {
    onUpdate(formData); // 儲存目前的表單資料
    toast({
      title: "✅ 建立成功",
      description: "報價單已建立完成，記得按下左方「儲存變更」按鈕以生效",
      status: "success",
      duration: 5000,
      isClosable: true,
      position: "bottom",
    });
    onClose();
  };

  // 處理關閉
  const handleClose = () => {
    // 在非第一次編輯時顯示儲存提示（第一次編輯會有專門的建立按鈕）
    if (!isFirstTimeEdit && !hasShownSaveToastRef.current) {
      toast({
        title: "💡 提醒",
        description: "記得按下左方「儲存變更」按鈕以生效變更",
        status: "info",
        duration: 4000,
        isClosable: true,
        position: "bottom",
      });
      hasShownSaveToastRef.current = true;
    }
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="6xl" scrollBehavior="inside">
      <ModalOverlay />
      <ModalContent maxH="90vh">
        <ModalHeader fontSize="2xl" fontWeight="bold" textAlign="center">
          {isFirstTimeEdit ? "建立報價單" : "編輯報價單"}
        </ModalHeader>
        <ModalCloseButton />

        <ModalBody>
          <VStack spacing={8} align="stretch">
            {/* 行程名稱 */}
            <Box textAlign="center">
              <Text fontSize="xl" fontWeight="bold" color="green.600">
                {itinerary.name}
              </Text>
              {itinerary.subtitle && (
                <Text fontSize="md" color="gray.600">
                  {itinerary.subtitle}
                </Text>
              )}
            </Box>

            {/* 自動生成的基本資訊 */}
            <Card variant="outline">
              <CardHeader>
                <Text fontSize="lg" fontWeight="bold">
                  基本資訊
                </Text>
              </CardHeader>
              <CardBody>
                <Grid templateColumns="repeat(2, 1fr)" gap={4}>
                  <FormControl>
                    <FormLabel fontWeight="bold">出發日期和天數</FormLabel>
                    <Input value={generateTripInfo()} isReadOnly bg="gray.50" />
                  </FormControl>

                  <FormControl>
                    <FormLabel fontWeight="bold">人數和價格</FormLabel>
                    <Input
                      value={generatePriceInfo()}
                      isReadOnly
                      bg="gray.50"
                    />
                  </FormControl>
                </Grid>

                {/* 交通資訊顯示 */}
                <FormControl mt={4}>
                  <FormLabel fontWeight="bold">
                    交通資訊 (由系統自動產生)
                  </FormLabel>
                  <Textarea
                    value={formatTransportationInfo(
                      itinerary.transportationDetails || [],
                    )}
                    isReadOnly
                    bg="gray.50"
                    rows={3}
                  />
                </FormControl>
              </CardBody>
            </Card>

            {/* 價格備註 */}
            <Card variant="outline">
              <CardHeader>
                <Text fontSize="lg" fontWeight="bold">
                  價格備註
                </Text>
              </CardHeader>
              <CardBody>
                <Textarea
                  value={formData.priceNotes}
                  onChange={(e) =>
                    handleInputChange("priceNotes", e.target.value)
                  }
                  placeholder={priceNotesPlaceholder}
                  rows={6}
                />
              </CardBody>
            </Card>

            {/* 住宿備註 */}
            <Card variant="outline">
              <CardHeader>
                <Text fontSize="lg" fontWeight="bold">
                  住宿備註
                </Text>
              </CardHeader>
              <CardBody>
                <Textarea
                  value={formData.accommodationNotes}
                  onChange={(e) =>
                    handleInputChange("accommodationNotes", e.target.value)
                  }
                  placeholder={accommodationNotesPlaceholder}
                  rows={4}
                />
              </CardBody>
            </Card>

            {/* 小團參團須知 */}
            <Card variant="outline">
              <CardHeader>
                <Text fontSize="lg" fontWeight="bold">
                  小團參團須知&報名流程
                </Text>
              </CardHeader>
              <CardBody>
                <Textarea
                  value={formData.miniTourInfo}
                  onChange={(e) =>
                    handleInputChange("miniTourInfo", e.target.value)
                  }
                  placeholder="請輸入小團參團須知&報名流程（支援 Markdown 格式：# 標題、**粗體**、*斜體*、[連結](網址)、- 列表等）"
                  rows={15}
                />
              </CardBody>
            </Card>

            {/* 行程費用包含 */}
            <Card variant="outline">
              <CardHeader>
                <Text fontSize="lg" fontWeight="bold">
                  行程費用包含
                </Text>
              </CardHeader>
              <CardBody>
                <Textarea
                  value={formData.costInclusions}
                  onChange={(e) =>
                    handleInputChange("costInclusions", e.target.value)
                  }
                  placeholder="請輸入行程費用包含（支援 Markdown 格式）"
                  rows={6}
                />
              </CardBody>
            </Card>

            {/* 行程費用不包含 */}
            <Card variant="outline">
              <CardHeader>
                <Text fontSize="lg" fontWeight="bold">
                  行程費用不包含
                </Text>
              </CardHeader>
              <CardBody>
                <Textarea
                  value={formData.costExclusions}
                  onChange={(e) =>
                    handleInputChange("costExclusions", e.target.value)
                  }
                  placeholder="請輸入行程費用不包含（支援 Markdown 格式）"
                  rows={8}
                />
              </CardBody>
            </Card>
          </VStack>
        </ModalBody>

        <ModalFooter>
          {isFirstTimeEdit ? (
            <HStack spacing={3}>
              <Button variant="outline" onClick={handleClose}>
                取消
              </Button>
              <Button colorScheme="purple" onClick={handleCreate}>
                建立報價單
              </Button>
            </HStack>
          ) : (
            <Button variant="outline" onClick={handleClose}>
              關閉
            </Button>
          )}
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
