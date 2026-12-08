import { Box, HStack, Text, VStack } from "@chakra-ui/react";
import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string | number;
  helperText?: string;
  icon: LucideIcon;
  colorPalette?: "blue" | "purple" | "green" | "teal" | "orange";
}

export function StatCard({
  label,
  value,
  helperText,
  icon: Icon,
  colorPalette = "blue",
}: StatCardProps) {
  return (
    <HStack
      bg="panelBg"
      borderWidth="1px"
      borderColor="panelBorder"
      rounded="2xl"
      p="4"
      gap="4"
      justify="space-between"
      align="center"
      className="transition-colors duration-150 dark:bg-skolar-card dark:border-skolar-border"
    >
      <VStack align="start" gap="0.5" minW="0">
        <Text color="mutedText" fontSize="xs" fontWeight="medium">
          {label}
        </Text>
        <Text fontWeight="800" fontSize="2xl" letterSpacing="-0.04em" lineHeight="1.2">
          {value}
        </Text>
        {helperText && (
          <Text color="mutedText" fontSize="xs" truncate>
            {helperText}
          </Text>
        )}
      </VStack>

      <Box
        p="3"
        rounded="xl"
        bg={`${colorPalette}.subtle`}
        color={`${colorPalette}.fg`}
        flexShrink={0}
      >
        <Icon size={20} />
      </Box>
    </HStack>
  );
}
