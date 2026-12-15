"use client";

import React from "react";
import dynamic from "next/dynamic";
import { Itinerary } from "@/types/models/itinerary";

interface QuotationPDFProps {
  itinerary: Itinerary;
}

// 動態導入 @react-pdf/renderer 組件
const QuotationPDFInner = dynamic(() => import("./QuotationPDFInner"), {
  ssr: false,
});

export const QuotationPDF: React.FC<QuotationPDFProps> = ({ itinerary }) => {
  return <QuotationPDFInner itinerary={itinerary} />;
};
