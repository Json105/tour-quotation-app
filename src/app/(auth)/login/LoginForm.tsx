"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Input,
  VStack,
  Heading,
  useToast,
} from "@chakra-ui/react";
import { useAuthStore } from "@/store/authStore";
import Image from "next/image";

export default function LoginForm() {
  // State for email and password
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const toast = useToast();
  const { login } = useAuthStore();

  // Handle form submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await login(email, password);
      toast({
        title: "登入成功",
        status: "success",
        duration: 3000,
        isClosable: true,
      });
      router.push("/");
    } catch (error) {
      toast({
        title: "登入失敗",
        description: "請檢查您的電子郵件和密碼",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Render login form UI
  return (
    <Box
      minH="100vh"
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      bgGradient="linear(to-b, brand.500, brand.400)"
    >
      <Box mt={16} mb={8}>
        <Image
          src="/images/brand-logo.png"
          alt="WanderTour Logo"
          width={300}
          height={120}
        />
      </Box>
      <Box
        w="md"
        p="8"
        bg="white"
        borderRadius="lg"
        boxShadow="xl"
        display="flex"
        flexDirection="column"
        alignItems="center"
      >
        <Heading size="lg" color="brand.600" mb={6}>
          行程報價系統
        </Heading>
        <form onSubmit={handleSubmit} style={{ width: "100%" }}>
          <VStack spacing="4">
            <FormControl isRequired>
              <FormLabel>電子郵件</FormLabel>
              <Input
                type="email"
                placeholder="demo@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </FormControl>
            <FormControl isRequired>
              <FormLabel>密碼</FormLabel>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </FormControl>
            <Button
              type="submit"
              width="full"
              isLoading={isLoading}
              size="lg"
              bgGradient="linear(to-r, brand.500, brand.700)"
              color="white"
              _hover={{
                bgGradient: "linear(to-r, brand.600, brand.800)",
                boxShadow: "lg",
              }}
              fontWeight="bold"
              fontSize="lg"
              borderRadius="md"
              boxShadow="md"
            >
              登入
            </Button>
          </VStack>
        </form>
      </Box>
    </Box>
  );
}
