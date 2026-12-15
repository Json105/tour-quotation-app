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
  FormControl,
  FormLabel,
  Input,
  Select,
  Button,
  VStack,
  HStack,
  SimpleGrid,
  useToast,
  NumberInput,
  NumberInputField,
  NumberInputStepper,
  NumberIncrementStepper,
  NumberDecrementStepper,
  FormHelperText,
  Box,
  Heading,
  Divider,
} from "@chakra-ui/react";
import {
  Transportation,
  TransportationFormData,
} from "@/types/models/transportation";

interface TransportationFormProps {
  isOpen: boolean;
  onClose: () => void;
  transportation?: Transportation;
  onSubmit: (data: TransportationFormData) => Promise<void>;
}

const initialFormData: TransportationFormData = {
  documentId: "",
  name: "",
  displayName: "",
  dailyRate: 0,
  overtimeFee: 0,
  extraMileageFee: 0,
  driverLunchFee: 0,
  driverDinnerFee: 0,
  driverAccommodationFee: 0,
};

export function TransportationForm({
  isOpen,
  onClose,
  transportation,
  onSubmit,
}: TransportationFormProps) {
  const [formData, setFormData] =
    useState<TransportationFormData>(initialFormData);
  const [isLoading, setIsLoading] = useState(false);
  const toast = useToast();

  useEffect(() => {
    if (isOpen) {
      if (transportation) {
        setFormData({
          documentId: transportation.documentId || "",
          name: transportation.name || "",
          displayName: transportation.displayName || "",
          dailyRate: transportation.dailyRate || 0,
          overtimeFee: transportation.overtimeFee || 0,
          extraMileageFee: transportation.extraMileageFee || 0,
          driverLunchFee: transportation.driverLunchFee || 0,
          driverDinnerFee: transportation.driverDinnerFee || 0,
          driverAccommodationFee: transportation.driverAccommodationFee || 0,
        });
      } else {
        setFormData(initialFormData);
      }
    }
  }, [isOpen, transportation]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleNumberChange = (
    name: keyof TransportationFormData,
    value: string | number,
  ) => {
    setFormData((prev) => ({ ...prev, [name]: Number(value) }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await onSubmit(formData);
      onClose(); // Close modal on successful submission (toast handled by page)
    } catch (error) {
      console.error("Error submitting transportation form:", error);
      toast({
        title: transportation ? "更新失敗" : "新增失敗",
        description:
          error instanceof Error ? error.message : "請檢查表單欄位並重試。",
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="2xl">
      {" "}
      {/* Increased size for more fields */}
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>
          {transportation ? "編輯交通工具" : "新增交通工具"}
        </ModalHeader>
        <ModalCloseButton />
        <form onSubmit={handleSubmit}>
          <ModalBody maxH="70vh" overflowY="auto">
            {" "}
            {/* Allow scrolling for long forms */}
            <VStack spacing={6} align="stretch">
              <Box>
                <Heading size="sm" mb={3}>
                  基本資訊
                </Heading>
                <VStack spacing={4} align="stretch">
                  <FormControl isRequired>
                    <FormLabel>車型/交通名稱 (主要名稱)</FormLabel>
                    <Input
                      data-testid="transportation-name-input"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="例如：Toyota Alphard 7人座、新幹線 Nozomi"
                    />
                    <FormHelperText>
                      用於內部識別和管理的主要名稱。
                    </FormHelperText>
                  </FormControl>

                  <FormControl isRequired>
                    <FormLabel>顯示名稱</FormLabel>
                    <Input
                      data-testid="transportation-displayName-input"
                      name="displayName"
                      value={formData.displayName}
                      onChange={handleChange}
                      placeholder="例如：【東京地區】豪華7人座保母車"
                    />
                    <FormHelperText>
                      此名稱會顯示給客戶或在報價單上使用。
                    </FormHelperText>
                  </FormControl>

                  <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
                    <FormControl>
                      <FormLabel>每日費率</FormLabel>
                      <NumberInput
                        value={formData.dailyRate}
                        onChange={(valStr, valNum) =>
                          handleNumberChange("dailyRate", valNum)
                        }
                        min={0}
                      >
                        <NumberInputField data-testid="transportation-dailyRate-input" />
                        <NumberInputStepper>
                          <NumberIncrementStepper />
                          <NumberDecrementStepper />
                        </NumberInputStepper>
                      </NumberInput>
                    </FormControl>
                  </SimpleGrid>
                </VStack>
              </Box>

              <Divider />

              <Box>
                <Heading size="sm" mb={3}>
                  附加費用（可選）
                </Heading>
                <VStack spacing={4} align="stretch">
                  <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
                    <FormControl>
                      <FormLabel>超時費 (每單位)</FormLabel>
                      <NumberInput
                        value={formData.overtimeFee}
                        onChange={(valStr, valNum) =>
                          handleNumberChange("overtimeFee", valNum)
                        }
                        min={0}
                      >
                        <NumberInputField data-testid="transportation-overtimeFee-input" />
                        <NumberInputStepper>
                          <NumberIncrementStepper />
                          <NumberDecrementStepper />
                        </NumberInputStepper>
                      </NumberInput>
                    </FormControl>

                    <FormControl>
                      <FormLabel>超公里費 (每單位)</FormLabel>
                      <NumberInput
                        value={formData.extraMileageFee}
                        onChange={(valStr, valNum) =>
                          handleNumberChange("extraMileageFee", valNum)
                        }
                        min={0}
                      >
                        <NumberInputField data-testid="transportation-extraMileageFee-input" />
                        <NumberInputStepper>
                          <NumberIncrementStepper />
                          <NumberDecrementStepper />
                        </NumberInputStepper>
                      </NumberInput>
                    </FormControl>
                  </SimpleGrid>

                  <Heading size="xs" mt={2} mb={1}>
                    司機相關費用（若適用）
                  </Heading>
                  <SimpleGrid columns={{ base: 1, md: 3 }} spacing={4}>
                    <FormControl>
                      <FormLabel>司機午餐費</FormLabel>
                      <NumberInput
                        value={formData.driverLunchFee}
                        onChange={(valStr, valNum) =>
                          handleNumberChange("driverLunchFee", valNum)
                        }
                        min={0}
                      >
                        <NumberInputField data-testid="transportation-driverLunchFee-input" />
                        <NumberInputStepper>
                          <NumberIncrementStepper />
                          <NumberDecrementStepper />
                        </NumberInputStepper>
                      </NumberInput>
                    </FormControl>
                    <FormControl>
                      <FormLabel>司機晚餐費</FormLabel>
                      <NumberInput
                        value={formData.driverDinnerFee}
                        onChange={(valStr, valNum) =>
                          handleNumberChange("driverDinnerFee", valNum)
                        }
                        min={0}
                      >
                        <NumberInputField data-testid="transportation-driverDinnerFee-input" />
                        <NumberInputStepper>
                          <NumberIncrementStepper />
                          <NumberDecrementStepper />
                        </NumberInputStepper>
                      </NumberInput>
                    </FormControl>
                    <FormControl>
                      <FormLabel>司機住宿費</FormLabel>
                      <NumberInput
                        value={formData.driverAccommodationFee}
                        onChange={(valStr, valNum) =>
                          handleNumberChange("driverAccommodationFee", valNum)
                        }
                        min={0}
                      >
                        <NumberInputField data-testid="transportation-driverAccommodationFee-input" />
                        <NumberInputStepper>
                          <NumberIncrementStepper />
                          <NumberDecrementStepper />
                        </NumberInputStepper>
                      </NumberInput>
                    </FormControl>
                  </SimpleGrid>
                </VStack>
              </Box>
            </VStack>
          </ModalBody>

          <ModalFooter>
            <Button
              data-testid="transportation-cancel-button"
              variant="ghost"
              mr={3}
              onClick={onClose}
            >
              取消
            </Button>
            <Button
              data-testid="transportation-submit-button"
              type="submit"
              colorScheme="blue"
              isLoading={isLoading}
            >
              {transportation ? "更新儲存" : "新增交通"}
            </Button>
          </ModalFooter>
        </form>
      </ModalContent>
    </Modal>
  );
}
