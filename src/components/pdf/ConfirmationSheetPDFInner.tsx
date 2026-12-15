import React from "react";
import { Document, Page, Text, View } from "@react-pdf/renderer";
import { Itinerary } from "@/types/models/itinerary";
import {
  pdfStyles,
  PDFHeader,
  PDFFooter,
  splitTextToSegments,
} from "./PDFDocument";
import {
  formatDateForPDF as formatDate,
  formatFlightDate,
  formatFlightDateTime,
  getReturnDateForPDF as getReturnDate,
} from "@/lib/dateFormatters";
import {
  parseMarkdownForPDF,
  MarkdownElement,
  hasMarkdownFormatting,
} from "@/lib/markdownUtils";

interface ConfirmationSheetPDFInnerProps {
  itinerary: Itinerary;
}

const ConfirmationSheetPDFInner: React.FC<ConfirmationSheetPDFInnerProps> = ({
  itinerary,
}) => {
  const confirmationSheet = itinerary.confirmationSheet;

  if (!confirmationSheet) {
    return (
      <Document>
        <Page size="A4" style={pdfStyles.page}>
          <Text style={pdfStyles.title}>確認單資料不完整</Text>
        </Page>
      </Document>
    );
  }

  // 獲取餐食時段標籤
  const getMealTimeLabel = (mealName: string, index: number) => {
    const lowerName = mealName.toLowerCase();
    if (lowerName.includes("早餐") || lowerName.includes("breakfast"))
      return "早餐";
    if (lowerName.includes("午餐") || lowerName.includes("lunch"))
      return "午餐";
    if (lowerName.includes("晚餐") || lowerName.includes("dinner"))
      return "晚餐";

    // 根據順序判斷
    if (index === 0) return "早餐";
    if (index === 1) return "午餐";
    return "晚餐";
  };

  // 渲染 Markdown 元素（用於 PDF）
  const renderMarkdownElement = (
    element: MarkdownElement,
    index: number,
  ): React.ReactNode => {
    const key = `md-${index}`;

    switch (element.type) {
      case "heading":
        if (element.content) {
          const headingFontSize =
            element.level === 1 ? 14 : element.level === 2 ? 13 : 12;
          const segments = splitTextToSegments(element.content);
          return (
            <View
              key={key}
              style={{
                marginTop: element.level === 1 ? 16 : 12,
                marginBottom: 8,
                borderBottom:
                  element.level === 1 ? "1 solid #2563EB" : undefined,
                paddingBottom: element.level === 1 ? 4 : undefined,
                flexDirection: "row",
                flexWrap: "wrap",
              }}
            >
              {segments.map((segment, segIndex) => (
                <Text
                  key={`heading-seg-${segIndex}`}
                  style={{
                    fontSize: headingFontSize,
                    fontWeight: "bold",
                    color: "#2563EB",
                  }}
                >
                  {segment}
                </Text>
              ))}
            </View>
          );
        }
        return null;

      case "paragraph":
        if (element.children) {
          return (
            <View
              key={key}
              style={{
                marginBottom: 8,
                flexDirection: "row",
                flexWrap: "wrap",
              }}
            >
              {element.children.map((child, childIndex) =>
                renderMarkdownElement(child, childIndex),
              )}
            </View>
          );
        }
        return null;

      case "text":
        if (element.content) {
          const segments = splitTextToSegments(element.content);
          return (
            <View key={key} style={{ flexDirection: "row", flexWrap: "wrap" }}>
              {segments.map((segment, segIndex) => (
                <Text
                  key={`text-seg-${segIndex}`}
                  style={{ fontSize: 11, color: "#4A5568", lineHeight: 1.6 }}
                >
                  {segment}
                </Text>
              ))}
            </View>
          );
        }
        return null;

      case "strong":
        if (element.content) {
          const segments = splitTextToSegments(element.content);
          return (
            <View key={key} style={{ flexDirection: "row", flexWrap: "wrap" }}>
              {segments.map((segment, segIndex) => (
                <Text
                  key={`strong-seg-${segIndex}`}
                  style={{ fontSize: 11, fontWeight: "bold", color: "#2563EB" }}
                >
                  {segment}
                </Text>
              ))}
            </View>
          );
        }
        return null;

      case "em":
        if (element.content) {
          const segments = splitTextToSegments(element.content);
          return (
            <View key={key} style={{ flexDirection: "row", flexWrap: "wrap" }}>
              {segments.map((segment, segIndex) => (
                <Text
                  key={`em-seg-${segIndex}`}
                  style={{
                    fontSize: 11,
                    fontStyle: "italic",
                    color: "#4A5568",
                  }}
                >
                  {segment}
                </Text>
              ))}
            </View>
          );
        }
        return null;

      case "link":
        if (element.content) {
          const linkText = `${element.content} (${element.href})`;
          const segments = splitTextToSegments(linkText);
          return (
            <View key={key} style={{ flexDirection: "row", flexWrap: "wrap" }}>
              {segments.map((segment, segIndex) => (
                <Text
                  key={`link-seg-${segIndex}`}
                  style={{
                    fontSize: 11,
                    color: "#3182CE",
                    textDecoration: "underline",
                  }}
                >
                  {segment}
                </Text>
              ))}
            </View>
          );
        }
        return null;

      case "list":
        return (
          <View key={key} style={{ marginBottom: 8, paddingLeft: 16 }}>
            {element.children?.map((listItem, listIndex) => (
              <View
                key={`list-${index}-${listIndex}`}
                style={{
                  flexDirection: "row",
                  marginBottom: 4,
                  alignItems: "flex-start",
                }}
              >
                <Text
                  style={{
                    fontSize: 11,
                    color: "#4A5568",
                    marginRight: 8,
                    marginTop: 1,
                  }}
                >
                  {element.ordered ? `${listIndex + 1}.` : "•"}
                </Text>
                <View
                  style={{
                    flex: 1,
                    flexDirection: "row",
                    flexWrap: "wrap",
                    alignItems: "flex-start",
                  }}
                >
                  {listItem.children?.map((child, childIndex) =>
                    renderMarkdownElement(child, childIndex),
                  )}
                </View>
              </View>
            ))}
          </View>
        );

      case "hr":
        return (
          <View
            key={key}
            style={{
              height: 1,
              backgroundColor: "#E2E8F0",
              marginVertical: 12,
              width: "100%",
            }}
          />
        );

      default:
        return null;
    }
  };

  // 渲染 Markdown 文字（智能判斷是否為 markdown 格式）
  const renderMarkdownText = (text: string) => {
    if (hasMarkdownFormatting(text)) {
      // 如果包含 markdown 格式，使用 markdown 渲染
      const elements = parseMarkdownForPDF(text);
      return (
        <View>
          {elements.map((element, index) =>
            renderMarkdownElement(element, index),
          )}
        </View>
      );
    } else {
      // 如果沒有 markdown 格式，使用原有的 renderLongText 函數
      return renderLongText(text);
    }
  };

  // 處理大量文字的函數，使用flexWrap策略
  const renderLongText = (text: string) => {
    // 先按雙換行分割段落
    const paragraphs = text.split("\n\n").filter((p) => p.trim());

    return paragraphs.map((paragraph, pIndex) => {
      const trimmedParagraph = paragraph.trim();

      // 檢查是否為項目符號格式（以數字+句號或•開頭）
      const isBulletPoint = /^(\d+\.|•|・|\*|-)\s/.test(trimmedParagraph);

      if (isBulletPoint) {
        // 處理項目符號
        const bulletLines = trimmedParagraph
          .split("\n")
          .filter((line) => line.trim());
        return (
          <View key={`bullet-${pIndex}`} style={{ marginBottom: 8 }}>
            {bulletLines.map((bulletLine, bIndex) => {
              const segments = splitTextToSegments(bulletLine.trim());
              return (
                <View
                  key={`bullet-line-${pIndex}-${bIndex}`}
                  style={[
                    pdfStyles.bulletPoint,
                    {
                      flexDirection: "row",
                      flexWrap: "wrap",
                      justifyContent: "flex-start",
                      alignItems: "flex-start",
                      marginBottom: 6,
                    },
                  ]}
                >
                  {segments.map((segment, segIndex) => (
                    <Text
                      key={`bullet-seg-${pIndex}-${bIndex}-${segIndex}`}
                      style={{
                        fontSize: 11,
                        color: "#4A5568",
                        lineHeight: 1.6,
                      }}
                    >
                      {segment}
                    </Text>
                  ))}
                </View>
              );
            })}
          </View>
        );
      } else {
        // 處理一般段落
        const lines = trimmedParagraph
          .split("\n")
          .filter((line) => line.trim());
        return (
          <View key={`para-${pIndex}`} style={{ marginBottom: 10 }}>
            {lines.map((line, lIndex) => {
              const segments = splitTextToSegments(line.trim());
              return (
                <View
                  key={`para-line-${pIndex}-${lIndex}`}
                  style={[
                    pdfStyles.paragraph,
                    {
                      flexDirection: "row",
                      flexWrap: "wrap",
                      justifyContent: "flex-start",
                      alignItems: "flex-start",
                      marginBottom: 6,
                    },
                  ]}
                >
                  {segments.map((segment, segIndex) => (
                    <Text
                      key={`para-seg-${pIndex}-${lIndex}-${segIndex}`}
                      style={{
                        fontSize: 11,
                        color: "#4A5568",
                        lineHeight: 1.7,
                      }}
                    >
                      {segment}
                    </Text>
                  ))}
                </View>
              );
            })}
          </View>
        );
      }
    });
  };

  return (
    <Document>
      <Page size="A4" style={pdfStyles.page}>
        {/* 頁首 */}
        <PDFHeader quotationType={itinerary.quotationType} />

        {/* 標題區域 */}
        <View style={pdfStyles.section}>
          <Text style={pdfStyles.title}>行程確認單</Text>
          <Text style={pdfStyles.subtitle}>{itinerary.name}</Text>
          {itinerary.subtitle && (
            <View
              style={{
                justifyContent: "center",
                alignItems: "center",
                marginBottom: 20,
              }}
            >
              {renderMarkdownText(itinerary.subtitle)}
            </View>
          )}
        </View>

        {/* 主要資訊 */}
        <View style={pdfStyles.section}>
          <Text style={pdfStyles.sectionTitle}>主要資訊</Text>
          <View style={pdfStyles.table}>
            <View style={pdfStyles.tableRow}>
              <View style={pdfStyles.tableColHeader}>
                <Text style={pdfStyles.tableCellHeader}>訂單編號</Text>
              </View>
              <View style={pdfStyles.tableCol}>
                <Text style={pdfStyles.tableCell}>
                  {confirmationSheet.orderNumber || "-"}
                </Text>
              </View>
              <View style={pdfStyles.tableColHeader}>
                <Text style={pdfStyles.tableCellHeader}>團號</Text>
              </View>
              <View style={pdfStyles.tableCol}>
                <Text style={pdfStyles.tableCell}>
                  {confirmationSheet.groupNumber || "-"}
                </Text>
              </View>
            </View>
            <View style={pdfStyles.tableRow}>
              <View style={pdfStyles.tableColHeader}>
                <Text style={pdfStyles.tableCellHeader}>出發日期</Text>
              </View>
              <View style={pdfStyles.tableCol}>
                <Text style={pdfStyles.tableCell}>
                  {formatDate(itinerary.departureDate)}
                </Text>
              </View>
              <View style={pdfStyles.tableColHeader}>
                <Text style={pdfStyles.tableCellHeader}>回程日期</Text>
              </View>
              <View style={pdfStyles.tableCol}>
                <Text style={pdfStyles.tableCell}>
                  {getReturnDate(itinerary.departureDate, itinerary.duration)}
                </Text>
              </View>
            </View>
            <View style={pdfStyles.tableRow}>
              <View style={pdfStyles.tableColHeader}>
                <Text style={pdfStyles.tableCellHeader}>報到時間</Text>
              </View>
              <View style={pdfStyles.tableCol}>
                <Text style={pdfStyles.tableCell}>
                  {confirmationSheet.reportTime || "-"}
                </Text>
              </View>
              <View style={pdfStyles.tableColHeader}>
                <Text style={pdfStyles.tableCellHeader}>報到地點</Text>
              </View>
              <View style={pdfStyles.tableCol}>
                <Text style={pdfStyles.tableCell}>
                  {confirmationSheet.reportLocation || "-"}
                </Text>
              </View>
            </View>
            <View style={pdfStyles.tableRow}>
              <View style={pdfStyles.tableColHeader}>
                <Text style={pdfStyles.tableCellHeader}>台北聯絡人</Text>
              </View>
              <View style={pdfStyles.tableCol}>
                <Text style={pdfStyles.tableCell}>
                  {confirmationSheet.localContact || "-"}
                </Text>
              </View>
              <View style={pdfStyles.tableColHeader}>
                <Text style={pdfStyles.tableCellHeader}>當地聯絡人</Text>
              </View>
              <View style={pdfStyles.tableCol}>
                <Text style={pdfStyles.tableCell}>
                  {confirmationSheet.destinationContact || "-"}
                </Text>
              </View>
            </View>
          </View>
          {confirmationSheet.notes && (
            <View style={{ marginTop: 10 }}>
              <Text style={pdfStyles.infoLabel}>備註：</Text>
              {renderMarkdownText(confirmationSheet.notes)}
            </View>
          )}
        </View>

        {/* 班機時刻表 */}
        {itinerary.flights && itinerary.flights.length > 0 && (
          <View style={pdfStyles.section}>
            <Text style={pdfStyles.sectionTitle}>班機時刻表</Text>
            <View style={pdfStyles.table}>
              <View style={pdfStyles.tableRow}>
                <View style={[pdfStyles.tableColHeader, { width: "12%" }]}>
                  <Text style={pdfStyles.tableCellHeader}>航段</Text>
                </View>
                <View style={[pdfStyles.tableColHeader, { width: "15%" }]}>
                  <Text style={pdfStyles.tableCellHeader}>日期</Text>
                </View>
                <View style={[pdfStyles.tableColHeader, { width: "12%" }]}>
                  <Text style={pdfStyles.tableCellHeader}>班次</Text>
                </View>
                <View style={[pdfStyles.tableColHeader, { width: "15%" }]}>
                  <Text style={pdfStyles.tableCellHeader}>出發地</Text>
                </View>
                <View style={[pdfStyles.tableColHeader, { width: "15%" }]}>
                  <Text style={pdfStyles.tableCellHeader}>目的地</Text>
                </View>
                <View style={[pdfStyles.tableColHeader, { width: "15%" }]}>
                  <Text style={pdfStyles.tableCellHeader}>出發時間</Text>
                </View>
                <View style={[pdfStyles.tableColHeader, { width: "16%" }]}>
                  <Text style={pdfStyles.tableCellHeader}>抵達時間</Text>
                </View>
              </View>
              {itinerary.flights.flatMap((flight) => {
                const rows = [];

                // 去程航班
                rows.push(
                  <View
                    key={`${flight.id}-outbound`}
                    style={pdfStyles.tableRow}
                  >
                    <View style={[pdfStyles.tableCol, { width: "12%" }]}>
                      <Text
                        style={[
                          pdfStyles.tableCell,
                          { fontWeight: "bold", color: "#2563EB" },
                        ]}
                      >
                        去程
                      </Text>
                    </View>
                    <View style={[pdfStyles.tableCol, { width: "15%" }]}>
                      <Text style={pdfStyles.tableCell}>
                        {formatFlightDate(flight.departureTime)}
                      </Text>
                    </View>
                    <View style={[pdfStyles.tableCol, { width: "12%" }]}>
                      <Text
                        style={[pdfStyles.tableCell, { fontWeight: "bold" }]}
                      >
                        {flight.flightNumber}
                      </Text>
                    </View>
                    <View style={[pdfStyles.tableCol, { width: "15%" }]}>
                      <Text style={pdfStyles.tableCell}>
                        {flight.departureAirport}
                      </Text>
                    </View>
                    <View style={[pdfStyles.tableCol, { width: "15%" }]}>
                      <Text style={pdfStyles.tableCell}>
                        {flight.arrivalAirport}
                      </Text>
                    </View>
                    <View style={[pdfStyles.tableCol, { width: "15%" }]}>
                      <Text style={pdfStyles.tableCell}>
                        {formatFlightDateTime(flight.departureTime)}
                      </Text>
                    </View>
                    <View style={[pdfStyles.tableCol, { width: "16%" }]}>
                      <Text style={pdfStyles.tableCell}>
                        {formatFlightDateTime(flight.arrivalTime)}
                      </Text>
                    </View>
                  </View>,
                );

                // 如果是來回航班，加入回程航班
                if (flight.type === "來回" && flight.returnFlight) {
                  rows.push(
                    <View
                      key={`${flight.id}-return`}
                      style={pdfStyles.tableRow}
                    >
                      <View style={[pdfStyles.tableCol, { width: "12%" }]}>
                        <Text
                          style={[
                            pdfStyles.tableCell,
                            { fontWeight: "bold", color: "#EA580C" },
                          ]}
                        >
                          回程
                        </Text>
                      </View>
                      <View style={[pdfStyles.tableCol, { width: "15%" }]}>
                        <Text style={pdfStyles.tableCell}>
                          {formatFlightDate(flight.returnFlight.departureTime)}
                        </Text>
                      </View>
                      <View style={[pdfStyles.tableCol, { width: "12%" }]}>
                        <Text
                          style={[pdfStyles.tableCell, { fontWeight: "bold" }]}
                        >
                          {flight.returnFlight.flightNumber}
                        </Text>
                      </View>
                      <View style={[pdfStyles.tableCol, { width: "15%" }]}>
                        <Text style={pdfStyles.tableCell}>
                          {flight.returnFlight.departureAirport}
                        </Text>
                      </View>
                      <View style={[pdfStyles.tableCol, { width: "15%" }]}>
                        <Text style={pdfStyles.tableCell}>
                          {flight.returnFlight.arrivalAirport}
                        </Text>
                      </View>
                      <View style={[pdfStyles.tableCol, { width: "15%" }]}>
                        <Text style={pdfStyles.tableCell}>
                          {formatFlightDateTime(
                            flight.returnFlight.departureTime,
                          )}
                        </Text>
                      </View>
                      <View style={[pdfStyles.tableCol, { width: "16%" }]}>
                        <Text style={pdfStyles.tableCell}>
                          {formatFlightDateTime(
                            flight.returnFlight.arrivalTime,
                          )}
                        </Text>
                      </View>
                    </View>,
                  );
                }

                return rows;
              })}
            </View>
          </View>
        )}

        {/* 交通航班資訊 */}
        {confirmationSheet.transportationInfo && (
          <View style={pdfStyles.section}>
            <Text style={pdfStyles.sectionTitle}>交通航班資訊</Text>
            <View style={pdfStyles.cardSection}>
              {renderMarkdownText(confirmationSheet.transportationInfo)}
            </View>
          </View>
        )}

        {/* 頁尾 */}
        <PDFFooter quotationType={itinerary.quotationType} />
      </Page>

      {/* 第二頁：飯店一覽表和行程規劃 */}
      {/* 第二頁：飯店一覽表和行程規劃 */}
      <Page size="A4" style={pdfStyles.page}>
        {/* 頁首 */}
        <PDFHeader quotationType={itinerary.quotationType} />

        {/* 飯店一覽表 */}
        {itinerary.dailyItineraries &&
          itinerary.dailyItineraries.some(
            (daily) => daily.items.hotels.length > 0,
          ) && (
            <View style={pdfStyles.section}>
              <Text style={pdfStyles.sectionTitle}>飯店一覽表</Text>
              <View style={pdfStyles.table}>
                <View style={pdfStyles.tableRow}>
                  <View style={[pdfStyles.tableColHeader, { width: "30%" }]}>
                    <Text style={pdfStyles.tableCellHeader}>日期</Text>
                  </View>
                  <View style={[pdfStyles.tableColHeader, { width: "50%" }]}>
                    <Text style={pdfStyles.tableCellHeader}>飯店名稱</Text>
                  </View>
                  <View style={[pdfStyles.tableColHeader, { width: "20%" }]}>
                    <Text style={pdfStyles.tableCellHeader}>餐食</Text>
                  </View>
                </View>
                {itinerary.dailyItineraries.flatMap((daily, dailyIndex) =>
                  daily.items.hotels.map((hotel, index) => (
                    <View
                      key={`pdf-hotel-table-${dailyIndex}-${hotel.id}-${index}`}
                      style={pdfStyles.tableRow}
                    >
                      <View style={[pdfStyles.tableCol, { width: "30%" }]}>
                        <Text style={pdfStyles.tableCell}>
                          {formatDate(daily.date)}
                        </Text>
                      </View>
                      <View style={[pdfStyles.tableCol, { width: "50%" }]}>
                        <Text style={pdfStyles.tableCell}>{hotel.name}</Text>
                      </View>
                      <View style={[pdfStyles.tableCol, { width: "20%" }]}>
                        <Text style={pdfStyles.tableCell}>
                          {hotel.mealType}
                        </Text>
                      </View>
                    </View>
                  )),
                )}
              </View>
            </View>
          )}

        {/* 行程規劃 */}
        {itinerary.dailyItineraries &&
          itinerary.dailyItineraries.length > 0 && (
            <View style={pdfStyles.section}>
              <Text style={pdfStyles.sectionTitle}>行程規劃</Text>
              {itinerary.dailyItineraries.map((daily, dayIndex) => (
                <View
                  key={`pdf-daily-${dayIndex}-${daily.date}`}
                  style={{ marginBottom: 15 }}
                >
                  <Text style={pdfStyles.dayTitle}>
                    DAY {dayIndex + 1} • {formatDate(daily.date)} -{" "}
                    {daily.title}
                  </Text>

                  {daily.description && (
                    <View style={{ marginBottom: 8 }}>
                      {renderMarkdownText(daily.description)}
                    </View>
                  )}

                  {/* 餐食安排 */}
                  {daily.items.meals && daily.items.meals.length > 0 && (
                    <View style={pdfStyles.itemList}>
                      <Text style={[pdfStyles.cardTitle, { marginBottom: 5 }]}>
                        餐食安排：
                      </Text>
                      {daily.items.meals.map((meal, index) => (
                        <View
                          key={`pdf-meal-${dayIndex}-${meal.id}-${index}`}
                          style={pdfStyles.listItem}
                        >
                          <Text style={pdfStyles.bullet}>•</Text>
                          <Text style={pdfStyles.listContent}>
                            <Text style={{ fontWeight: "bold" }}>
                              {getMealTimeLabel(meal.name, index)}：
                            </Text>
                            {meal.name}
                          </Text>
                        </View>
                      ))}
                    </View>
                  )}

                  {/* 住宿安排 */}
                  {daily.items.hotels && daily.items.hotels.length > 0 && (
                    <View style={pdfStyles.itemList}>
                      <Text style={[pdfStyles.cardTitle, { marginBottom: 5 }]}>
                        住宿安排：
                      </Text>
                      {daily.items.hotels.map((hotel, index) => (
                        <View
                          key={`pdf-hotel-${dayIndex}-${hotel.id}-${index}`}
                          style={pdfStyles.listItem}
                        >
                          <Text style={pdfStyles.bullet}>•</Text>
                          <Text style={pdfStyles.listContent}>
                            <Text style={{ fontWeight: "bold" }}>
                              {hotel.name}
                            </Text>{" "}
                            ({hotel.mealType})
                          </Text>
                        </View>
                      ))}
                    </View>
                  )}

                  {/* 景點參觀 */}
                  {daily.items.attractions &&
                    daily.items.attractions.length > 0 && (
                      <View style={{ marginBottom: 12 }}>
                        <Text
                          style={[pdfStyles.cardTitle, { marginBottom: 8 }]}
                        >
                          景點參觀：
                        </Text>
                        <View style={pdfStyles.table}>
                          {/* 表格標題 */}
                          <View style={pdfStyles.tableRow}>
                            <View
                              style={[
                                pdfStyles.tableColHeader,
                                { width: "10%" },
                              ]}
                            >
                              <Text style={pdfStyles.tableCellHeader}>
                                序號
                              </Text>
                            </View>
                            <View
                              style={[
                                pdfStyles.tableColHeader,
                                { width: "30%" },
                              ]}
                            >
                              <Text style={pdfStyles.tableCellHeader}>
                                景點名稱
                              </Text>
                            </View>
                            <View
                              style={[
                                pdfStyles.tableColHeader,
                                { width: "60%" },
                              ]}
                            >
                              <Text style={pdfStyles.tableCellHeader}>
                                景點描述
                              </Text>
                            </View>
                          </View>
                          {/* 表格內容 */}
                          {daily.items.attractions.map((attraction, index) => (
                            <View
                              key={`pdf-attraction-${dayIndex}-${attraction.id}-${index}`}
                              style={pdfStyles.tableRow}
                            >
                              <View
                                style={[pdfStyles.tableCol, { width: "10%" }]}
                              >
                                <Text style={pdfStyles.tableCell}>
                                  {index + 1}
                                </Text>
                              </View>
                              <View
                                style={[pdfStyles.tableCol, { width: "30%" }]}
                              >
                                <Text
                                  style={[
                                    pdfStyles.tableCell,
                                    { fontWeight: "bold" },
                                  ]}
                                >
                                  {attraction.name}
                                </Text>
                              </View>
                              <View
                                style={[pdfStyles.tableCol, { width: "60%" }]}
                              >
                                {attraction.description ? (
                                  <View style={{ padding: 4 }}>
                                    {renderMarkdownText(attraction.description)}
                                  </View>
                                ) : (
                                  <Text style={pdfStyles.tableCell}>-</Text>
                                )}
                              </View>
                            </View>
                          ))}
                        </View>
                      </View>
                    )}
                </View>
              ))}
            </View>
          )}

        {/* 重要資訊 */}
        {confirmationSheet.importantNotes && (
          <View style={pdfStyles.section}>
            <Text style={pdfStyles.sectionTitle}>重要資訊</Text>
            <View style={pdfStyles.cardSection}>
              {renderMarkdownText(confirmationSheet.importantNotes)}
            </View>
          </View>
        )}

        {/* 頁尾 */}
        <PDFFooter quotationType={itinerary.quotationType} />
      </Page>
    </Document>
  );
};

export default ConfirmationSheetPDFInner;
