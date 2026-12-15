"use client";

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
  VStack,
  NumberInput,
  NumberInputField,
  NumberInputStepper,
  NumberIncrementStepper,
  NumberDecrementStepper,
  useToast,
  FormHelperText,
  Grid,
  GridItem,
  AspectRatio,
  Box,
  Image,
  IconButton,
  Center,
  Spinner,
  Text,
} from "@chakra-ui/react";
import { useState, useEffect, useRef, useCallback } from "react";
import {
  Attraction,
  AttractionFormData,
  AttractionImage,
} from "@/types/models/attraction";
import { AddIcon, DeleteIcon } from "@chakra-ui/icons";
import { uploadFile, deleteFile } from "@/services/strapi/upload";
import { ConfirmationDialog } from "@/components/common/ConfirmationDialog";

interface AttractionFormProps {
  isOpen: boolean;
  onClose: () => void;
  attraction?: Attraction;
  onSubmit: (data: AttractionFormData) => Promise<void>;
}

const initialFormData: AttractionFormData = {
  documentId: "",
  name: "",
  cost: 0,
  websiteUrl: "",
  description: "",
  regionCode: "JP00",
  images: [],
};

export function AttractionForm({
  isOpen,
  onClose,
  attraction,
  onSubmit,
}: AttractionFormProps) {
  const [formData, setFormData] = useState<AttractionFormData>(initialFormData);
  const [uiSlots, setUiSlots] = useState<(AttractionImage | null)[]>(
    Array(5).fill(null),
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadingSlots, setUploadingSlots] = useState<number[]>([]);
  const [deletingSlots, setDeletingSlots] = useState<number[]>([]);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [imageToDeleteIndex, setImageToDeleteIndex] = useState<number | null>(
    null,
  );
  const fileInputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const cancelRef = useRef<HTMLButtonElement>(null);

  const toast = useToast();

  const resetForm = useCallback(() => {
    if (attraction) {
      setFormData({
        documentId: attraction.documentId,
        name: attraction.name,
        cost: attraction.cost,
        websiteUrl: attraction.websiteUrl,
        description: attraction.description,
        regionCode: attraction.regionCode,
        images: attraction.images || [],
      });

      const slottedImages: (AttractionImage | null)[] = Array(5).fill(null);
      const incomingImages = [...(attraction.images || [])];
      const seasonMapping: { [key: string]: number } = {
        春: 1,
        夏: 2,
        秋: 3,
        冬: 4,
      };
      const unassignedImages: AttractionImage[] = [];

      incomingImages.forEach((image) => {
        let assigned = false;
        for (const season in seasonMapping) {
          if (image.name.includes(`(${season})`)) {
            const slotIndex = seasonMapping[season];
            if (!slottedImages[slotIndex]) {
              slottedImages[slotIndex] = image;
              assigned = true;
              break;
            }
          }
        }
        if (!assigned) {
          unassignedImages.push(image);
        }
      });

      if (unassignedImages.length > 0 && slottedImages[0] === null) {
        slottedImages[0] = unassignedImages.shift()!;
      }
      setUiSlots(slottedImages);
    } else {
      setFormData(initialFormData);
      setUiSlots(Array(5).fill(null));
    }
    setUploadingSlots([]);
    setDeletingSlots([]);
    setIsConfirmOpen(false);
    setImageToDeleteIndex(null);
  }, [attraction]);

  useEffect(() => {
    if (isOpen) {
      resetForm();
    }
  }, [isOpen, resetForm]);

  const handleCancel = () => {
    resetForm();
    onClose();
  };

  const updateImages = (newSlots: (AttractionImage | null)[]) => {
    setUiSlots(newSlots);
    const newImages = newSlots.filter((img): img is AttractionImage => !!img);
    setFormData((prev) => ({ ...prev, images: newImages }));
  };

  const handleFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
    index: number,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!formData.name) {
      toast({
        title: "請先輸入景點名稱",
        description: "需要景點名稱來為圖片命名。",
        status: "warning",
        duration: 3000,
        isClosable: true,
      });
      if (fileInputRefs.current[index]) {
        fileInputRefs.current[index]!.value = "";
      }
      return;
    }

    setUploadingSlots((prev) => [...prev, index]);
    try {
      const labels = ["通用", "春", "夏", "秋", "冬"];
      const label = labels[index];
      const fileExtension = file.name.split(".").pop() || "jpg";
      const newFileName = `${formData.name}(${label}).${fileExtension}`;
      const renamedFile = new File([file], newFileName, { type: file.type });

      const uploadedFiles = await uploadFile(renamedFile);
      if (uploadedFiles && uploadedFiles.length > 0) {
        const newImage: AttractionImage = {
          id: uploadedFiles[0].id,
          url: uploadedFiles[0].url,
          name: uploadedFiles[0].name,
        };
        const newSlots = [...uiSlots];
        newSlots[index] = newImage;
        updateImages(newSlots);
        toast({
          title: "圖片上傳成功",
          status: "success",
          duration: 2000,
          isClosable: true,
        });
      }
    } catch (error) {
      toast({
        title: "圖片上傳失敗",
        description: error instanceof Error ? error.message : "發生未知錯誤",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    } finally {
      setUploadingSlots((prev) => prev.filter((i) => i !== index));
    }
  };

  const handleDeleteClick = (index: number) => {
    setImageToDeleteIndex(index);
    setIsConfirmOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (imageToDeleteIndex === null) return;

    const imageToDelete = uiSlots[imageToDeleteIndex];
    if (!imageToDelete) return;

    setDeletingSlots((prev) => [...prev, imageToDeleteIndex]);
    try {
      await deleteFile(imageToDelete.id);
      const newSlots = [...uiSlots];
      newSlots[imageToDeleteIndex] = null;
      updateImages(newSlots);
      toast({
        title: "圖片已刪除",
        status: "success",
        duration: 2000,
        isClosable: true,
      });
    } catch (error) {
      toast({
        title: "圖片刪除失敗",
        description: error instanceof Error ? error.message : "發生未知錯誤",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    } finally {
      setDeletingSlots((prev) => prev.filter((i) => i !== imageToDeleteIndex));
      setIsConfirmOpen(false);
      setImageToDeleteIndex(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await onSubmit(formData);
      onClose();
    } catch (error) {
      // onSubmit in page.tsx already handles toast
    } finally {
      setIsSubmitting(false);
    }
  };

  const imageSlots = Array(5).fill(null);
  const labels = ["通用", "春", "夏", "秋", "冬"];

  return (
    <Modal isOpen={isOpen} onClose={handleCancel} size="xl">
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>{attraction ? "編輯景點" : "新增景點"}</ModalHeader>
        <ModalCloseButton />
        <form onSubmit={handleSubmit}>
          <ModalBody>
            <VStack spacing="4">
              {/* Form Controls ... */}
              <FormControl isRequired>
                <FormLabel>名稱</FormLabel>
                <Input
                  data-testid="attraction-name-input"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                />
              </FormControl>

              <FormControl isRequired>
                <FormLabel>成本</FormLabel>
                <NumberInput
                  value={formData.cost}
                  onChange={(value) =>
                    setFormData({ ...formData, cost: Number(value) })
                  }
                  min={0}
                >
                  <NumberInputField />
                  <NumberInputStepper>
                    <NumberIncrementStepper />
                    <NumberDecrementStepper />
                  </NumberInputStepper>
                </NumberInput>
              </FormControl>

              <FormControl>
                <FormLabel>官網連結</FormLabel>
                <Input
                  type="url"
                  value={formData.websiteUrl}
                  onChange={(e) =>
                    setFormData({ ...formData, websiteUrl: e.target.value })
                  }
                />
              </FormControl>

              <FormControl>
                <FormLabel>描述</FormLabel>
                <Textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                />
              </FormControl>

              <FormControl isRequired>
                <FormLabel>地區代碼</FormLabel>
                <Input
                  value={formData.regionCode}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      regionCode: e.target.value.toUpperCase(),
                    })
                  }
                  placeholder="例如：JP11"
                />
              </FormControl>

              <FormControl>
                <FormLabel>圖片管理</FormLabel>
                <Grid templateColumns="repeat(3, 1fr)" gap={4}>
                  {imageSlots.map((_, index) => {
                    const image = uiSlots[index];
                    const isUploading = uploadingSlots.includes(index);
                    const isDeleting = deletingSlots.includes(index);
                    const label = labels[index];

                    return (
                      <GridItem key={index}>
                        <VStack align="stretch" spacing={1}>
                          <Text
                            textAlign="center"
                            fontSize="sm"
                            color="gray.600"
                            fontWeight="medium"
                          >
                            {label}
                          </Text>
                          <AspectRatio ratio={16 / 9}>
                            <Box
                              borderWidth="2px"
                              borderColor="gray.300"
                              borderStyle="dashed"
                              rounded="md"
                              display="flex"
                              alignItems="center"
                              justifyContent="center"
                              position="relative"
                              overflow="hidden"
                              bg="gray.50"
                            >
                              {isDeleting || isUploading ? (
                                <Spinner />
                              ) : image ? (
                                <>
                                  <Image
                                    src={
                                      process.env.NEXT_PUBLIC_STRAPI_MEDIA_URL +
                                      image.url
                                    }
                                    alt={image.name}
                                    objectFit="cover"
                                  />
                                  <IconButton
                                    aria-label="刪除圖片"
                                    icon={<DeleteIcon />}
                                    size="sm"
                                    colorScheme="red"
                                    position="absolute"
                                    top={1}
                                    right={1}
                                    onClick={() => handleDeleteClick(index)}
                                    isLoading={isDeleting}
                                  />
                                </>
                              ) : (
                                <Center
                                  as="button"
                                  type="button"
                                  data-testid={`file-input-trigger-${index}`}
                                  w="100%"
                                  h="100%"
                                  onClick={() =>
                                    fileInputRefs.current[index]?.click()
                                  }
                                >
                                  <AddIcon color="gray.500" />
                                  <Input
                                    type="file"
                                    accept="image/*"
                                    hidden
                                    data-testid={`file-input-${index}`}
                                    ref={(el) => {
                                      fileInputRefs.current[index] = el;
                                    }}
                                    onChange={(e) => handleFileChange(e, index)}
                                  />
                                </Center>
                              )}
                            </Box>
                          </AspectRatio>
                        </VStack>
                      </GridItem>
                    );
                  })}
                </Grid>
                <FormHelperText>最多上傳 5 張圖片。</FormHelperText>
              </FormControl>
            </VStack>
          </ModalBody>

          <ModalFooter>
            <Button
              variant="ghost"
              mr={3}
              onClick={handleCancel}
              ref={cancelRef}
            >
              取消
            </Button>
            <Button colorScheme="blue" type="submit" isLoading={isSubmitting}>
              {attraction ? "更新" : "新增"}
            </Button>
          </ModalFooter>
        </form>
        <ConfirmationDialog
          isOpen={isConfirmOpen}
          onClose={() => setIsConfirmOpen(false)}
          onConfirm={handleConfirmDelete}
          title="確認刪除圖片"
          body="您確定要刪除這張圖片嗎？此操作將會從伺服器永久移除檔案，且無法復原。"
          confirmButtonText="確認刪除"
          cancelButtonText="取消"
          confirmButtonColorScheme="red"
          leastDestructiveRef={cancelRef}
          isConfirming={deletingSlots.includes(imageToDeleteIndex ?? -1)}
          showAdminConfirmOnly={false}
        />
      </ModalContent>
    </Modal>
  );
}
