"use client";

import { Box, Text } from "@chakra-ui/react";

export default function ItemsPage() {
  return (
    <Box p={4}>
      <Text fontSize="2xl" fontWeight="bold">
        項目管理
      </Text>
      <Text mt={2} color="gray.600">
        請選擇要管理的項目類型
      </Text>
    </Box>
  );
}
