import { HStack, Heading, Text, VStack } from "@chakra-ui/react";
import type { ReactNode } from "react";

interface SectionHeadingProps {
  title: string;
  description?: string;
  action?: ReactNode;
}

export function SectionHeading({ title, description, action }: SectionHeadingProps) {
  return (
    <HStack align="start" justify="space-between" gap="4" wrap="wrap">
      <VStack align="start" gap="1">
        <Heading size="2xl" letterSpacing="-0.04em">{title}</Heading>
        {description && <Text color="mutedText" fontSize="sm">{description}</Text>}
      </VStack>
      {action}
    </HStack>
  );
}
