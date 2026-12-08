import { BookOpen, type LucideIcon } from "lucide-react";
import { Box, Button, Heading, Text, VStack } from "@chakra-ui/react";

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: LucideIcon;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
  icon: Icon = BookOpen,
}: EmptyStateProps) {
  return (
    <VStack
      py="12"
      px="6"
      gap="3"
      borderWidth="1px"
      borderStyle="dashed"
      borderColor="panelBorder"
      rounded="2xl"
      bg="panelBg"
    >
      <Box p="4" rounded="2xl" bg="blue.subtle" color="blue.fg">
        <Icon size={26} />
      </Box>
      <Heading size="md" textAlign="center">
        {title}
      </Heading>
      <Text color="mutedText" fontSize="sm" textAlign="center" maxW="sm">
        {description}
      </Text>
      {actionLabel && onAction && (
        <Button colorPalette="blue" onClick={onAction} mt="1">
          {actionLabel}
        </Button>
      )}
    </VStack>
  );
}
