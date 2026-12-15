// 圖標系統 - 圖標映射和相關輔助函數
import * as React from "react";
import {
  FaInfoCircle,
  FaCog,
  FaPlane,
  FaClock,
  FaCarSide,
  FaChartLine,
  FaCheckCircle,
  FaQuestionCircle,
  FaEdit,
  FaClipboardList,
  FaFlag,
  FaUser,
  FaBuilding,
  FaMapMarkerAlt,
  FaUtensils,
  FaHotel,
} from "react-icons/fa";

// 主要圖標映射
export const iconMap = {
  FaInfoCircle,
  FaCog,
  FaPlane,
  FaClock,
  FaCarSide,
  FaChartLine,
  FaCheckCircle,
  FaQuestionCircle,
  // 支援 status 配置的圖標
  FaEdit,
  FaClipboardList,
  FaFlag,
  FaUser,
  FaBuilding,
} as const;

// 行程項目專用圖標映射
export const itineraryIconMap = {
  FaMapMarkerAlt,
  FaUtensils,
  FaHotel,
  FaCarSide, // 復用現有的交通圖標
  FaQuestionCircle, // 預設圖標
} as const;

// 獲取圖標組件的輔助函數
export const getIconComponent = (
  iconName: string,
): React.ComponentType | null => {
  const IconComponent = iconMap[iconName as keyof typeof iconMap];
  return IconComponent || null;
};

// 獲取行程項目圖標元件的輔助函數
import { getItineraryItemConfig } from "./business-config";

export const getItineraryItemIcon = (
  itemType: string,
): React.ComponentType | null => {
  const config = getItineraryItemConfig(itemType);
  const IconComponent =
    itineraryIconMap[config.icon as keyof typeof itineraryIconMap];
  return IconComponent || null;
};

// 結合業務配置與圖標的輔助函數
// 這些函數需要導入 business-config 中的配置
import {
  getOrderStatusConfig,
  getQuotationTypeConfig,
} from "./business-config";

export const getOrderStatusConfigWithIcon = (
  status: string,
): { color: string; label: string; icon: React.ComponentType | null } => {
  const config = getOrderStatusConfig(status);
  return {
    color: config.color,
    label: config.label,
    icon: getIconComponent(config.icon),
  };
};

export const getQuotationTypeConfigWithIcon = (
  type: string,
): { color: string; label: string; icon: React.ComponentType | null } => {
  const config = getQuotationTypeConfig(type);
  return {
    color: config.color,
    label: config.label,
    icon: getIconComponent(config.icon),
  };
};

// 側邊欄圖標與顏色整合函數
import { getSidebarNavigationItemConfig } from "./design-tokens";

export const getSectionIconAndColor = (
  sectionId: string,
): { icon: React.ComponentType | null; color: string } => {
  const config = getSidebarNavigationItemConfig(sectionId);
  if (!config) return { icon: null, color: "gray.500" };

  const IconComponent = iconMap[config.icon as keyof typeof iconMap];
  return {
    icon: IconComponent,
    color: config.iconColor,
  };
};
