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
  VStack,
  FormErrorMessage,
} from "@chakra-ui/react";
import { useForm } from "react-hook-form";
import { useEffect, useState } from "react";
import { Customer, CustomerFormData } from "@/types/models/customer";
import { ItinerarySearchSelect } from "./ItinerarySearchSelect";

interface CustomerFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CustomerFormData) => Promise<void>;
  customer?: Customer;
}

interface CustomerItinerary {
  id: string;
  documentId: string;
  name: string;
  departureDate?: string;
}

export const CustomerForm = ({
  isOpen,
  onClose,
  onSubmit,
  customer,
}: CustomerFormProps) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CustomerFormData>();

  // 行程選擇狀態
  const [selectedItineraries, setSelectedItineraries] = useState<
    CustomerItinerary[]
  >([]);

  useEffect(() => {
    if (isOpen) {
      if (customer) {
        reset(customer);
        // 載入客戶現有的行程
        const customerItineraries = customer.itineraries || [];
        console.log("🏢 CustomerForm - Loading customer itineraries:", {
          customerId: customer.id,
          customerName: customer.name,
          itineraries: customerItineraries.map((item) => ({
            id: item.id,
            idType: typeof item.id,
            name: item.name,
            documentId: item.documentId,
          })),
          willPassAsOriginal: (customer.itineraries || []).map((item) => ({
            id: item.id,
            idType: typeof item.id,
            name: item.name,
          })),
        });
        setSelectedItineraries(customerItineraries);
      } else {
        console.log(
          "🏢 CustomerForm - New customer mode, clearing itineraries",
        );
        reset({
          name: "",
          mobile: "",
        });
        // 清空行程選擇
        setSelectedItineraries([]);
      }
    }
  }, [customer, reset, isOpen]);

  const handleFormSubmit = async (data: CustomerFormData) => {
    // 從 react-hook-form 傳來的 data 可能包含 id, createdAt 等不應提交的欄位
    // 這裡我們建立一個乾淨的物件，只包含 CustomerFormData 中定義的欄位
    const cleanData: CustomerFormData = {
      name: data.name,
      mobile: data.mobile,
      address: data.address,
      notes: data.notes,
      // 將選擇的行程 ID 陣列加入
      itineraries: selectedItineraries.map((itinerary) => itinerary.id),
    };
    await onSubmit(cleanData);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="xl" isCentered>
      <ModalOverlay />
      <ModalContent as="form" onSubmit={handleSubmit(handleFormSubmit)}>
        <ModalHeader>{customer ? "編輯客戶" : "新增客戶"}</ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          <VStack spacing={4}>
            <FormControl isInvalid={!!errors.name}>
              <FormLabel htmlFor="name">客戶名稱</FormLabel>
              <Input
                id="name"
                {...register("name", { required: "客戶名稱為必填欄位" })}
              />
              <FormErrorMessage>{errors.name?.message}</FormErrorMessage>
            </FormControl>

            <FormControl isInvalid={!!errors.mobile}>
              <FormLabel htmlFor="mobile">聯絡電話</FormLabel>
              <Input
                id="mobile"
                type="tel"
                {...register("mobile", { required: "聯絡電話為必填欄位" })}
              />
              <FormErrorMessage>{errors.mobile?.message}</FormErrorMessage>
            </FormControl>

            <ItinerarySearchSelect
              selectedItineraries={selectedItineraries}
              onItinerariesChange={setSelectedItineraries}
              originalItineraries={customer?.itineraries || []}
            />
          </VStack>
        </ModalBody>
        <ModalFooter>
          <Button onClick={onClose} mr={3} variant="ghost">
            取消
          </Button>
          <Button colorScheme="blue" type="submit" isLoading={isSubmitting}>
            {customer ? "儲存變更" : "新增客戶"}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};
