"use client";

import { useState, useEffect } from "react";
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  Button,
  FormControl,
  FormLabel,
  Input,
  Textarea,
  Select,
  NumberInput,
  NumberInputField,
  NumberInputStepper,
  NumberIncrementStepper,
  NumberDecrementStepper,
  VStack,
  useToast,
} from "@chakra-ui/react";
import { Meal, MealFormData } from "@/types/models/meal";

interface MealFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: MealFormData) => Promise<void>;
  meal?: Meal;
}

export default function MealForm({
  isOpen,
  onClose,
  onSubmit,
  meal,
}: MealFormProps) {
  const toast = useToast();
  const [formData, setFormData] = useState<MealFormData>({
    name: "",
    cost: 0,
    websiteUrl: "",
    description: "",
    regionCode: "",
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (meal) {
      setFormData({
        name: meal.name || "",
        cost: meal.cost || 0,
        websiteUrl: meal.websiteUrl || "",
        description: meal.description || "",
        regionCode: meal.regionCode || "",
      });
    } else {
      setFormData({
        name: "",
        cost: 0,
        websiteUrl: "",
        description: "",
        regionCode: "JP00",
      });
    }
  }, [meal]);

  const handleSubmit = async () => {
    try {
      setIsLoading(true);
      await onSubmit(formData);
    } catch (error) {
      // Error handling is now managed by the parent component's submit handler
    } finally {
      setIsLoading(false);
      // The onClose call is also managed by the parent component
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="xl">
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>{meal ? "編輯餐食" : "新增餐食"}</ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          <VStack spacing={4}>
            <FormControl isRequired>
              <FormLabel>名稱</FormLabel>
              <Input
                data-testid="meal-name-input"
                value={formData.name}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, name: e.target.value }))
                }
              />
            </FormControl>

            <FormControl>
              <FormLabel>價格</FormLabel>
              <NumberInput
                value={formData.cost}
                onChange={(_, value) =>
                  setFormData((prev) => ({ ...prev, cost: value || 0 }))
                }
                min={0}
              >
                <NumberInputField data-testid="meal-cost-input" />
                <NumberInputStepper>
                  <NumberIncrementStepper />
                  <NumberDecrementStepper />
                </NumberInputStepper>
              </NumberInput>
            </FormControl>

            <FormControl>
              <FormLabel>網站連結</FormLabel>
              <Input
                data-testid="meal-websiteUrl-input"
                value={formData.websiteUrl}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    websiteUrl: e.target.value,
                  }))
                }
              />
            </FormControl>

            <FormControl>
              <FormLabel>描述</FormLabel>
              <Textarea
                data-testid="meal-description-input"
                value={formData.description}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
              />
            </FormControl>

            <FormControl isRequired>
              <FormLabel>地區代碼</FormLabel>
              <Input
                data-testid="meal-regionCode-input"
                value={formData.regionCode}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    regionCode: e.target.value.toUpperCase(),
                  }))
                }
                placeholder="例如：JP11"
              />
            </FormControl>
          </VStack>
        </ModalBody>

        <ModalFooter>
          <Button
            data-testid="meal-cancel-button"
            variant="ghost"
            mr={3}
            onClick={onClose}
          >
            取消
          </Button>
          <Button
            data-testid="meal-submit-button"
            colorScheme="blue"
            onClick={handleSubmit}
            isLoading={isLoading}
          >
            {meal ? "更新" : "新增"}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
