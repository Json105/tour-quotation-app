import React from "react";
import ReactMarkdown from "react-markdown";
import {
  Box,
  Heading,
  Text,
  UnorderedList,
  OrderedList,
  ListItem,
  Link,
  Icon,
  Divider,
  Code,
} from "@chakra-ui/react";
import { FaExternalLinkAlt } from "react-icons/fa";

// 預設設計系統：從確認單頁面借鑒，確保樣式統一
const defaultDesignSystem = {
  fontSize: {
    sectionTitle: { base: "18px", md: "20px", lg: "24px" },
    subTitle: { base: "16px", md: "18px", lg: "20px" },
    body: { base: "14px", md: "16px", lg: "16px" },
  },
  colors: {
    primary: "blue.600",
    secondary: "gray.600",
    link: "blue.600",
    linkHover: "blue.700",
  },
};

// 自定義顏色配置介面
interface ColorConfig {
  primary?: string;
  secondary?: string;
  link?: string;
  linkHover?: string;
}

interface MarkdownRendererProps {
  content: string;
  colors?: ColorConfig; // 可選的自定義顏色配置
}

export default function MarkdownRenderer({
  content,
  colors,
}: MarkdownRendererProps) {
  // 合併預設配置和自定義配置
  const designSystem = {
    ...defaultDesignSystem,
    colors: {
      ...defaultDesignSystem.colors,
      ...colors, // 覆蓋自定義顏色
    },
  };

  // 共用的 Markdown 元件對應
  const MarkdownComponents = {
    h1: ({ children }: any) => (
      <Heading
        as="h1"
        fontSize={designSystem.fontSize.sectionTitle}
        fontWeight="bold"
        color={designSystem.colors.primary}
        mt={8}
        mb={4}
        borderBottom="2px solid"
        borderColor={designSystem.colors.primary}
        pb={2}
        display="inline-block"
      >
        {children}
      </Heading>
    ),
    h2: ({ children }: any) => (
      <Heading
        as="h2"
        fontSize={designSystem.fontSize.subTitle}
        fontWeight="bold"
        color={designSystem.colors.primary}
        mt={6}
        mb={3}
      >
        {children}
      </Heading>
    ),
    h3: ({ children }: any) => (
      <Heading
        as="h3"
        fontSize={designSystem.fontSize.body}
        fontWeight="bold"
        color={designSystem.colors.secondary}
        mt={4}
        mb={2}
      >
        {children}
      </Heading>
    ),
    p: ({ children }: any) => (
      <Text
        fontSize={designSystem.fontSize.body}
        lineHeight="1.8"
        mb={3}
        color={designSystem.colors.secondary}
      >
        {children}
      </Text>
    ),
    ul: ({ children }: any) => (
      <UnorderedList spacing={1} pl={6} mb={3}>
        {children}
      </UnorderedList>
    ),
    ol: ({ children }: any) => (
      <OrderedList spacing={1} pl={6} mb={3}>
        {children}
      </OrderedList>
    ),
    li: ({ children }: any) => (
      <ListItem
        fontSize={designSystem.fontSize.body}
        lineHeight="1.6"
        color={designSystem.colors.secondary}
      >
        {children}
      </ListItem>
    ),
    strong: ({ children }: any) => (
      <Text as="strong" fontWeight="bold" color={designSystem.colors.primary}>
        {children}
      </Text>
    ),
    em: ({ children }: any) => (
      <Text as="em" fontStyle="italic" color={designSystem.colors.secondary}>
        {children}
      </Text>
    ),
    a: ({ href, children }: any) => (
      <Link
        href={href}
        color={designSystem.colors.link}
        _hover={{
          color: designSystem.colors.linkHover,
          textDecoration: "underline",
        }}
        isExternal
      >
        {children}
        <Icon as={FaExternalLinkAlt} mx={1} fontSize="12px" />
      </Link>
    ),
    code: ({ children }: any) => (
      <Code
        fontSize="sm"
        px={1}
        py={0.5}
        borderRadius="md"
        bg="gray.100"
        color="gray.800"
      >
        {children}
      </Code>
    ),
    blockquote: ({ children }: any) => (
      <Box
        pl={4}
        borderLeft="4px solid"
        borderColor={designSystem.colors.primary}
        bg="gray.50"
        p={3}
        borderRadius="md"
        my={3}
        fontStyle="italic"
      >
        {children}
      </Box>
    ),
    hr: () => <Divider my={4} borderColor="gray.300" />,
  };

  return (
    <ReactMarkdown components={MarkdownComponents}>{content}</ReactMarkdown>
  );
}
