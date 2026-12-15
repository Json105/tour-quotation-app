import React from "react";
import { Box, Text, useColorModeValue } from "@chakra-ui/react";

interface DateCardProps {
  dateString: string;
  size?: "xs" | "sm" | "md" | "lg";
  colorScheme?: "blue" | "green" | "purple" | "orange" | "teal";
  borderRadius?: string; // 允許自定義圓角
}

const DateCard: React.FC<DateCardProps> = ({
  dateString,
  size = "md",
  colorScheme = "blue",
  borderRadius,
}) => {
  // 主題色彩配置
  const colorMap = {
    blue: { bg: "blue.500", color: "white" },
    green: { bg: "green.500", color: "white" },
    purple: { bg: "purple.500", color: "white" },
    orange: { bg: "orange.500", color: "white" },
    teal: { bg: "teal.500", color: "white" },
  };

  // 尺寸配置
  const sizeMap = {
    xs: {
      width: "40px",
      padding: 1,
      monthSize: "8px",
      daySize: "xs",
      borderRadius: "md", // 與 Button size="sm" 一致
    },
    sm: {
      width: "50px",
      padding: 1.5,
      monthSize: "2xs",
      daySize: "sm",
      borderRadius: "md",
    },
    md: {
      width: "60px",
      padding: 2,
      monthSize: "xs",
      daySize: "lg",
      borderRadius: "lg",
    },
    lg: {
      width: "70px",
      padding: 3,
      monthSize: "sm",
      daySize: "xl",
      borderRadius: "xl",
    },
  };

  const date = new Date(dateString);
  const isValid = !isNaN(date.getTime());
  const colors = colorMap[colorScheme];
  const sizing = sizeMap[size];
  const finalBorderRadius = borderRadius || sizing.borderRadius;

  // 灰色主題用於無效日期
  const grayBg = useColorModeValue("gray.100", "gray.600");
  const grayColor = useColorModeValue("gray.500", "gray.400");
  const grayBorder = useColorModeValue("gray.300", "gray.500");

  if (!isValid) {
    return (
      <Box
        bg={grayBg}
        p={sizing.padding}
        borderRadius={finalBorderRadius}
        textAlign="center"
        minW={sizing.width}
        border="1px solid"
        borderColor={grayBorder}
        display="flex"
        flexDirection="column"
        alignItems="center"
        justifyContent="center"
      >
        <Text fontSize={sizing.monthSize} color={grayColor} fontWeight="bold">
          N/A
        </Text>
      </Box>
    );
  }

  // 格式化月份和日期
  const month = date.toLocaleDateString("zh-TW", { month: "short" });
  const day = date.getDate();

  return (
    <Box
      bg={colors.bg}
      color={colors.color}
      p={sizing.padding}
      borderRadius={finalBorderRadius}
      textAlign="center"
      minW={sizing.width}
      shadow="sm"
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      transition="all 0.2s"
      _hover={{
        transform: "scale(1.05)",
        shadow: "md",
      }}
    >
      <Text
        fontSize={sizing.monthSize}
        fontWeight="bold"
        lineHeight="1"
        opacity="0.9"
      >
        {month}
      </Text>
      <Text
        fontSize={sizing.daySize}
        fontWeight="bold"
        lineHeight="1"
        mt={size === "sm" ? 0 : 0.5}
      >
        {day}
      </Text>
    </Box>
  );
};

export default DateCard;
