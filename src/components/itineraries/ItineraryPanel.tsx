import {
  Box,
  Button,
  Card,
  CardBody,
  CardHeader,
  HStack,
  VStack,
  Text,
  Heading,
  Icon,
  IconButton,
  useColorModeValue,
  FormControl,
  FormLabel,
  Input,
  Divider,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
} from "@chakra-ui/react";
import {
  TimeIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronDownIcon,
} from "@chakra-ui/icons";
import { useState } from "react";
import { Itinerary, DailyItinerary } from "@/types/models/itinerary";
import ItineraryItemsPanel from "./ItineraryItemsPanel";
import { getSectionTitle, getSectionIconAndColor } from "@/styles";
import { useItinerary } from "@/hooks/useItinerary";

interface ItineraryPanelProps {
  itinerary: Itinerary;
  onUpdateDailyItinerary: (day: number, data: Partial<DailyItinerary>) => void;
}

export default function ItineraryPanel({
  itinerary,
  onUpdateDailyItinerary,
}: ItineraryPanelProps) {
  const [selectedDay, setSelectedDay] = useState<number>(1);

  // 行程相關函數
  const { isEditingDisabled } = useItinerary();

  // 色彩模式值
  const cardBg = useColorModeValue("white", "gray.800");

  // 獲取標題和圖標配置
  const itineraryIconConfig = getSectionIconAndColor("itinerary");

  // 計算第幾天的日期字串
  const getDate = (day: number) => {
    if (!itinerary) return "";
    const date = new Date(itinerary.departureDate);
    date.setDate(date.getDate() + day - 1);
    return date.toISOString().split("T")[0];
  };

  // 格式化日期顯示
  const formatDate = (day: number) => {
    const date = new Date(itinerary.departureDate);
    date.setDate(date.getDate() + day - 1);
    return date.toLocaleDateString("zh-TW", {
      month: "2-digit",
      day: "2-digit",
      weekday: "short",
    });
  };

  return (
    <Card bg={cardBg} shadow="lg" borderRadius="xl">
      <CardHeader>
        <VStack spacing={4} align="stretch">
          {/* 標題和統計資訊 */}
          <HStack justify="space-between">
            <HStack>
              <VStack align="start" spacing={1}>
                <HStack>
                  {itineraryIconConfig.icon && (
                    <Icon
                      as={itineraryIconConfig.icon}
                      color={itineraryIconConfig.color}
                    />
                  )}
                  <Heading size="md">{getSectionTitle("itinerary")}</Heading>
                </HStack>
                <Text fontSize="sm" color="gray.500">
                  總共 {itinerary.duration} 天行程 | 當前：第 {selectedDay} 天
                </Text>
              </VStack>
            </HStack>

            {/* 混合式天數選擇器：前一天/下一天按鈕 + 前5天用 Chip + 第6天之後用 Menu */}
            <HStack spacing={2}>
              {/* 前一天快速切換按鈕 */}
              <IconButton
                aria-label="前一天"
                icon={<ChevronLeftIcon />}
                size="sm"
                variant="outline"
                borderRadius="full"
                isDisabled={selectedDay <= 1}
                onClick={() => setSelectedDay(Math.max(1, selectedDay - 1))}
                _hover={{
                  bg: "teal.50",
                  borderColor: "teal.300",
                  transform: "scale(1.1)",
                }}
                _disabled={{
                  opacity: 0.3,
                  cursor: "not-allowed",
                }}
                transition="all 0.2s"
              />

              {/* 前5天直接顯示 Chip */}
              {Array.from(
                { length: Math.min(5, itinerary.duration) },
                (_, i) => i + 1,
              ).map((day) => (
                <Button
                  key={day}
                  size="sm"
                  variant={selectedDay === day ? "solid" : "outline"}
                  colorScheme={selectedDay === day ? "teal" : "gray"}
                  onClick={() => setSelectedDay(day)}
                  borderRadius="full"
                  px={4}
                  _hover={{
                    transform: "scale(1.05)",
                    shadow: "md",
                  }}
                  transition="all 0.2s"
                >
                  第 {day} 天
                </Button>
              ))}

              {/* 如果超過5天，第6天之後用 Menu */}
              {itinerary.duration > 5 && (
                <Menu>
                  <MenuButton
                    as={Button}
                    rightIcon={<ChevronDownIcon />}
                    variant="outline"
                    size="sm"
                    borderRadius="full"
                    px={4}
                    colorScheme={selectedDay > 5 ? "teal" : "gray"}
                  >
                    {selectedDay > 5 ? `第 ${selectedDay} 天` : "更多"}
                  </MenuButton>
                  <MenuList>
                    {Array.from(
                      { length: itinerary.duration - 5 },
                      (_, i) => i + 6,
                    ).map((day) => (
                      <MenuItem key={day} onClick={() => setSelectedDay(day)}>
                        第 {day} 天
                      </MenuItem>
                    ))}
                  </MenuList>
                </Menu>
              )}

              {/* 下一天快速切換按鈕 */}
              <IconButton
                aria-label="下一天"
                icon={<ChevronRightIcon />}
                size="sm"
                variant="outline"
                borderRadius="full"
                isDisabled={selectedDay >= itinerary.duration}
                onClick={() =>
                  setSelectedDay(Math.min(itinerary.duration, selectedDay + 1))
                }
                _hover={{
                  bg: "teal.50",
                  borderColor: "teal.300",
                  transform: "scale(1.1)",
                }}
                _disabled={{
                  opacity: 0.3,
                  cursor: "not-allowed",
                }}
                transition="all 0.2s"
              />
            </HStack>
          </HStack>

          {/* 當前天數資訊 */}
          <Divider />
          <HStack spacing={3}>
            <Box w={4} h={4} bg="teal.500" borderRadius="full" />
            <VStack align="start" spacing={1}>
              <Heading size="md" color="teal.600">
                第 {selectedDay} 天行程
              </Heading>
              <Text fontSize="sm" color="gray.500">
                {formatDate(selectedDay)} | {getDate(selectedDay)}
              </Text>
            </VStack>
          </HStack>
        </VStack>
      </CardHeader>

      <CardBody pt={0}>
        <VStack spacing={4} align="stretch">
          {(() => {
            const date = getDate(selectedDay);
            const dailyItinerary = itinerary.dailyItineraries.find(
              (d) => d.date === date,
            );

            return (
              <>
                {/* 基本資訊設定 */}
                <Card variant="outline" borderRadius="lg" bg="gray.50">
                  <CardHeader>
                    <Heading size="sm" color="gray.700">
                      📝 當日基本資訊
                    </Heading>
                  </CardHeader>
                  <CardBody pt={0}>
                    <VStack spacing={4} align="stretch">
                      <FormControl>
                        <HStack spacing={3} align="center" mb={2}>
                          <FormLabel fontWeight="bold" color="gray.600" mb={0}>
                            當日標題
                          </FormLabel>
                          <Button
                            size="sm"
                            colorScheme="teal"
                            variant="outline"
                            onClick={() => {
                              // 產生標題的函數
                              const attractions =
                                dailyItinerary?.items?.attractions || [];
                              if (attractions.length > 0) {
                                const generatedTitle = attractions
                                  .map((attraction: any) => attraction.name)
                                  .join(" － ");
                                onUpdateDailyItinerary(selectedDay, {
                                  title: generatedTitle,
                                });
                              }
                            }}
                            disabled={
                              isEditingDisabled(itinerary.orderStatus) ||
                              !dailyItinerary?.items?.attractions?.length
                            }
                            _hover={{
                              bg: "teal.50",
                              transform: "scale(1.05)",
                            }}
                            transition="all 0.2s"
                          >
                            產生
                          </Button>
                        </HStack>
                        <Input
                          value={dailyItinerary?.title || ""}
                          onChange={(e) =>
                            onUpdateDailyItinerary(selectedDay, {
                              title: e.target.value,
                            })
                          }
                          placeholder="輸入當天行程標題，例如：東京都市觀光"
                          size="md"
                          bg="white"
                          disabled={isEditingDisabled(itinerary.orderStatus)}
                        />
                      </FormControl>

                      <FormControl>
                        <FormLabel fontWeight="bold" color="gray.600">
                          行程描述
                        </FormLabel>
                        <Input
                          value={dailyItinerary?.description || ""}
                          onChange={(e) =>
                            onUpdateDailyItinerary(selectedDay, {
                              description: e.target.value,
                            })
                          }
                          placeholder="輸入當天行程描述，例如：參觀淺草寺，體驗傳統文化"
                          size="md"
                          bg="white"
                          disabled={isEditingDisabled(itinerary.orderStatus)}
                        />
                      </FormControl>
                    </VStack>
                  </CardBody>
                </Card>

                {/* 行程項目安排 */}
                <Card variant="outline" borderRadius="lg">
                  <CardHeader>
                    <Heading size="sm" color="gray.700">
                      🗓️ 行程項目安排
                    </Heading>
                  </CardHeader>
                  <CardBody pt={0}>
                    {/* 三個類別水平排列 */}
                    <HStack spacing={8} align="start">
                      {/* 景點安排 */}
                      <Box flex="1">
                        <ItineraryItemsPanel
                          type="attractions"
                          title="景點安排"
                          selectedItems={
                            dailyItinerary?.items?.attractions || []
                          }
                          onChange={(attractions: any[]) => {
                            onUpdateDailyItinerary(selectedDay, {
                              items: {
                                attractions: attractions,
                                hotels: dailyItinerary?.items?.hotels || [],
                                meals: dailyItinerary?.items?.meals || [],
                              },
                            });
                          }}
                        />
                      </Box>

                      {/* 餐食安排 */}
                      <Box flex="1">
                        <ItineraryItemsPanel
                          type="meals"
                          title="餐食安排"
                          selectedItems={dailyItinerary?.items?.meals || []}
                          onChange={(meals: any[]) => {
                            onUpdateDailyItinerary(selectedDay, {
                              items: {
                                attractions:
                                  dailyItinerary?.items?.attractions || [],
                                hotels: dailyItinerary?.items?.hotels || [],
                                meals: meals,
                              },
                            });
                          }}
                        />
                      </Box>

                      {/* 住宿安排 */}
                      <Box flex="1">
                        <ItineraryItemsPanel
                          type="hotels"
                          title="住宿安排"
                          selectedItems={dailyItinerary?.items?.hotels || []}
                          singleSelect={true}
                          onChange={(hotels: any[]) => {
                            onUpdateDailyItinerary(selectedDay, {
                              items: {
                                attractions:
                                  dailyItinerary?.items?.attractions || [],
                                hotels: hotels,
                                meals: dailyItinerary?.items?.meals || [],
                              },
                            });
                          }}
                        />
                      </Box>
                    </HStack>
                  </CardBody>
                </Card>
              </>
            );
          })()}
        </VStack>
      </CardBody>
    </Card>
  );
}
