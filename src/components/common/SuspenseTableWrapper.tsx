import { Suspense, ReactNode } from "react";
import {
  Center,
  VStack,
  Spinner,
  Text,
  useColorModeValue,
} from "@chakra-ui/react";

interface SuspenseTableWrapperProps {
  children: ReactNode;
  fallback?: ReactNode;
}

const DefaultFallback = () => {
  const spinnerColor = useColorModeValue("blue.500", "blue.300");
  const textColor = useColorModeValue("gray.500", "gray.400");
  return (
    <Center py={20}>
      <VStack spacing={4}>
        <Spinner size="xl" color={spinnerColor} thickness="4px" />
        <Text color={textColor}>載入中...</Text>
      </VStack>
    </Center>
  );
};

export function SuspenseTableWrapper({
  children,
  fallback,
}: SuspenseTableWrapperProps) {
  return (
    <Suspense fallback={fallback || <DefaultFallback />}>{children}</Suspense>
  );
}
