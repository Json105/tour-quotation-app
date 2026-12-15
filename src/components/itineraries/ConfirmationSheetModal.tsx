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
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Card,
  CardHeader,
  CardBody,
  Divider,
  Badge,
  useToast,
} from "@chakra-ui/react";
import { Itinerary, ConfirmationSheet } from "@/types/models/itinerary";
import { useItinerary } from "@/hooks/useItinerary";

interface ConfirmationSheetModalProps {
  isOpen: boolean;
  onClose: () => void;
  itinerary: Itinerary;
  onUpdate: (confirmationSheet: ConfirmationSheet) => void;
}

export default function ConfirmationSheetModal({
  isOpen,
  onClose,
  itinerary,
  onUpdate,
}: ConfirmationSheetModalProps) {
  // 使用 useItinerary hook 取得共用函數
  const { formatFlightDate, formatFlightTime, formatFlightDateTime } =
    useItinerary();
  const toast = useToast();
  const hasShownSaveToastRef = useRef(false);

  // 預設注意事項內容
  const defaultImportantNotes = `# 入境日本須知

日本入境目前採取紙本海關單或線上申請 Visit Japan Web 二擇一即可。

- **Visit Japan Web 申請網址**：[https://www.vjw.digital.go.jp](https://www.vjw.digital.go.jp)  
- **Visit Japan Web 操作教學**：[官方教學手冊](https://www.vjw.digital.go.jp/manual/main/visitjapanweb_manual_zh-cmn-Hant.html)
- 透過 Visit Japan Web 線上作業可加速通關流程，但如您仍希望透過傳統海關單方式入境日本，亦可告知我們寄送給您，或機上或目的地機場均可免費索取。  
- 如 Visit Japan Web 有操作上的問題，也歡迎隨時聯繫我們協助您。  
- Visit Japan Web 適用於日本所有機場及海港入境。  
- 每位旅客需使用自己手機註冊，入境及過海關時出示 QR Code 給審查人員。  
- 嬰兒、兒童等或無法自行辦理手續的旅客，可登錄為「同行家人」。  
- 若需簽證入境日本者，請事先申請好簽證後再填寫 VJW。（台灣為免簽國）

## 注意事項

- 日本領土幅員遼闊，部分地區（如北海道、東北、北陸或九州）車程時間可能較長，請於行程規劃時充分了解車程距離。  
- 若因班機延誤，第一天抵達時間太晚，無法於住宿飯店或原訂餐廳享用晚餐時，將會另外就近安排晚餐。  
- 若受交通堵塞或其他不可預期突發狀況影響，致行程無法依原訂計畫安排時，將會由司導與貴賓商議，適度調整景點停留時間或順序。  
- 賞櫻、賞花、賞楓等行程安排乃根據過往經驗預測花期，但每年氣候不盡相同，若遇花卉已凋謝或尚未綻開，除已事先預約之遊船或鐵道行程外，其餘賞花行程均可現地與司導商議調整。  
- 日本冬天下雪機率高，若遇機場關閉或道路封閉影響原訂行程時，將視交通狀況調整行程內容或刪減部分行程，費用依實際增加或減少計算增補或退還。  
- 各類戶外活動（點燈、花火、祭典、展覽、表演、球賽等）或遊船／纜車／熱氣球／火車／摩天輪／樂園設施及採果活動，可能因天候或其他不可抗力因素臨時變動或取消，請以主辦單位公布為準。  
- 因氣候無法預測，若遇大風雪、火山、颱風、地震等突發情況，將以貴賓安全為優先，並採取緊急應變措施。  
- 日本新入境審查手續自2007年11月20日起實施，旅客需提供指紋及拍攝臉部照片並接受審查，拒絕配合者將不獲准入境。  
- 日本國土交通省為防止遊覽車司機過勞駕駛，法規規定每日行車時間不得超過10小時（以車庫實際發車時間至回抵車庫時間為準）。  
- 基於安全，自2008年6月1日起，日本交通法規規定所有乘客（包含後座）均需繫上安全帶。  
- 冬季行程若需於雪地行走，請準備防滑鞋子，以策安全。  
- 日本素食以「非肉即素」為主（可食蔥、薑、蒜、蛋、奶等），多以蔬菜、豆腐、水果料理為主，建議素食貴賓可自備素食罐頭或泡麵，以備不時之需。  

## 房型安排說明

- 日本飯店雙人房基本以兩床房型為主，如需大床房型請事先提出需求，我們將盡量為您安排。  
- 飯店以兩人一室為基準，如需三人房或四人房，多數飯店以雙人房加床形式提供，加床可能為沙發床或行軍床，視飯店提供為準。  
- 單數旅客可選擇同房不加價，但以加床方式安排；或指定入住單人房，需補單人房差價。  
- 日本多數飯店要求 7 歲以上孩童佔床；未滿 7 歲孩童可選擇不佔床與大人同住，費用請另詢。  
- 洋式房加床或不佔床名額多以1名為限，或雙人房每房不得超過3人入住，如有特殊需求請提前告知。  
- 特殊需求（相鄰房、連通房、高樓層、吸菸／非吸菸等）請提前提出，我們將盡量協助安排，但實際提供仍以飯店回覆為準。  

## 泡溫泉須知

- **入浴前後注意**  
  - 飢餓、剛用餐、飲酒、用腦過度、激烈運動後、心跳過快、睡眠不足等情況請勿入浴。  
  - 孕婦、月經期、心血管疾病、癌症、傳染病、高熱、皮膚病或傷口者不適合泡湯。  

- **泡湯禮儀**  
  1. 入浴前必須先將身體沖洗乾淨。  
  2. 泡湯時需全裸，禁止穿泳裝或將毛巾帶入湯池。  
  3. 長髮者請將頭髮盤起或戴浴帽，髮束不可入水。  
  4. 部分飯店因風俗或衛生考量，謝絕有刺青者進入公共澡堂（可使用個人湯屋，可能另計價），請事前確認或現場詢問。  

- **安全守則**  
  - 初次入池前應先以熱水淋濕四肢及軀幹，避免突然浸入高溫湯池。  
  - 泡湯每次以不超過15分鐘為限，每日最多3次，避免皮膚水分油分流失。  
  - 若感不適，應緩慢起身並沖涼，切勿突然站立以免暈眩跌倒。  
  - 泡湯前後應適量補充水分；除特別標示，一般溫泉水不可飲用。  

## 相關旅遊資訊說明

- **電壓參考**：日本當地電壓為 100V、頻率 60Hz，插座與臺灣相同，無需轉換插頭或變壓器。  
- **時差參考**：臺灣時間 +1 小時，如臺灣 14:00 = 日本 15:00。  
- **匯率幣值參考**：  
  - 國際機場、各大銀行或觀光飯店可兌換外幣，請注意匯率每日變動。  
  - 多數銀行於上午 10:00 公布美元匯率，11:00 公布其他貨幣匯率，兌換業務至下午 15:00。  
  - 日本機場兌換處一般營業時間為 06:30–23:00（依各處規定）；一般銀行為週一至週五 09:00–15:00，週末及國定假日休息。  

- **電話通訊**：  
  - 日本公共電話為綠色，可投 10 日圓、100 日圓硬幣或使用電話卡。  
  - 撥日本→台灣：「002 + 81 + 區碼(去0) + 電話號碼」  
  - 撥台灣→日本：「001 + 010 + 886 + 區碼(去0) + 電話號碼」  

- **季節氣候**：  
  - 日本屬溫帶海洋性氣候，北端亞寒帶，南端亞熱帶。  
  - 雨季：約6月中旬至7月中旬。  
  - 春秋涼爽建議攜帶外套；夏季以輕便短袖為主；冬季需保暖外套或厚毛衣。  
  - 冬季：12–2月；春季：3–5月；夏季：6–8月；秋季：9–11月。  

- **駐日代表處**  
  - **台北駐日經濟文化代表處**  
    - 辦公時間：週一–週五 09:00–12:00、13:00–18:00  
    - 地址：〒108-0071 東京都港區白金台5丁目20-2  
    - 電話：03-3280-7811  
    - 緊急聯絡：080-6552-4764、080-6557-8796  
    - 旅外救助專線：001-800-0885-0885  
    - 海外救援：001+010+886+2-2511-9266  
    - 緊急呼叫：警察 110、火警/急救 119、醫院資訊 (03) 5285-8181、協助熱線 0570-000-911  
    - 網址：[http://www.taiwanembassy.org/jp/](http://www.taiwanembassy.org/jp/)  

- **免稅資訊（自 2023 年 4 月起）**  
  - 針對外國籍非日本在住短期滯留旅客（含一般免簽、外交、公用簽證），消耗品及一般品均可享免稅資格。  
  - **消耗品**（食品、飲料、水果、化妝品、藥品、健康食品、酒類等）：  
    - 同一家店同日購物金額滿 5,000 日圓（未稅）以上，且不超過 50 萬日圓。  
    - 店家使用膠帶封箱／封袋，不可自行拆封，離境前不可破損。  
    - 包裝須標明內容，袋子透明可見，並附購買紀錄。  
  - **一般品**（家電、衣物、鞋類、包包、珠寶、鐘錶、工藝品等）：  
    - 同條件購物滿 5,000 日圓（未稅）以上。  
    - 同消耗品封裝、標示及離境規定。  
  - **辦理流程**：  
    1. 出示護照或 VJW QR Code。  
    2. 店家確認非日本在住身分並說明免稅事項。  
    3. 購買完成後店家膠帶封箱並電子提交紀錄至日本國稅廳，保存 7 年。  
    4. 出境時於稅關檢查處出示護照即可。  
  - **其他**：  
    - 同一家店內之消耗品與一般品可合併計算；同百貨不同店家也可累計。  
    - 若以托運行李方式出境，免稅品行李需於海關檢查。  
    - 免稅品不可在日本國內拆封使用或用於營業／銷售目的。  
    - 免稅手續須於購買當日辦理，逾期無法辦理。  
    - 入境日本超過 6 個月以上者不可享免稅。  
`;

  // 初始化表單資料
  const [formData, setFormData] = useState<ConfirmationSheet>({
    orderNumber: "",
    groupNumber: "",
    reportTime: "",
    reportLocation: "",
    localContact: "",
    destinationContact: "",
    notes: "",
    transportationInfo: "",
    importantNotes: defaultImportantNotes,
  });

  // 判斷是否為第一次編輯確認單
  const isFirstTimeEdit = !itinerary.confirmationSheet;

  // 當 modal 開啟時，載入現有資料
  useEffect(() => {
    if (isOpen) {
      // 重置 toast 提示狀態
      hasShownSaveToastRef.current = false;

      if (itinerary.confirmationSheet) {
        // 確保所有屬性都有預設值，避免 undefined 造成受控元件問題
        setFormData({
          orderNumber: itinerary.confirmationSheet.orderNumber || "",
          groupNumber: itinerary.confirmationSheet.groupNumber || "",
          reportTime: itinerary.confirmationSheet.reportTime || "",
          reportLocation: itinerary.confirmationSheet.reportLocation || "",
          localContact: itinerary.confirmationSheet.localContact || "",
          destinationContact:
            itinerary.confirmationSheet.destinationContact || "",
          notes: itinerary.confirmationSheet.notes || "",
          transportationInfo:
            itinerary.confirmationSheet.transportationInfo || "",
          importantNotes:
            itinerary.confirmationSheet.importantNotes || defaultImportantNotes,
        });
      } else {
        // 如果沒有現有資料，重置為預設值
        setFormData({
          orderNumber: "",
          groupNumber: "",
          reportTime: "",
          reportLocation: "",
          localContact: "",
          destinationContact: "",
          notes: "",
          transportationInfo: "",
          importantNotes: defaultImportantNotes,
        });
      }
    }
  }, [isOpen, itinerary.confirmationSheet, defaultImportantNotes]);

  // 處理輸入變更
  const handleInputChange = (field: keyof ConfirmationSheet, value: string) => {
    const updatedData = {
      ...formData,
      [field]: value,
    };
    setFormData(updatedData);
    onUpdate(updatedData); // 即時更新
  };

  // 處理建立確認單
  const handleCreate = () => {
    onUpdate(formData); // 儲存目前的表單資料
    toast({
      title: "✅ 建立成功",
      description: "確認單已建立完成，記得按下左方「儲存變更」按鈕以生效",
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

  // 計算回程日期
  const getReturnDate = () => {
    const departureDate = new Date(itinerary.departureDate);
    const returnDate = new Date(departureDate);
    returnDate.setDate(departureDate.getDate() + itinerary.duration - 1);
    return returnDate.toLocaleDateString("zh-TW");
  };

  // 格式化日期
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("zh-TW");
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="6xl" scrollBehavior="inside">
      <ModalOverlay />
      <ModalContent maxH="90vh">
        <ModalHeader fontSize="2xl" fontWeight="bold" textAlign="center">
          {isFirstTimeEdit ? "建立確認單" : "編輯確認單"}
        </ModalHeader>
        <ModalCloseButton />

        <ModalBody>
          <VStack spacing={8} align="stretch">
            {/* 行程名稱 */}
            <Box textAlign="center">
              <Text fontSize="xl" fontWeight="bold" color="blue.600">
                {itinerary.name}
              </Text>
            </Box>

            {/* 主要資訊表格 */}
            <Card variant="outline">
              <CardHeader>
                <Text fontSize="lg" fontWeight="bold">
                  主要資訊
                </Text>
              </CardHeader>
              <CardBody>
                <Table variant="simple" size="md">
                  <Tbody>
                    <Tr>
                      <Td fontWeight="bold" width="150px">
                        訂單編號
                      </Td>
                      <Td>
                        <Input
                          value={formData.orderNumber}
                          onChange={(e) =>
                            handleInputChange("orderNumber", e.target.value)
                          }
                          placeholder="請輸入訂單編號"
                        />
                      </Td>
                      <Td fontWeight="bold" width="150px">
                        團號
                      </Td>
                      <Td>
                        <Input
                          value={formData.groupNumber}
                          onChange={(e) =>
                            handleInputChange("groupNumber", e.target.value)
                          }
                          placeholder="請輸入團號"
                        />
                      </Td>
                    </Tr>
                    <Tr>
                      <Td fontWeight="bold">出發日期</Td>
                      <Td>{formatDate(itinerary.departureDate)}</Td>
                      <Td fontWeight="bold">回程日期</Td>
                      <Td>{getReturnDate()}</Td>
                    </Tr>
                    <Tr>
                      <Td fontWeight="bold">報到時間</Td>
                      <Td>
                        <Input
                          value={formData.reportTime}
                          onChange={(e) =>
                            handleInputChange("reportTime", e.target.value)
                          }
                          placeholder="請輸入報到時間"
                        />
                      </Td>
                      <Td fontWeight="bold">報到地點</Td>
                      <Td>
                        <Input
                          value={formData.reportLocation}
                          onChange={(e) =>
                            handleInputChange("reportLocation", e.target.value)
                          }
                          placeholder="請輸入報到地點"
                        />
                      </Td>
                    </Tr>
                    <Tr>
                      <Td fontWeight="bold">台北聯絡人</Td>
                      <Td>
                        <Input
                          value={formData.localContact}
                          onChange={(e) =>
                            handleInputChange("localContact", e.target.value)
                          }
                          placeholder="請輸入台北聯絡人"
                        />
                      </Td>
                      <Td fontWeight="bold">當地聯絡人</Td>
                      <Td>
                        <Input
                          value={formData.destinationContact}
                          onChange={(e) =>
                            handleInputChange(
                              "destinationContact",
                              e.target.value,
                            )
                          }
                          placeholder="請輸入當地聯絡人"
                        />
                      </Td>
                    </Tr>
                    <Tr>
                      <Td fontWeight="bold">備註</Td>
                      <Td colSpan={3}>
                        <Textarea
                          value={formData.notes}
                          onChange={(e) =>
                            handleInputChange("notes", e.target.value)
                          }
                          placeholder="請輸入備註（支援 Markdown 格式）"
                          rows={3}
                        />
                      </Td>
                    </Tr>
                  </Tbody>
                </Table>
              </CardBody>
            </Card>

            {/* 班機時刻表 */}
            <Card variant="outline">
              <CardHeader>
                <Text fontSize="lg" fontWeight="bold">
                  班機時刻表
                </Text>
              </CardHeader>
              <CardBody>
                <Table variant="simple" size="sm">
                  <Thead>
                    <Tr>
                      <Th>航段</Th>
                      <Th>日期</Th>
                      <Th>班次</Th>
                      <Th>出發地</Th>
                      <Th>目的地</Th>
                      <Th>出發時間</Th>
                      <Th>抵達時間</Th>
                    </Tr>
                  </Thead>
                  <Tbody>
                    {itinerary.flights.flatMap((flight, flightIndex) => {
                      const rows = [];

                      // 去程航班
                      rows.push(
                        <Tr key={`${flight.id}-outbound`}>
                          <Td>
                            <Badge colorScheme="blue" variant="solid">
                              去程
                            </Badge>
                          </Td>
                          <Td>{formatFlightDate(flight.departureTime)}</Td>
                          <Td>{flight.flightNumber}</Td>
                          <Td>{flight.departureAirport}</Td>
                          <Td>{flight.arrivalAirport}</Td>
                          <Td>{formatFlightDateTime(flight.departureTime)}</Td>
                          <Td>{formatFlightDateTime(flight.arrivalTime)}</Td>
                        </Tr>,
                      );

                      // 如果是來回航班，加入回程航班
                      if (flight.type === "來回" && flight.returnFlight) {
                        rows.push(
                          <Tr key={`${flight.id}-return`}>
                            <Td>
                              <Badge colorScheme="orange" variant="solid">
                                回程
                              </Badge>
                            </Td>
                            <Td>
                              {formatFlightDate(
                                flight.returnFlight.departureTime,
                              )}
                            </Td>
                            <Td>{flight.returnFlight.flightNumber}</Td>
                            <Td>{flight.returnFlight.departureAirport}</Td>
                            <Td>{flight.returnFlight.arrivalAirport}</Td>
                            <Td>
                              {formatFlightDateTime(
                                flight.returnFlight.departureTime,
                              )}
                            </Td>
                            <Td>
                              {formatFlightDateTime(
                                flight.returnFlight.arrivalTime,
                              )}
                            </Td>
                          </Tr>,
                        );
                      }

                      return rows;
                    })}
                  </Tbody>
                </Table>
              </CardBody>
            </Card>

            {/* 交通航班資訊 */}
            <Card variant="outline">
              <CardHeader>
                <Text fontSize="lg" fontWeight="bold">
                  交通航班資訊
                </Text>
              </CardHeader>
              <CardBody>
                <Textarea
                  value={formData.transportationInfo}
                  onChange={(e) =>
                    handleInputChange("transportationInfo", e.target.value)
                  }
                  placeholder="請輸入交通航班詳細資訊（支援 Markdown 格式）"
                  rows={6}
                />
              </CardBody>
            </Card>

            {/* 飯店一覽表 */}
            <Card variant="outline">
              <CardHeader>
                <Text fontSize="lg" fontWeight="bold">
                  飯店一覽表
                </Text>
              </CardHeader>
              <CardBody>
                <Table variant="simple" size="sm">
                  <Thead>
                    <Tr>
                      <Th>日期</Th>
                      <Th>飯店名稱</Th>
                      <Th>餐食</Th>
                    </Tr>
                  </Thead>
                  <Tbody>
                    {itinerary.dailyItineraries.map((daily) =>
                      daily.items.hotels.map((hotel, index) => (
                        <Tr key={`${daily.date}-${index}`}>
                          <Td>{formatDate(daily.date)}</Td>
                          <Td>{hotel.name}</Td>
                          <Td>{hotel.mealType}</Td>
                        </Tr>
                      )),
                    )}
                  </Tbody>
                </Table>
              </CardBody>
            </Card>

            {/* 行程規劃 */}
            <Card variant="outline">
              <CardHeader>
                <Text fontSize="lg" fontWeight="bold">
                  行程規劃
                </Text>
              </CardHeader>
              <CardBody>
                <VStack spacing={4} align="stretch">
                  {itinerary.dailyItineraries.map((daily, dayIndex) => (
                    <Box key={daily.date}>
                      <Text
                        fontSize="md"
                        fontWeight="bold"
                        color="blue.600"
                        mb={3}
                      >
                        第{dayIndex + 1}天 - {formatDate(daily.date)}
                      </Text>
                      <Table variant="simple" size="sm" mb={4}>
                        <Thead>
                          <Tr>
                            <Th width="80px">順序</Th>
                            <Th>景點名稱</Th>
                            <Th>描述</Th>
                          </Tr>
                        </Thead>
                        <Tbody>
                          {daily.items.attractions.map((attraction, index) => (
                            <Tr key={attraction.id}>
                              <Td>{index + 1}</Td>
                              <Td>{attraction.name}</Td>
                              <Td>{attraction.description || "-"}</Td>
                            </Tr>
                          ))}
                        </Tbody>
                      </Table>
                      {dayIndex < itinerary.dailyItineraries.length - 1 && (
                        <Divider />
                      )}
                    </Box>
                  ))}
                </VStack>
              </CardBody>
            </Card>

            {/* 注意事項 */}
            <Card variant="outline">
              <CardHeader>
                <Text fontSize="lg" fontWeight="bold">
                  注意事項
                </Text>
              </CardHeader>
              <CardBody>
                <Textarea
                  value={formData.importantNotes}
                  onChange={(e) =>
                    handleInputChange("importantNotes", e.target.value)
                  }
                  placeholder="請輸入重要注意事項（支援 Markdown 格式：# 標題、**粗體**、*斜體*、[連結](網址)、- 列表等）"
                  rows={30}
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
              <Button colorScheme="blue" onClick={handleCreate}>
                建立確認單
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
