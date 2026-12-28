import {
  Badge,
  Box,
  Button,
  Checkbox,
  Flex,
  HStack,
  IconButton,
  Text,
  VStack,
} from "@chakra-ui/react";
import { Check, Eye, Link2, PencilLine, Trash2 } from "lucide-react";

import type { Concept } from "../../types/concept";
import { CONCEPT_CATEGORY_COLORS } from "../../utils/conceptHelpers";

interface ConceptCardProps {
  concept: Concept;
  usageCount: number;
  onView: (concept: Concept) => void;
  onEdit: (concept: Concept) => void;
  onDelete: (concept: Concept) => void;
  attachMode?: boolean;
  isAlreadyAttached?: boolean;
  isSelectedForAttach?: boolean;
  onToggleSelectForAttach?: (conceptId: string) => void;
}

export function ConceptCard({
  concept,
  usageCount,
  onView,
  onEdit,
  onDelete,
  attachMode = false,
  isAlreadyAttached = false,
  isSelectedForAttach = false,
  onToggleSelectForAttach,
}: ConceptCardProps) {
  const categoryColor = CONCEPT_CATEGORY_COLORS[concept.category] ?? "gray";

  return (
    <Box
      bg="panelBg"
      borderWidth="1px"
      borderColor={
        isSelectedForAttach
          ? "blue.border"
          : isAlreadyAttached
            ? "purple.border"
            : "panelBorder"
      }
      rounded="2xl"
      p="4"
      display="flex"
      flexDirection="column"
      justifyContent="space-between"
      gap="3"
      transition="border-color 0.15s ease"
      className="transition-colors duration-150 dark:bg-skolar-card"
    >
      <VStack align="stretch" gap="2.5">
        <HStack justify="space-between" align="start" gap="2">
          <HStack gap="2" wrap="wrap">
            <Badge colorPalette={categoryColor} variant="subtle" size="sm">
              {concept.category}
            </Badge>
            {usageCount > 0 && (
              <Badge variant="outline" colorPalette="gray" size="xs">
                <Link2 size={10} />
                {usageCount} {usageCount === 1 ? "usage" : "usages"}
              </Badge>
            )}
          </HStack>

          {attachMode ? (
            isAlreadyAttached ? (
              <Badge colorPalette="purple" variant="solid" size="xs">
                <Check size={11} />
                Attached
              </Badge>
            ) : (
              <Checkbox.Root
                checked={isSelectedForAttach}
                onCheckedChange={() => onToggleSelectForAttach?.(concept.id)}
                colorPalette="blue"
              >
                <Checkbox.HiddenInput />
                <Checkbox.Control />
              </Checkbox.Root>
            )
          ) : (
            <HStack gap="0.5">
              <IconButton
                aria-label={`View ${concept.title}`}
                title="View details"
                size="xs"
                variant="ghost"
                onClick={() => onView(concept)}
              >
                <Eye size={14} />
              </IconButton>
              <IconButton
                aria-label={`Edit ${concept.title}`}
                title="Edit concept"
                size="xs"
                variant="ghost"
                onClick={() => onEdit(concept)}
              >
                <PencilLine size={14} />
              </IconButton>
              <IconButton
                aria-label={`Delete ${concept.title}`}
                title="Delete concept"
                size="xs"
                variant="ghost"
                colorPalette="red"
                onClick={() => onDelete(concept)}
              >
                <Trash2 size={14} />
              </IconButton>
            </HStack>
          )}
        </HStack>

        <Box>
          <Text fontWeight="700" fontSize="md" lineClamp={1}>
            {concept.title}
          </Text>
          <Text color="mutedText" fontSize="sm" lineClamp={2} mt="1" minH="40px">
            {concept.description || "No short description provided."}
          </Text>
        </Box>

        {concept.tags.length > 0 && (
          <HStack gap="1.5" wrap="wrap">
            {concept.tags.map((tag) => (
              <Badge key={tag} size="xs" variant="subtle" colorPalette="gray">
                #{tag}
              </Badge>
            ))}
          </HStack>
        )}
      </VStack>

      <Flex
        justify="space-between"
        align="center"
        pt="2.5"
        borderTopWidth="1px"
        borderColor="panelBorder"
        gap="2"
      >
        <Text fontSize="xs" color="mutedText" suppressHydrationWarning>
          Updated {new Date(concept.updatedAt).toLocaleDateString()}
        </Text>

        {attachMode ? (
          <HStack gap="1.5">
            <Button size="xs" variant="ghost" onClick={() => onView(concept)}>
              Preview
            </Button>
            {!isAlreadyAttached && (
              <Button
                size="xs"
                variant={isSelectedForAttach ? "solid" : "subtle"}
                colorPalette="blue"
                onClick={() => onToggleSelectForAttach?.(concept.id)}
              >
                {isSelectedForAttach ? "Selected" : "Select"}
              </Button>
            )}
          </HStack>
        ) : (
          <Button
            size="xs"
            variant="subtle"
            colorPalette="blue"
            onClick={() => onView(concept)}
          >
            View concept
          </Button>
        )}
      </Flex>
    </Box>
  );
}
