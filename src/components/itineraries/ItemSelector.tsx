"use client";

import {
  Box,
  Button,
  VStack,
  HStack,
  Text,
  useDisclosure,
  IconButton,
  Tag,
  TagLabel,
  TagCloseButton,
  Wrap,
  WrapItem,
  Tooltip,
} from "@chakra-ui/react";
import { AddIcon } from "@chakra-ui/icons";
import { useState, useEffect } from "react";
import { Attraction } from "@/types/models/attraction";
import { Meal } from "@/types/models/meal";
import { Hotel } from "@/types/models/hotel";
import { Transportation } from "@/types/models/transportation";
import ItemSearchDialog from "./ItemSearchDialog";

type ItemType = "attractions" | "meals" | "hotels" | "transportations";
type Item = Attraction | Meal | Hotel | Transportation;

interface ItemSelectorProps {
  type: ItemType;
  items: Item[];
  dailyItems: string[];
  displayField: string;
  onAdd: (itemIds: string[]) => void;
  onRemove: (itemId: string) => void;
}

export default function ItemSelector({
  type,
  items,
  dailyItems,
  displayField,
  onAdd,
  onRemove,
}: ItemSelectorProps) {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [selectedItems, setSelectedItems] = useState<string[]>([]);

  // 當對話框關閉時，清空選擇
  useEffect(() => {
    if (!isOpen) {
      setSelectedItems([]);
    }
  }, [isOpen]);

  const getTypeLabel = () => {
    switch (type) {
      case "attractions":
        return "景點項目";
      case "meals":
        return "餐食項目";
      case "hotels":
        return "住宿項目";
      case "transportations":
        return "交通項目";
      default:
        return "";
    }
  };

  const getColorScheme = () => {
    switch (type) {
      case "attractions":
        return "green";
      case "meals":
        return "orange";
      case "hotels":
        return "blue";
      case "transportations":
        return "purple";
      default:
        return "gray";
    }
  };

  const getIconColor = () => {
    switch (type) {
      case "attractions":
        return "green.500";
      case "meals":
        return "orange.500";
      case "hotels":
        return "blue.500";
      case "transportations":
        return "purple.500";
      default:
        return "gray.500";
    }
  };

  const handleAdd = (items: Item[]) => {
    const itemIds = items.map((item) => item.id);
    onAdd(itemIds);
    onClose();
  };

  return (
    <Box>
      <HStack justify="space-between" mb={2}>
        <Text fontSize="sm" fontWeight="medium" color={getIconColor()}>
          {getTypeLabel()}
        </Text>
        <Tooltip label={`新增${getTypeLabel()}`}>
          <IconButton
            aria-label={`新增${getTypeLabel()}`}
            icon={<AddIcon />}
            size="sm"
            colorScheme={getColorScheme()}
            onClick={onOpen}
          />
        </Tooltip>
      </HStack>

      <Wrap spacing={2}>
        {dailyItems.map((itemId) => {
          const item = items.find((i) => i.id === itemId);
          return (
            <WrapItem key={itemId}>
              <Tag
                size="sm"
                borderRadius="full"
                variant="subtle"
                colorScheme={getColorScheme()}
              >
                <TagLabel>
                  {item ? String(item[displayField as keyof Item]) : ""}
                </TagLabel>
                <TagCloseButton onClick={() => onRemove(itemId)} />
              </Tag>
            </WrapItem>
          );
        })}
      </Wrap>

      <ItemSearchDialog
        type={type}
        items={items}
        dailyItems={dailyItems}
        displayField={displayField}
        onAdd={handleAdd}
        isOpen={isOpen}
        onClose={onClose}
      />
    </Box>
  );
}
