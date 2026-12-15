"use client";

import React from "react";
import dynamic from "next/dynamic";
import { Itinerary } from "@/types/models/itinerary";

interface ConfirmationSheetPDFProps {
  itinerary: Itinerary;
}

// 動態導入 @react-pdf/renderer 組件
const ConfirmationSheetPDFInner = dynamic(
  () => import("./ConfirmationSheetPDFInner"),
  { ssr: false },
);

export const ConfirmationSheetPDF: React.FC<ConfirmationSheetPDFProps> = ({
  itinerary,
}) => {
  return <ConfirmationSheetPDFInner itinerary={itinerary} />;
};
