import React from "react";
import { Badge, HStack, Icon } from "@chakra-ui/react";
import {
  FaEdit,
  FaCheckCircle,
  FaClipboardList,
  FaFlag,
  FaUser,
  FaBuilding,
} from "react-icons/fa";
import {
  getOrderStatusConfig,
  getQuotationTypeConfig,
  OrderStatusType,
  QuotationTypeType,
} from "@/styles";

// 圖標映射
const iconMap = {
  FaEdit,
  FaCheckCircle,
  FaClipboardList,
  FaFlag,
  FaUser,
  FaBuilding,
} as const;

// 訂單狀態標籤組件
interface OrderStatusBadgeProps {
  status: OrderStatusType;
  showIcon?: boolean;
  size?: "sm" | "md" | "lg";
}

export const OrderStatusBadge: React.FC<OrderStatusBadgeProps> = ({
  status,
  showIcon = true,
  size = "md",
}) => {
  const config = getOrderStatusConfig(status);
  const IconComponent = iconMap[config.icon as keyof typeof iconMap];

  return (
    <Badge
      colorScheme={config.color}
      variant={config.variant}
      borderRadius="full"
      px={3}
      py={1}
      fontSize={size === "lg" ? "sm" : size === "md" ? "xs" : "2xs"}
      fontWeight="bold"
      display="flex"
      alignItems="center"
      gap={showIcon ? 1 : 0}
    >
      {showIcon && IconComponent && (
        <Icon
          as={IconComponent}
          boxSize={size === "lg" ? 3 : size === "md" ? 2.5 : 2}
        />
      )}
      {config.label}
    </Badge>
  );
};

// 報價類型標籤組件
interface QuotationTypeBadgeProps {
  type: QuotationTypeType;
  showIcon?: boolean;
  size?: "sm" | "md" | "lg";
}

export const QuotationTypeBadge: React.FC<QuotationTypeBadgeProps> = ({
  type,
  showIcon = true,
  size = "md",
}) => {
  const config = getQuotationTypeConfig(type);
  const IconComponent = iconMap[config.icon as keyof typeof iconMap];

  return (
    <Badge
      colorScheme={config.color}
      variant={config.variant}
      borderRadius="full"
      px={3}
      py={1}
      fontSize={size === "lg" ? "sm" : size === "md" ? "xs" : "2xs"}
      fontWeight={config.variant === "solid" ? "bold" : "semibold"}
      display="flex"
      alignItems="center"
      gap={showIcon ? 1 : 0}
    >
      {showIcon && IconComponent && (
        <Icon
          as={IconComponent}
          boxSize={size === "lg" ? 3 : size === "md" ? 2.5 : 2}
        />
      )}
      {config.label}
    </Badge>
  );
};

// 組合型狀態標籤組件 (訂單狀態 + 報價類型)
interface StatusBadgeGroupProps {
  orderStatus: OrderStatusType;
  quotationType: QuotationTypeType;
  showIcons?: boolean;
  size?: "sm" | "md" | "lg";
  direction?: "horizontal" | "vertical";
  spacing?: number;
}

export const StatusBadgeGroup: React.FC<StatusBadgeGroupProps> = ({
  orderStatus,
  quotationType,
  showIcons = true,
  size = "md",
  direction = "horizontal",
  spacing = 2,
}) => {
  const Container = direction === "horizontal" ? HStack : React.Fragment;

  if (direction === "vertical") {
    return (
      <>
        <OrderStatusBadge
          status={orderStatus}
          showIcon={showIcons}
          size={size}
        />
        <QuotationTypeBadge
          type={quotationType}
          showIcon={showIcons}
          size={size}
        />
      </>
    );
  }

  return (
    <HStack spacing={spacing}>
      <OrderStatusBadge status={orderStatus} showIcon={showIcons} size={size} />
      <QuotationTypeBadge
        type={quotationType}
        showIcon={showIcons}
        size={size}
      />
    </HStack>
  );
};

// 預設導出
export default StatusBadgeGroup;
