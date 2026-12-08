
import {
  Button,
  Dialog,
  Portal,
} from "@chakra-ui/react";
import { AlertTriangle } from "lucide-react";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
  destructive?: boolean;
}

export function ConfirmDialog({
  open,
  title,
  description,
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
      placement="center"
      motionPreset="scale"
    >
      <Portal>
        <Dialog.Backdrop bg="blackAlpha.600" />

        <Dialog.Positioner>
          <Dialog.Content
            borderRadius="2xl"
            maxW="420px"
            mx="4"
            p="2"
            shadow="2xl"
          >
            <Dialog.Header>
              <Dialog.Title
                display="flex"
                alignItems="center"
                gap="3"
                fontSize="lg"
                fontWeight="bold"
              >
                <Button
                  as="span"
                  pointerEvents="none"
                  size="lg"
                  rounded="xl"
                  colorPalette={destructive ? "red" : "blue"}
                  variant="subtle"
                >
                  <AlertTriangle size={20} />
                </Button>
                {title}
              </Dialog.Title>
            </Dialog.Header>

            <Dialog.Body color="fg.muted" fontSize="sm">
              {description}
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
