import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Image,
  Font,
} from "@react-pdf/renderer";

// 示範品牌 Logo 路徑
// 直接使用 public/images 路徑，不需 import

// 註冊中文字體
Font.register({
  family: "NotoSansCJK",
  fonts: [
    {
      src: "https://fonts.gstatic.com/s/notosanstc/v35/-nFuOG829Oofr2wohFbTp9ifNAn722rq0MXz76Cy_CpOtma3uNQ.ttf",
    },
  ],
});

// 定義 PDF 樣式
export const pdfStyles = StyleSheet.create({
  page: {
    fontFamily: "NotoSansCJK",
    fontSize: 12,
    padding: 40,
    backgroundColor: "#ffffff",
  },
  header: {
    flexDirection: "row",
    marginBottom: 20,
    paddingBottom: 10,
    borderBottomWidth: 2,
    borderBottomColor: "#2B6CB0",
    alignItems: "center",
  },
  headerLeft: {
    flex: 1,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
  },
  brandLogo: {
    width: 100,
    height: 50,
    marginRight: 10,
  },
  companyCredentials: {
    alignItems: "flex-end",
  },
  logo: {
    width: 80,
    height: 40,
    marginBottom: 5,
  },
  companyName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#2B6CB0",
    marginBottom: 2,
  },
  companyInfo: {
    fontSize: 10,
    color: "#666666",
    lineHeight: 1.4,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#2B6CB0",
    textAlign: "center",
    marginBottom: 20,
  },
  subtitle: {
    fontSize: 18,
    color: "#4A5568",
    textAlign: "center",
    marginBottom: 15,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#2B6CB0",
    marginBottom: 10,
    paddingBottom: 5,
    borderBottomWidth: 1,
    borderBottomColor: "#CBD5E0",
  },
  table: {
    width: "auto",
    borderStyle: "solid",
    borderWidth: 1,
    borderRightWidth: 0,
    borderBottomWidth: 0,
    borderColor: "#CBD5E0",
  },
  tableRow: {
    margin: "auto",
    flexDirection: "row",
  },
  tableColHeader: {
    width: "25%",
    borderStyle: "solid",
    borderWidth: 1,
    borderLeftWidth: 0,
    borderTopWidth: 0,
    borderColor: "#CBD5E0",
    backgroundColor: "#F7FAFC",
    padding: 8,
  },
  tableCol: {
    width: "25%",
    borderStyle: "solid",
    borderWidth: 1,
    borderLeftWidth: 0,
    borderTopWidth: 0,
    borderColor: "#CBD5E0",
    padding: 8,
  },
  tableCellHeader: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#2D3748",
  },
  tableCell: {
    fontSize: 11,
    color: "#4A5568",
  },
  infoGrid: {
    flexDirection: "row",
    marginBottom: 10,
  },
  infoLabel: {
    width: "30%",
    fontSize: 12,
    fontWeight: "bold",
    color: "#2D3748",
  },
  infoValue: {
    width: "70%",
    fontSize: 12,
    color: "#4A5568",
  },
  text: {
    fontSize: 12,
    color: "#4A5568",
    lineHeight: 1.6,
    marginBottom: 5,
  },
  footer: {
    position: "absolute",
    bottom: 30,
    left: 40,
    right: 40,
    textAlign: "center",
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    paddingTop: 10,
  },
  footerText: {
    fontSize: 10,
    color: "#718096",
  },
  dayTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#2B6CB0",
    marginBottom: 8,
    backgroundColor: "#EBF8FF",
    padding: 8,
  },
  itemList: {
    marginBottom: 12,
    paddingLeft: 10,
  },
  listItem: {
    flexDirection: "row",
    marginBottom: 4,
    alignItems: "flex-start",
  },
  bullet: {
    width: 15,
    fontSize: 12,
    color: "#4A5568",
  },
  listContent: {
    flex: 1,
    fontSize: 13,
    color: "#4A5568",
    lineHeight: 2,
  },
  badge: {
    backgroundColor: "#E6FFFA",
    color: "#234E52",
    padding: 4,
    borderRadius: 4,
    fontSize: 10,
    textAlign: "center",
    marginLeft: 5,
  },
  cardSection: {
    backgroundColor: "#F7FAFC",
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#2B6CB0",
    marginBottom: 8,
  },
  longText: {
    fontSize: 11,
    color: "#4A5568",
    lineHeight: 1.8,
    textAlign: "justify",
    marginBottom: 8,
  },
  paragraph: {
    fontSize: 11,
    color: "#4A5568",
    lineHeight: 1.7,
    marginBottom: 12,
    textAlign: "justify",
  },
  bulletPoint: {
    fontSize: 11,
    color: "#4A5568",
    lineHeight: 1.6,
    marginBottom: 6,
    paddingLeft: 15,
  },
});

// 將文字拆分為字元塊的工具函數（支援flexWrap策略）
export const splitTextToSegments = (text: string) => {
  // 使用正則表達式將文字拆分為字符塊：中文字符、英文單詞、空格、標點符號等
  return (
    text.match(
      /[\u4e00-\u9fff\u3400-\u4dbf\uff00-\uffef]|[a-zA-Z0-9]+|\s+|[^\u4e00-\u9fff\u3400-\u4dbf\uff00-\uffef\sa-zA-Z0-9]/g,
    ) || []
  );
};

// 字符寬度計算工具函數（保留以備將來使用）
export const getCharWidth = (char: string) => {
  return /[\u4e00-\u9fff\u3400-\u4dbf\uff00-\uffef]/.test(char) ? 2 : 1;
};

// 自動換行工具函數（保留以備將來使用）
export const wrapText = (text: string, maxWidth = 86) => {
  const lines: string[] = [];
  let currentLine = "";
  let currentWidth = 0;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const charWidth = getCharWidth(char);

    // 如果當前字符會超出限制，先換行
    if (currentWidth + charWidth > maxWidth && currentLine.trim()) {
      lines.push(currentLine.trim());
      currentLine = "";
      currentWidth = 0;
    }

    currentLine += char;
    currentWidth += charWidth;

    // 遇到換行符號也要換行
    if (char === "\n") {
      lines.push(currentLine.slice(0, -1).trim()); // 移除換行符
      currentLine = "";
      currentWidth = 0;
    }
  }

  // 添加最後一行
  if (currentLine.trim()) {
    lines.push(currentLine.trim());
  }

  return lines.filter((line) => line.length > 0);
};

// 通用頁首組件（僅在直客報價時顯示）
export const PDFHeader: React.FC<{
  quotationType?: "direct" | "wholesale";
}> = ({ quotationType }) => {
  if (quotationType !== "direct") {
    return null;
  }

  return (
    <View style={pdfStyles.header}>
      <View style={pdfStyles.headerLeft}>
        <Text style={pdfStyles.companyName}>漫旅旅遊有限公司</Text>
        <Text style={pdfStyles.companyInfo}>
          WanderTour Travel Co., Ltd.{"\n"}
          官方LINE：@demo_minitour{"\n"}
          客服專線：02-0000-0000
        </Text>
      </View>
      <View style={pdfStyles.headerRight}>
        {/* 示範品牌 Logo */}
        {/* eslint-disable-next-line jsx-a11y/alt-text */}
        <Image style={pdfStyles.brandLogo} src="/images/brand-logo-pdf.png" />
        {/* 公司認證資訊 */}
        <View style={pdfStyles.companyCredentials}>
          <Text style={[pdfStyles.companyInfo, { textAlign: "right" }]}>
            交觀甲0000號{"\n"}
            品保北0000號{"\n"}
            統編：00000000
          </Text>
        </View>
      </View>
    </View>
  );
};

// 通用頁尾組件（僅在直客報價時顯示）
export const PDFFooter: React.FC<{
  quotationType?: "direct" | "wholesale";
}> = ({ quotationType }) => {
  if (quotationType !== "direct") {
    return null;
  }

  return (
    <View style={pdfStyles.footer}>
      <Text style={pdfStyles.footerText}>
        漫旅旅遊有限公司 | 交觀甲0000號 品保北0000號 | 客服專線：02-0000-0000 |
        官方LINE：@demo_minitour
      </Text>
    </View>
  );
};
