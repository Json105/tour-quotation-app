import {
  Card,
  CardHeader,
  Flex,
  Heading,
  Text,
  VStack,
  useColorModeValue,
} from "@chakra-ui/react";
import React from "react";

interface PageHeaderCardProps {
  title: string;
  description: string;
  actionButton?: React.ReactElement;
}

export function PageHeaderCard({
  title,
  description,
  actionButton,
}: PageHeaderCardProps) {
  const cardBg = useColorModeValue("white", "gray.800");
  const titleColor = useColorModeValue("gray.800", "white");
  const descriptionColor = useColorModeValue("gray.600", "gray.400");

  return (
    <Card bg={cardBg} shadow="sm" borderRadius="lg" mb={6}>
      <CardHeader>
        <Flex align="center" justify="space-between" wrap="wrap" gap={4}>
          <VStack align="start" spacing={1}>
            <Heading size="lg" color={titleColor}>
              {title}
            </Heading>
            <Text color={descriptionColor} fontSize="sm">
              {description}
            </Text>
          </VStack>
          {actionButton}
        </Flex>
      </CardHeader>
    </Card>
  );
}
