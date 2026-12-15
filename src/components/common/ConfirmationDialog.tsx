import {
  AlertDialog,
  AlertDialogBody,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogOverlay,
  Button,
  Text,
} from "@chakra-ui/react";
import React from "react";

interface ConfirmationDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  body: React.ReactNode;
  confirmButtonText?: string;
  cancelButtonText?: string;
  confirmButtonColorScheme?: string;
  leastDestructiveRef: React.RefObject<HTMLButtonElement>;
  isConfirming?: boolean;
  showAdminConfirmOnly?: boolean; // To control if confirm button is admin-only
  isAdmin?: boolean; // User's admin status
}

export function ConfirmationDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  body,
  confirmButtonText = "刪除",
  cancelButtonText = "取消",
  confirmButtonColorScheme = "red",
  leastDestructiveRef,
  isConfirming,
  showAdminConfirmOnly = false, // Default to false to make confirm button visible by default
  isAdmin = false,
}: ConfirmationDialogProps) {
  return (
    <AlertDialog
      isOpen={isOpen}
      leastDestructiveRef={leastDestructiveRef}
      onClose={onClose}
      isCentered
    >
      <AlertDialogOverlay>
        <AlertDialogContent borderRadius="lg">
          <AlertDialogHeader fontSize="lg" fontWeight="bold">
            {title}
          </AlertDialogHeader>
          <AlertDialogBody>
            {typeof body === "string" ? <Text>{body}</Text> : body}
          </AlertDialogBody>
          <AlertDialogFooter>
            <Button
              ref={leastDestructiveRef}
              onClick={onClose}
              borderRadius="md"
            >
              {cancelButtonText}
            </Button>
            {(!showAdminConfirmOnly || isAdmin) && (
              <Button
                colorScheme={confirmButtonColorScheme}
                onClick={onConfirm}
                ml={3}
                borderRadius="md"
                isLoading={isConfirming}
              >
                {confirmButtonText}
              </Button>
            )}
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialogOverlay>
    </AlertDialog>
  );
}
