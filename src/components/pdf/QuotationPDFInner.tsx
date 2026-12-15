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
  parseMarkdownForPDF,
  MarkdownElement,
  hasMarkdownFormatting,
} from "@/lib/markdownUtils";

interface QuotationPDFInnerProps {
  itinerary: Itinerary;
}

const QuotationPDFInner: React.FC<QuotationPDFInnerProps> = ({ itinerary }) => {
  const quotationSheet = itinerary.quotationSheet;

  if (!quotationSheet) {
    return (
      <Document>
        <Page size="A4" style={pdfStyles.page}>
          <Text style={pdfStyles.title}>報價單資料不完整</Text>
        </Page>
      </Document>
    );
  }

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

  // 格式化日期函數
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("zh-TW", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
  };

  // 計算回程日期
  const getReturnDate = (departureDate: string, duration: number) => {
    const date = new Date(departureDate);
    date.setDate(date.getDate() + duration - 1);
    return formatDate(date.toISOString());
  };

  // 格式化交通資訊 - 從 transportationDetails 生成交通資訊文字
  const formatTransportationInfo = (transportationDetails: any[]) => {
    if (!transportationDetails || transportationDetails.length === 0) {
      return "專車接送*1";
    }

    // 統計相同車型的數量
    const vehicleCount: { [key: string]: number } = {};

    transportationDetails.forEach((transport) => {
      const vehicleName = transport.displayName || transport.name || "專車";
      vehicleCount[vehicleName] = (vehicleCount[vehicleName] || 0) + 1;
    });

    // 將統計結果轉換為顯示格式
    return Object.entries(vehicleCount)
      .map(([vehicleName, count]) => `${vehicleName}*${count}`)
      .join(" + ");
  };

  return (
    <Document>
      <Page size="A4" style={pdfStyles.page}>
        {/* 頁首 */}
        <PDFHeader quotationType={itinerary.quotationType} />

        {/* 標題區域 */}
        <View style={pdfStyles.section}>
          <Text style={pdfStyles.title}>行程報價單</Text>
          <Text style={pdfStyles.subtitle}>{itinerary.name}</Text>
          {itinerary.subtitle && (
            <View
              style={{
                justifyContent: "center",
                alignItems: "center",
                marginBottom: 20,
              }}
            >
              {renderLongText(itinerary.subtitle)}
            </View>
          )}
        </View>

        {/* 基本資訊 */}
        <View style={pdfStyles.section}>
          <Text style={pdfStyles.sectionTitle}>行程基本資訊</Text>
          <View style={pdfStyles.infoGrid}>
            <Text style={pdfStyles.infoLabel}>出發日期：</Text>
            <Text style={pdfStyles.infoValue}>
              {formatDate(itinerary.departureDate)}
            </Text>
          </View>
          <View style={pdfStyles.infoGrid}>
            <Text style={pdfStyles.infoLabel}>回程日期：</Text>
            <Text style={pdfStyles.infoValue}>
              {getReturnDate(itinerary.departureDate, itinerary.duration)}
            </Text>
          </View>
          <View style={pdfStyles.infoGrid}>
            <Text style={pdfStyles.infoLabel}>行程天數：</Text>
            <Text style={pdfStyles.infoValue}>{itinerary.duration} 天</Text>
          </View>
          <View style={pdfStyles.infoGrid}>
            <Text style={pdfStyles.infoLabel}>旅客人數：</Text>
            <Text style={pdfStyles.infoValue}>
              {itinerary.numberOfTravelers} 人
            </Text>
          </View>
          <View style={pdfStyles.infoGrid}>
            <Text style={pdfStyles.infoLabel}>售價：</Text>
            <Text
              style={[
                pdfStyles.infoValue,
                { fontWeight: "bold", color: "#E53E3E" },
              ]}
            >
              NT$ {itinerary.sellingPrice?.toLocaleString() || "待確認"}
            </Text>
          </View>
        </View>

        {/* 價格備註 */}
        {quotationSheet.priceNotes && (
          <View style={pdfStyles.section}>
            <Text style={pdfStyles.sectionTitle}>價格備註</Text>
            <View style={pdfStyles.cardSection}>
              {renderLongText(quotationSheet.priceNotes)}
            </View>
          </View>
        )}

        {/* 住宿備註 */}
        {quotationSheet.accommodationNotes && (
          <View style={pdfStyles.section}>
            <Text style={pdfStyles.sectionTitle}>住宿備註</Text>
            <View style={pdfStyles.cardSection}>
              {renderLongText(quotationSheet.accommodationNotes)}
            </View>
          </View>
        )}

        {/* 交通資訊 */}
        {itinerary.transportationDetails &&
          itinerary.transportationDetails.length > 0 && (
            <View style={pdfStyles.section}>
              <Text style={pdfStyles.sectionTitle}>交通資訊</Text>
              <View style={pdfStyles.cardSection}>
                <Text style={pdfStyles.text}>
                  {formatTransportationInfo(itinerary.transportationDetails)}
                </Text>
              </View>
            </View>
          )}

        {/* 小團參團須知 */}
        {quotationSheet.miniTourInfo && (
          <View style={pdfStyles.section}>
            <Text style={pdfStyles.sectionTitle}>小團參團須知&報名流程</Text>
            <View style={pdfStyles.cardSection}>
              {renderMarkdownText(quotationSheet.miniTourInfo)}
            </View>
          </View>
        )}

        {/* 行程費用包含 */}
        {quotationSheet.costInclusions && (
          <View style={pdfStyles.section}>
            <Text style={pdfStyles.sectionTitle}>行程費用包含</Text>
            <View
              style={[pdfStyles.cardSection, { backgroundColor: "#F0FFF4" }]}
            >
              {renderMarkdownText(quotationSheet.costInclusions)}
            </View>
          </View>
        )}

        {/* 行程費用不包含 */}
        {quotationSheet.costExclusions && (
          <View style={pdfStyles.section}>
            <Text style={pdfStyles.sectionTitle}>行程費用不包含</Text>
            <View
              style={[pdfStyles.cardSection, { backgroundColor: "#FFF5F5" }]}
            >
              {renderMarkdownText(quotationSheet.costExclusions)}
            </View>
          </View>
        )}

        {/* 聯絡資訊 */}
        <View style={pdfStyles.section}>
          <Text style={pdfStyles.sectionTitle}>聯絡資訊</Text>
          <View style={pdfStyles.cardSection}>
            <Text style={pdfStyles.text}>
              如有任何問題，請聯繫我們{"\n"}
              此報價單僅供參考，最終價格以實際訂單為準{"\n"}
              包車小團官方LINE：@demo_minitour
            </Text>
          </View>
        </View>

        {/* 頁尾 */}
        <PDFFooter quotationType={itinerary.quotationType} />
      </Page>
    </Document>
  );
};

export default QuotationPDFInner;
