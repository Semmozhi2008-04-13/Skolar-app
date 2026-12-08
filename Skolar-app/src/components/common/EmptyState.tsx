import { BookOpen } from "lucide-react";
import { Box, Button, Heading, Text, VStack } from "@chakra-ui/react";

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <VStack py="14" px="6" gap="3" borderWidth="1px" borderStyle="dashed" borderColor="panelBorder" rounded="2xl" bg="panelBg">
      <Box p="4" rounded="2xl" bg="brand.50" color="brand.600"><BookOpen size={26} /></Box>
      <Heading size="md">{title}</Heading>
      <Text color="mutedText" fontSize="sm" textAlign="center" maxW="sm">{description}</Text>
      {actionLabel && onAction && <Button colorPalette="blue" onClick={onAction}>{actionLabel}</Button>}
    </VStack>
  );
}
