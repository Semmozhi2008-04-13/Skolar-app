import { useMemo, useState } from "react";
import {
  Badge,
  Box,
  Button,
  Dialog,
  Flex,
  HStack,
  IconButton,
  Portal,
  Text,
  VStack,
} from "@chakra-ui/react";
import {
  ArrowDown,
  ArrowLeftRight,
  ArrowUp,
  Eye,
  Library,
  PencilLine,
  Plus,
  Unlink,
} from "lucide-react";

import type { Concept } from "../../types/concept";
import type { Topic } from "../../types/course";
import { CONCEPT_CATEGORY_COLORS } from "../../utils/conceptHelpers";
import { ConceptDetailsContent } from "./ConceptLibrary";

interface AttachedConceptsProps {
  topic: Topic | null;
  allConcepts: Concept[];
  onOpenAttachDialog: () => void;
  onEditConcept: (concept: Concept) => void;
  onRequestReplaceConcept: (concept: Concept) => void;
  onMoveConcept: (fromIndex: number, toIndex: number) => void;
  onDetachConcept: (conceptId: string, conceptTitle: string) => void;
}

export function AttachedConcepts({
  topic,
  allConcepts,
  onOpenAttachDialog,
  onEditConcept,
  onRequestReplaceConcept,
  onMoveConcept,
  onDetachConcept,
}: AttachedConceptsProps) {
  const [previewConcept, setPreviewConcept] = useState<Concept | null>(null);

  const conceptMap = useMemo(
    () => new Map(allConcepts.map((c) => [c.id, c])),
    [allConcepts],
  );

  const attachedConcepts = useMemo(() => {
    if (!topic) return [];
    return (topic.conceptIds ?? [])
      .map((id) => conceptMap.get(id))
      .filter((item): item is Concept => item !== undefined);
  }, [topic, conceptMap]);

  if (!topic) {
    return (
      <Box
        bg="panelBg"
        borderWidth="1px"
        borderColor="panelBorder"
        rounded="2xl"
        p="5"
      >
        <HStack gap="3" color="mutedText">
          <Library size={18} />
          <Text fontSize="sm">
            Select a topic in the curriculum panel to view, attach, reorder,
            edit, replace, or remove concepts.
          </Text>
        </HStack>
      </Box>
    );
  }

  return (
    <>
      <Box
        bg="panelBg"
        borderWidth="1px"
        borderColor="panelBorder"
        rounded="2xl"
        p={{ base: "4", md: "5" }}
      >
        <VStack align="stretch" gap="4">
          <Flex justify="space-between" align="center" wrap="wrap" gap="3">
            <VStack align="start" gap="0.5">
              <HStack gap="2">
                <Library size={17} />
                <Text fontWeight="700" fontSize="md">
                  Topic concepts & materials
                </Text>
                <Badge colorPalette="purple" variant="subtle">
                  {attachedConcepts.length}
                </Badge>
              </HStack>
              <Text fontSize="xs" color="mutedText">
                Attached to topic:{" "}
                <Text as="span" fontWeight="semibold" color="fg">
                  {topic.title}
                </Text>
              </Text>
            </VStack>

            <Button
              size="xs"
              colorPalette="purple"
              variant="subtle"
              onClick={onOpenAttachDialog}
            >
              <Plus size={14} />
              Attach concepts
            </Button>
          </Flex>

          {attachedConcepts.length === 0 ? (
            <Box
              p="4"
              rounded="xl"
              borderWidth="1px"
              borderStyle="dashed"
              borderColor="panelBorder"
              textAlign="center"
            >
              <Text fontSize="sm" color="mutedText">
                No concepts attached to this topic yet.
              </Text>
              <Button
                size="xs"
                variant="ghost"
                colorPalette="purple"
                mt="2"
                onClick={onOpenAttachDialog}
              >
                Browse Concept Library
              </Button>
            </Box>
          ) : (
            <VStack align="stretch" gap="2.5">
              {attachedConcepts.map((concept, index) => {
                const badgeColor =
                  CONCEPT_CATEGORY_COLORS[concept.category] ?? "gray";

                return (
                  <Flex
                    key={concept.id}
                    p="3"
                    rounded="xl"
                    borderWidth="1px"
                    borderColor="panelBorder"
                    bg="bg.subtle"
                    justify="space-between"
                    align="start"
                    gap="3"
                  >
                    <VStack align="start" gap="1" minW="0" flex="1">
                      <HStack gap="2" wrap="wrap">
                        <Text fontWeight="600" fontSize="sm">
                          {concept.title}
                        </Text>
                        <Badge size="xs" colorPalette={badgeColor} variant="subtle">
                          {concept.category}
                        </Badge>
                        {concept.examples.length > 0 && (
                          <Badge size="xs" variant="outline">
                            {concept.examples.length} examples
                          </Badge>
                        )}
                      </HStack>
                      {concept.description && (
                        <Text fontSize="xs" color="mutedText" lineClamp={2}>
                          {concept.description}
                        </Text>
                      )}
                      {concept.tags.length > 0 && (
                        <HStack gap="1" wrap="wrap" pt="0.5">
                          {concept.tags.map((tag) => (
                            <Badge key={tag} size="xs" variant="outline">
                              #{tag}
                            </Badge>
                          ))}
                        </HStack>
                      )}
                    </VStack>

                    <HStack gap="0.5" flexShrink={0}>
                      <IconButton
                        aria-label="Move concept up"
                        title="Move concept up"
                        size="xs"
                        variant="ghost"
                        disabled={index === 0}
                        onClick={() => onMoveConcept(index, index - 1)}
                      >
                        <ArrowUp size={13} />
                      </IconButton>
                      <IconButton
                        aria-label="Move concept down"
                        title="Move concept down"
                        size="xs"
                        variant="ghost"
                        disabled={index === attachedConcepts.length - 1}
                        onClick={() => onMoveConcept(index, index + 1)}
                      >
                        <ArrowDown size={13} />
                      </IconButton>
                      <IconButton
                        aria-label={`View ${concept.title}`}
                        title="View concept content"
                        size="xs"
                        variant="ghost"
                        onClick={() => setPreviewConcept(concept)}
                      >
                        <Eye size={14} />
                      </IconButton>
                      <IconButton
                        aria-label={`Edit ${concept.title}`}
                        title="Edit concept (or save topic-specific copy)"
                        size="xs"
                        variant="ghost"
                        onClick={() => onEditConcept(concept)}
                      >
                        <PencilLine size={14} />
                      </IconButton>
                      <IconButton
                        aria-label={`Replace ${concept.title}`}
                        title="Replace with another concept"
                        size="xs"
                        variant="ghost"
                        colorPalette="blue"
                        onClick={() => onRequestReplaceConcept(concept)}
                      >
                        <ArrowLeftRight size={14} />
                      </IconButton>
                      <IconButton
                        aria-label={`Remove ${concept.title}`}
                        title="Remove from topic"
                        size="xs"
                        variant="ghost"
                        colorPalette="red"
                        onClick={() =>
                          onDetachConcept(concept.id, concept.title)
                        }
                      >
                        <Unlink size={14} />
                      </IconButton>
                    </HStack>
                  </Flex>
                );
              })}
            </VStack>
          )}
        </VStack>
      </Box>

      {/* Concept Preview Modal */}
      <Dialog.Root
        open={previewConcept !== null}
        onOpenChange={(details) => {
          if (!details.open) setPreviewConcept(null);
        }}
        placement="center"
        motionPreset="scale"
        size="lg"
      >
        <Portal>
          <Dialog.Backdrop bg="blackAlpha.600" backdropFilter="blur(2px)" />
          <Dialog.Positioner>
            <Dialog.Content rounded="2xl" p="2" mx="4" shadow="2xl">
              {previewConcept && (
                <>
                  <Dialog.Header>
                    <VStack align="start" gap="1.5">
                      <Badge
                        colorPalette={
                          CONCEPT_CATEGORY_COLORS[previewConcept.category] ??
                          "gray"
                        }
                        variant="subtle"
                      >
                        {previewConcept.category}
                      </Badge>
                      <Dialog.Title fontSize="xl" fontWeight="bold">
                        {previewConcept.title}
                      </Dialog.Title>
                      {previewConcept.description && (
                        <Text fontSize="sm" color="fg.muted">
                          {previewConcept.description}
                        </Text>
                      )}
                    </VStack>
                  </Dialog.Header>
                  <Dialog.Body>
                    <ConceptDetailsContent concept={previewConcept} />
                  </Dialog.Body>
                  <Dialog.Footer>
                    <Button
                      size="sm"
                      colorPalette="blue"
                      onClick={() => setPreviewConcept(null)}
                    >
                      Close
                    </Button>
                  </Dialog.Footer>
                </>
              )}
              <Dialog.CloseTrigger />
            </Dialog.Content>
          </Dialog.Positioner>
        </Portal>
      </Dialog.Root>
    </>
  );
}
