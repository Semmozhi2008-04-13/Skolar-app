import {
  Box,
  Button,
  Dialog,
  HStack,
  Portal,
  Text,
  VStack,
} from "@chakra-ui/react";
import { AlertTriangle } from "lucide-react";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  subtitle?: string;
  description: string;
  warningNote?: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
  destructive?: boolean;
}

export function ConfirmDialog({
  open,
  title,
  subtitle = "This action cannot be undone.",
  description,
  warningNote,
  confirmText = "Confirm",
  cancelText = "Cancel",
  onConfirm,
  onCancel,
  destructive = true,
}: ConfirmDialogProps) {
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(details) => {
        if (!details.open) onCancel();
      }}
      role={destructive ? "alertdialog" : "dialog"}
      placement="center"
      motionPreset="scale"
      size="sm"
    >
      <Portal>
        <Dialog.Backdrop bg="blackAlpha.600" backdropFilter="blur(2px)" />

        <Dialog.Positioner>
          <Dialog.Content
            borderRadius="2xl"
            maxW="430px"
            mx="4"
            p="2"
            shadow="2xl"
          >
            <Dialog.Header>
              <HStack align="center" gap="3">
                <Box
                  p="3"
                  rounded="xl"
                  bg={destructive ? "red.subtle" : "blue.subtle"}
                  color={destructive ? "red.fg" : "blue.fg"}
                >
                  <AlertTriangle size={21} />
                </Box>
                <VStack align="start" gap="0">
                  <Dialog.Title fontSize="lg" fontWeight="bold">
                    {title}
                  </Dialog.Title>
                  <Text fontSize="xs" color="fg.muted">
                    {subtitle}
                  </Text>
                </VStack>
              </HStack>
            </Dialog.Header>

            <Dialog.Body>
              <Text color="fg.muted" fontSize="sm" lineHeight="1.6">
                {description}
              </Text>
              {warningNote && (
                <Box
                  mt="3"
                  p="3"
                  rounded="lg"
                  bg={destructive ? "red.subtle" : "blue.subtle"}
                  borderWidth="1px"
                  borderColor={destructive ? "red.muted" : "blue.muted"}
                >
                  <Text fontSize="xs" color={destructive ? "red.fg" : "blue.fg"}>
                    {warningNote}
                  </Text>
                </Box>
              )}
            </Dialog.Body>

            <Dialog.Footer gap="2">
              <Button variant="outline" onClick={onCancel}>
                {cancelText}
              </Button>
              <Button
                colorPalette={destructive ? "red" : "blue"}
                onClick={onConfirm}
              >
                {confirmText}
              </Button>
            </Dialog.Footer>

            <Dialog.CloseTrigger />
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
