import {
  Button,
  Flex,
  IconButton,
  Input,
  InputGroup,
  InputLeftElement,
  Select,
  useColorModeValue,
} from "@chakra-ui/react";
import { SearchIcon, CloseIcon } from "@chakra-ui/icons";
import React from "react";
import { REGION_CODES } from "@/hooks/useItemList";

interface SearchInputGroupProps {
  searchInput: string;
  onSearchInputChange: (value: string) => void;
  onSearchSubmit: () => void;
  onClearSearch: () => void;
  placeholder?: string;
  searchInputRef?: React.RefObject<HTMLInputElement>;
  isSearching?: boolean;
  // 地區編碼篩選相關
  showRegionFilter?: boolean;
  regionCode?: string;
  onRegionCodeChange?: (regionCode: string) => void;
}

export function SearchInputGroup({
  searchInput,
  onSearchInputChange,
  onSearchSubmit,
  onClearSearch,
  placeholder = "搜尋...",
  searchInputRef,
  isSearching,
  // 地區編碼篩選相關
  showRegionFilter = false,
  regionCode = "",
  onRegionCodeChange,
}: SearchInputGroupProps) {
  const searchIconColor = useColorModeValue("gray.400", "gray.500");
  const focusBorderColor = useColorModeValue("blue.400", "blue.300");
  const clearHoverBg = useColorModeValue("gray.100", "gray.700");

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      onSearchSubmit();
    }
  };

  return (
    <Flex gap={3} align="center" wrap="wrap" justify="space-between">
      {/* 左側：搜尋區塊 */}
      <Flex gap={3} align="center" flex="1">
        <InputGroup maxW={{ base: "100%", md: "350px" }}>
          <InputLeftElement pointerEvents="none">
            <SearchIcon color={searchIconColor} />
          </InputLeftElement>
          <Input
            ref={searchInputRef}
            placeholder={placeholder}
            value={searchInput}
            onChange={(e) => onSearchInputChange(e.target.value)}
            onKeyDown={handleKeyDown}
            borderRadius="md"
            _focus={{
              borderColor: focusBorderColor,
              boxShadow: `0 0 0 1px ${focusBorderColor}`,
            }}
          />
        </InputGroup>

        <Button
          colorScheme="blue"
          onClick={onSearchSubmit}
          isLoading={isSearching}
          loadingText="搜尋中"
          borderRadius="md"
        >
          搜尋
        </Button>
        <IconButton
          aria-label="清除搜尋"
          icon={<CloseIcon />}
          size="md"
          variant="ghost"
          onClick={onClearSearch}
          _hover={{ bg: clearHoverBg }}
          borderRadius="md"
        />
      </Flex>

      {/* 右側：地區編碼篩選下拉選單 */}
      {showRegionFilter && onRegionCodeChange && (
        <Select
          value={regionCode}
          onChange={(e) => onRegionCodeChange(e.target.value)}
          placeholder="選擇地區"
          maxW={{ base: "100%", md: "200px" }}
          minW={{ base: "120px", md: "160px" }}
          borderRadius="md"
          _focus={{
            borderColor: focusBorderColor,
            boxShadow: `0 0 0 1px ${focusBorderColor}`,
          }}
        >
          {REGION_CODES.map((region) => (
            <option key={region.code} value={region.code}>
              {region.code ? `${region.code} ${region.name}` : region.name}
            </option>
          ))}
        </Select>
      )}
    </Flex>
  );
}
