import {
  Button,
  HStack,
  Input,
  Select,
  Text,
  Badge,
  Flex,
  useColorModeValue,
} from "@chakra-ui/react";

interface PaginationControlsProps {
  page: number;
  totalPage: number;
  limit: number;
  totalCount: number;
  onPageChange: (newPage: number) => void;
  onLimitChange: (newLimit: number) => void;
  inputPage: string;
  onInputPageChange: (value: string) => void;
  onInputPageBlur: () => void;
  onInputPageKeyDown: (event: React.KeyboardEvent<HTMLInputElement>) => void;
  isValidating?: boolean;
}

export function PaginationControls({
  page,
  totalPage,
  limit,
  totalCount,
  onPageChange,
  onLimitChange,
  inputPage,
  onInputPageChange,
  onInputPageBlur,
  onInputPageKeyDown,
  isValidating,
}: PaginationControlsProps) {
  const textColor = useColorModeValue("gray.700", "gray.300");
  const subtleTextColor = useColorModeValue("gray.600", "gray.400");

  return (
    <Flex justify="space-between" align="center" wrap="wrap" gap={4} w="full">
      <HStack spacing={4} wrap="wrap">
        <Text fontSize="sm" fontWeight="600" color={textColor}>
          分頁控制
        </Text>
        <HStack spacing={2}>
          <Button
            size="sm"
            variant="outline"
            onClick={() => onPageChange(Math.max(1, page - 1))}
            isDisabled={page === 1 || isValidating}
            borderRadius="md"
          >
            上一頁
          </Button>
          <HStack spacing={1}>
            <Input
              size="sm"
              width="60px"
              value={inputPage}
              onChange={(e) => onInputPageChange(e.target.value)}
              onBlur={onInputPageBlur}
              onKeyDown={onInputPageKeyDown}
              textAlign="center"
              borderRadius="md"
              isDisabled={isValidating}
            />
            <Text fontSize="sm" color={subtleTextColor}>
              / {totalPage || 1} 頁
            </Text>
          </HStack>
          <Button
            size="sm"
            variant="outline"
            onClick={() => onPageChange(Math.min(totalPage || 1, page + 1))}
            isDisabled={page === totalPage || totalPage === 0 || isValidating}
            borderRadius="md"
          >
            下一頁
          </Button>
        </HStack>
        <Select
          size="sm"
          width="140px"
          value={limit}
          onChange={(e) => onLimitChange(Number(e.target.value))}
          borderRadius="md"
          isDisabled={isValidating}
        >
          <option value={10}>每頁 10 筆</option>
          <option value={30}>每頁 30 筆</option>
          <option value={50}>每頁 50 筆</option>
        </Select>
      </HStack>

      <Badge colorScheme="blue" fontSize="sm" px={3} py={1} borderRadius="full">
        共 {totalCount} 筆資料
      </Badge>
    </Flex>
  );
}
