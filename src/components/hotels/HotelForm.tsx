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
  Textarea,
  Button,
  VStack,
  useToast,
  FormHelperText,
} from "@chakra-ui/react";
import { Hotel, HotelFormData } from "@/types/models/hotel";

interface HotelFormProps {
  isOpen: boolean;
  onClose: () => void;
  hotel?: Hotel;
  onSubmit: (data: HotelFormData) => Promise<void>;
}

// const regionCodeOptions = [
//   { value: 'JP-TYO', label: '東京 (JP-TYO)' },
//   { value: 'JP-KYO', label: '京都 (JP-KYO)' },
//   // Add more regions as needed
// ]

export function HotelForm({
  isOpen,
  onClose,
  hotel,
  onSubmit,
}: HotelFormProps) {
  const [formData, setFormData] = useState<HotelFormData>({
    name: "",
    websiteUrl: "",
    description: "",
    regionCode: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const toast = useToast();

  useEffect(() => {
    if (isOpen) {
      if (hotel) {
        setFormData({
          name: hotel.name || "",
          websiteUrl: hotel.websiteUrl || "",
          description: hotel.description || "",
          regionCode: hotel.regionCode || "",
        });
      } else {
        setFormData({
          name: "",
          websiteUrl: "",
          description: "",
          regionCode: "JP00",
        });
      }
    }
  }, [hotel, isOpen]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await onSubmit(formData);
      onClose();
    } catch (error) {
      console.error("Error submitting hotel form in HotelForm:", error);
      toast({
        title: hotel ? "飯店更新失敗" : "飯店新增失敗",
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
    <Modal isOpen={isOpen} onClose={onClose} size="xl">
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>{hotel ? "編輯飯店" : "新增飯店"}</ModalHeader>
        <ModalCloseButton />
        <form onSubmit={handleSubmit}>
          <ModalBody>
            <VStack spacing={4}>
              <FormControl isRequired>
                <FormLabel>飯店名稱</FormLabel>
                <Input
                  data-testid="hotel-name-input"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="輸入飯店名稱"
                />
              </FormControl>

              <FormControl>
                <FormLabel>官方網站</FormLabel>
                <Input
                  data-testid="hotel-websiteUrl-input"
                  type="url"
                  name="websiteUrl"
                  value={formData.websiteUrl}
                  onChange={handleChange}
                  placeholder="https://example.com"
                />
              </FormControl>

              <FormControl>
                <FormLabel>描述</FormLabel>
                <Textarea
                  data-testid="hotel-description-input"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="輸入飯店描述、特色等資訊"
                />
              </FormControl>

              <FormControl isRequired>
                <FormLabel>地區代碼</FormLabel>
                <Input
                  data-testid="hotel-regionCode-input"
                  name="regionCode"
                  value={formData.regionCode.toUpperCase()}
                  onChange={handleChange}
                  placeholder="例如：JP11"
                />
              </FormControl>
            </VStack>
          </ModalBody>

          <ModalFooter>
            <Button
              data-testid="hotel-cancel-button"
              variant="ghost"
              mr={3}
              onClick={onClose}
            >
              取消
            </Button>
            <Button
              data-testid="hotel-submit-button"
              type="submit"
              colorScheme="blue"
              isLoading={isLoading}
            >
              {hotel ? "更新" : "新增"}
            </Button>
          </ModalFooter>
        </form>
      </ModalContent>
    </Modal>
  );
}
