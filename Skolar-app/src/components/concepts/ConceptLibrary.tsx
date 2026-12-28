"use client";

import { useMemo, useState } from "react";
import {
  Badge,
  Box,
  Button,
  Code,
  Dialog,
  Flex,
  Grid,
  Heading,
  HStack,
  Portal,
  Separator,
  Text,
  VStack,
} from "@chakra-ui/react";
import { Check, CheckCircle2, Library, PencilLine, Plus } from "lucide-react";

import { useAppSelector } from "../../store/hooks";
import { selectConcepts } from "../../features/concepts/conceptSlice";
import { selectCourses } from "../../features/courses/courseSlice";
import { useDeleteConceptMutation } from "../../queries/useSkolarQueries";
import type { Concept, ConceptCategory } from "../../types/concept";
import {
  CONCEPT_CATEGORY_COLORS,
  filterConcepts,
  getConceptUsageCount,
} from "../../utils/conceptHelpers";
import { ConfirmDialog } from "../common/ConfirmDialog";
import { EmptyState } from "../common/EmptyState";
import { SafeMarkdownPreview } from "../topics/TopicEditor";
import { toaster } from "../ui/toaster";
import { ConceptCard } from "./ConceptCard";
import { ConceptFilters } from "./ConceptFilters";
import { ConceptFormDialog } from "./ConceptFormDialog";

interface AttachTargetConfig {
  targetLabel: string;
  subtitle?: string;
  attachedConceptIds: string[];
  singleSelect?: boolean;
  confirmLabel?: string;
  onAttachConcepts: (conceptIds: string[]) => void;
  onCancel?: () => void;
}

interface ConceptLibraryProps {
  attachTarget?: AttachTargetConfig;
  compact?: boolean;
}

export function ConceptLibrary({
  attachTarget,
  compact = false,
}: ConceptLibraryProps) {
  const concepts = useAppSelector(selectConcepts);
  const courses = useAppSelector(selectCourses);
  const deleteConceptMutation = useDeleteConceptMutation();

  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<
    ConceptCategory | "All"
  >("All");
  const [selectedForAttach, setSelectedForAttach] = useState<string[]>([]);

  const [formOpen, setFormOpen] = useState(false);
  const [editingConcept, setEditingConcept] = useState<Concept | null>(null);
  const [viewingConcept, setViewingConcept] = useState<Concept | null>(null);
  const [deletingConcept, setDeletingConcept] = useState<Concept | null>(null);

  const filteredConcepts = useMemo(
    () => filterConcepts(concepts, query, selectedCategory),
    [concepts, query, selectedCategory],
  );

  const attachedSet = useMemo(
    () => new Set(attachTarget?.attachedConceptIds ?? []),
    [attachTarget?.attachedConceptIds],
  );

  function handleClearFilters() {
    setQuery("");
    setSelectedCategory("All");
  }

  function toggleAttachSelection(conceptId: string) {
    if (attachedSet.has(conceptId)) return;

    if (attachTarget?.singleSelect) {
      setSelectedForAttach((prev) =>
        prev.includes(conceptId) ? [] : [conceptId],
      );
      return;
    }

    setSelectedForAttach((prev) =>
      prev.includes(conceptId)
        ? prev.filter((id) => id !== conceptId)
        : [...prev, conceptId],
    );
  }

  function handleConfirmAttach() {
    if (!attachTarget || selectedForAttach.length === 0) return;
    attachTarget.onAttachConcepts(selectedForAttach);
    setSelectedForAttach([]);
  }

  function handleConfirmDelete() {
    if (!deletingConcept) return;
    deleteConceptMutation.mutate(deletingConcept.id);
    toaster.create({
      title: "Concept deleted",
      description: `"${deletingConcept.title}" was deleted and detached from all topics.`,
      type: "success",
    });
    if (viewingConcept?.id === deletingConcept.id) {
      setViewingConcept(null);
    }
    setDeletingConcept(null);
  }

  const deletingUsageCount = deletingConcept
    ? getConceptUsageCount(courses, deletingConcept.id)
    : 0;

  return (
    <>
      <VStack align="stretch" gap="5">
        <Flex
          justify="space-between"
          align={{ base: "start", sm: "center" }}
          direction={{ base: "column", sm: "row" }}
          gap="3"
        >
          <VStack align="start" gap="0.5">
            <HStack gap="2">
              <Text fontWeight="750" fontSize="lg">
                {attachTarget ? attachTarget.targetLabel : "Concept Library"}
              </Text>
              <Badge colorPalette="purple" variant="subtle">
                {concepts.length} total
              </Badge>
            </HStack>
            <Text color="mutedText" fontSize="sm">
              {attachTarget?.subtitle ??
                (attachTarget
                  ? "Select one or more reusable concepts to attach."
                  : "Create reusable concepts with explanations, examples, and key points.")}
            </Text>
          </VStack>

          <Button
            colorPalette="blue"
            size="sm"
            onClick={() => {
              setEditingConcept(null);
              setFormOpen(true);
            }}
          >
            <Plus size={16} />
            New concept
          </Button>
        </Flex>

        <ConceptFilters
          query={query}
          onQueryChange={setQuery}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          totalCount={concepts.length}
          filteredCount={filteredConcepts.length}
          onClearFilters={handleClearFilters}
        />

        {filteredConcepts.length === 0 ? (
          <EmptyState
            icon={Library}
            title={
              concepts.length === 0
                ? "Your Concept Library is empty"
                : "No matching concepts"
            }
            description={
              concepts.length === 0
                ? "Create standalone concepts once and reuse them across multiple topics."
                : "Try clearing your search or selecting another category."
            }
            actionLabel={
              concepts.length === 0 ? "Create first concept" : "Clear filters"
            }
            onAction={
              concepts.length === 0
                ? () => {
                    setEditingConcept(null);
                    setFormOpen(true);
                  }
                : handleClearFilters
            }
          />
        ) : (
          <Grid
            templateColumns={{
              base: "1fr",
              md: compact ? "1fr" : "repeat(2, 1fr)",
              xl: compact
                ? "1fr"
                : attachTarget
                  ? "repeat(2, 1fr)"
                  : "repeat(3, 1fr)",
            }}
            gap="4"
          >
            {filteredConcepts.map((concept) => (
              <ConceptCard
                key={concept.id}
                concept={concept}
                usageCount={getConceptUsageCount(courses, concept.id)}
                onView={(item) => setViewingConcept(item)}
                onEdit={(item) => {
                  setEditingConcept(item);
                  setFormOpen(true);
                }}
                onDelete={(item) => setDeletingConcept(item)}
                attachMode={Boolean(attachTarget)}
                isAlreadyAttached={attachedSet.has(concept.id)}
                isSelectedForAttach={selectedForAttach.includes(concept.id)}
                onToggleSelectForAttach={toggleAttachSelection}
              />
            ))}
          </Grid>
        )}

        {attachTarget && (
          <Flex
            justify="space-between"
            align="center"
            pt="3"
            borderTopWidth="1px"
            borderColor="panelBorder"
            wrap="wrap"
            gap="3"
          >
            <Text fontSize="sm" color="mutedText">
              {selectedForAttach.length} concept
              {selectedForAttach.length === 1 ? "" : "s"} selected
            </Text>
            <HStack gap="2">
              {attachTarget.onCancel && (
                <Button variant="outline" size="sm" onClick={attachTarget.onCancel}>
                  Cancel
                </Button>
              )}
              <Button
                colorPalette="blue"
                size="sm"
                disabled={selectedForAttach.length === 0}
                onClick={handleConfirmAttach}
              >
                <Check size={15} />
                {attachTarget.confirmLabel ??
                  `Attach selected (${selectedForAttach.length})`}
              </Button>
            </HStack>
          </Flex>
        )}
      </VStack>

      <ConceptFormDialog
        open={formOpen}
        concept={editingConcept}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) setEditingConcept(null);
        }}
      />

      {/* Concept Details Dialog */}
      <Dialog.Root
        open={viewingConcept !== null}
        onOpenChange={(details) => {
          if (!details.open) setViewingConcept(null);
        }}
        placement="center"
        motionPreset="scale"
        size="lg"
      >
        <Portal>
          <Dialog.Backdrop bg="blackAlpha.600" backdropFilter="blur(2px)" />
          <Dialog.Positioner>
            <Dialog.Content rounded="2xl" p="2" mx="4" shadow="2xl">
              {viewingConcept && (
                <>
                  <Dialog.Header>
                    <VStack align="start" gap="2" pr="6">
                      <HStack gap="2" wrap="wrap">
                        <Badge
                          colorPalette={
                            CONCEPT_CATEGORY_COLORS[viewingConcept.category] ??
                            "gray"
                          }
                          variant="subtle"
                        >
                          {viewingConcept.category}
                        </Badge>
                        {viewingConcept.tags.map((tag) => (
                          <Badge key={tag} size="xs" variant="outline">
                            #{tag}
                          </Badge>
                        ))}
                      </HStack>
                      <Dialog.Title fontSize="xl" fontWeight="bold">
                        {viewingConcept.title}
                      </Dialog.Title>
                      {viewingConcept.description && (
                        <Text fontSize="sm" color="fg.muted">
                          {viewingConcept.description}
                        </Text>
                      )}
                    </VStack>
                  </Dialog.Header>

                  <Dialog.Body>
                    <ConceptDetailsContent concept={viewingConcept} />
                  </Dialog.Body>

                  <Dialog.Footer justifyContent="space-between">
                    <Text fontSize="xs" color="fg.muted" suppressHydrationWarning>
                      Updated {new Date(viewingConcept.updatedAt).toLocaleString()}
                    </Text>
                    <HStack gap="2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          const target = viewingConcept;
                          setViewingConcept(null);
                          setEditingConcept(target);
                          setFormOpen(true);
                        }}
                      >
                        <PencilLine size={14} />
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        colorPalette="blue"
                        onClick={() => setViewingConcept(null)}
                      >
                        Close
                      </Button>
                    </HStack>
                  </Dialog.Footer>
                </>
              )}
              <Dialog.CloseTrigger />
            </Dialog.Content>
          </Dialog.Positioner>
        </Portal>
      </Dialog.Root>

      <ConfirmDialog
        open={deletingConcept !== null}
        title="Delete concept?"
        description={`Are you sure you want to delete "${deletingConcept?.title ?? ""}" from your Concept Library?`}
        warningNote={
          deletingUsageCount > 0
            ? `This concept is currently attached to ${deletingUsageCount} topic${deletingUsageCount === 1 ? "" : "s"}. Deleting it will also remove those topic references.`
            : undefined
        }
        confirmText="Delete concept"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingConcept(null)}
      />
    </>
  );
}

export function ConceptDetailsContent({ concept }: { concept: Concept }) {
  return (
    <VStack align="stretch" gap="4">
      <Separator />
      <Box>
        <Heading size="xs" color="fg.muted" textTransform="uppercase" mb="2">
          Explanation
        </Heading>
        <SafeMarkdownPreview
          content={concept.explanation || concept.content}
        />
      </Box>

      {concept.examples.length > 0 && (
        <Box>
          <Heading size="xs" color="fg.muted" textTransform="uppercase" mb="2">
            Examples
          </Heading>
          <VStack align="stretch" gap="2">
            {concept.examples.map((ex, i) => (
              <Code
                key={i}
                p="3"
                rounded="lg"
                fontSize="xs"
                display="block"
                whiteSpace="pre-wrap"
              >
                {ex}
              </Code>
            ))}
          </VStack>
        </Box>
      )}

      {concept.keyPoints.length > 0 && (
        <Box>
          <Heading size="xs" color="fg.muted" textTransform="uppercase" mb="2">
            Key Points
          </Heading>
          <VStack align="stretch" gap="1.5">
            {concept.keyPoints.map((kp, i) => (
              <HStack key={i} align="start" gap="2">
                <Box color="green.fg" mt="0.5" flexShrink={0}>
                  <CheckCircle2 size={14} />
                </Box>
                <Text fontSize="sm">{kp}</Text>
              </HStack>
            ))}
          </VStack>
        </Box>
      )}
    </VStack>
  );
}
