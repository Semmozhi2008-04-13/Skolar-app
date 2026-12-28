"use client";

import { useMemo, useState } from "react";
import {
  Badge,
  Box,
  Button,
  Dialog,
  Field,
  HStack,
  IconButton,
  Input,
  Portal,
  Select,
  Text,
  Textarea,
  VStack,
  createListCollection,
} from "@chakra-ui/react";
import { AlertCircle, Copy, Plus, Save, X } from "lucide-react";

import { useAppSelector } from "../../store/hooks";
import { selectCourses } from "../../features/courses/courseSlice";
import {
  useCreateConceptMutation,
  useUpdateConceptMutation,
} from "../../queries/useSkolarQueries";
import type {
  Concept,
  ConceptCategory,
  CreateConceptPayload,
} from "../../types/concept";
import {
  CONCEPT_CATEGORIES,
  getConceptUsageCount,
  parseTagsInput,
} from "../../utils/conceptHelpers";
import { validateConceptFields } from "../../utils/validation";
import { toaster } from "../ui/toaster";

interface ConceptFormDialogProps {
  open: boolean;
  concept: Concept | null;
  onOpenChange: (open: boolean) => void;
  onCreated?: () => void;
  /** When editing an attached concept from a topic, allows saving a topic-specific copy */
  onSaveAsCopyForTopic?: (
    oldConceptId: string,
    payload: CreateConceptPayload,
  ) => void;
}

export function ConceptFormDialog({
  open,
  concept,
  onOpenChange,
  onCreated,
  onSaveAsCopyForTopic,
}: ConceptFormDialogProps) {
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(details) => onOpenChange(details.open)}
      placement="center"
      motionPreset="scale"
      size="lg"
    >
      <Portal>
        <Dialog.Backdrop bg="blackAlpha.600" backdropFilter="blur(2px)" />
        <Dialog.Positioner>
          <Dialog.Content
            rounded="2xl"
            p="2"
            mx="4"
            shadow="2xl"
            maxH="90vh"
            overflowY="auto"
          >
            {open && (
              <ConceptFormBody
                key={concept?.id ?? "new"}
                concept={concept}
                onClose={() => onOpenChange(false)}
                onCreated={onCreated}
                onSaveAsCopyForTopic={onSaveAsCopyForTopic}
              />
            )}
            <Dialog.CloseTrigger />
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}

function ConceptFormBody({
  concept,
  onClose,
  onCreated,
  onSaveAsCopyForTopic,
}: {
  concept: Concept | null;
  onClose: () => void;
  onCreated?: () => void;
  onSaveAsCopyForTopic?: (
    oldConceptId: string,
    payload: CreateConceptPayload,
  ) => void;
}) {
  const courses = useAppSelector(selectCourses);
  const createConceptMutation = useCreateConceptMutation();
  const updateConceptMutation = useUpdateConceptMutation();
  const isEditing = concept !== null;

  const usageCount = concept
    ? getConceptUsageCount(courses, concept.id)
    : 0;

  const [title, setTitle] = useState(concept?.title ?? "");
  const [description, setDescription] = useState(concept?.description ?? "");
  const [explanation, setExplanation] = useState(
    concept?.explanation ?? concept?.content ?? "",
  );
  const [examplesText, setExamplesText] = useState(
    (concept?.examples ?? []).join("\n"),
  );
  const [keyPointsText, setKeyPointsText] = useState(
    (concept?.keyPoints ?? []).join("\n"),
  );
  const [category, setCategory] = useState<ConceptCategory>(
    concept?.category ?? "Programming",
  );
  const [tags, setTags] = useState<string[]>(concept?.tags ?? []);
  const [tagDraft, setTagDraft] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const categoryCollection = useMemo(
    () =>
      createListCollection({
        items: CONCEPT_CATEGORIES.map((item) => ({ label: item, value: item })),
      }),
    [],
  );

  function addTagsFromDraft() {
    const parsed = parseTagsInput(tagDraft);
    if (parsed.length === 0) return;

    setTags((prev) => {
      const existing = new Set(prev.map((t) => t.toLowerCase()));
      const next = [...prev];
      for (const tag of parsed) {
        if (!existing.has(tag.toLowerCase())) {
          existing.add(tag.toLowerCase());
          next.push(tag);
        }
      }
      return next;
    });
    setTagDraft("");
  }

  function removeTag(tagToRemove: string) {
    setTags((prev) => prev.filter((tag) => tag !== tagToRemove));
  }

  function buildPayload(): CreateConceptPayload | null {
    const validation = validateConceptFields({
      title,
      description,
      explanation,
    });
    if (!validation.valid) {
      setErrors(validation.errors);
      return null;
    }

    const finalTags = [...tags];
    for (const pending of parseTagsInput(tagDraft)) {
      if (!finalTags.some((t) => t.toLowerCase() === pending.toLowerCase())) {
        finalTags.push(pending);
      }
    }

    const examples = examplesText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    const keyPoints = keyPointsText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    return {
      title: title.trim(),
      description: description.trim(),
      explanation: explanation.trim(),
      examples,
      keyPoints,
      category,
      tags: finalTags,
    };
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const payload = buildPayload();
    if (!payload) return;

    if (isEditing && concept) {
      updateConceptMutation.mutate({
        id: concept.id,
        changes: payload,
      });
      toaster.create({
        title: "Concept updated",
        description:
          usageCount > 1
            ? `"${payload.title}" updated across all ${usageCount} attached topics.`
            : `"${payload.title}" has been saved.`,
        type: "success",
      });
    } else {
      createConceptMutation.mutate(payload);
      toaster.create({
        title: "Concept created",
        description: `"${payload.title}" was added to your Concept Library.`,
        type: "success",
      });
      onCreated?.();
    }

    onClose();
  }

  function handleSaveAsCopy() {
    if (!concept || !onSaveAsCopyForTopic) return;
    const payload = buildPayload();
    if (!payload) return;

    onSaveAsCopyForTopic(concept.id, payload);
    onClose();
  }

  return (
    <form onSubmit={handleSubmit}>
      <Dialog.Header>
        <VStack align="start" gap="0.5">
          <Dialog.Title fontSize="lg" fontWeight="bold">
            {isEditing ? "Edit concept" : "Create new concept"}
          </Dialog.Title>
          <Text fontSize="xs" color="fg.muted">
            Concepts are reusable learning materials with explanations, examples,
            and key points.
          </Text>
        </VStack>
      </Dialog.Header>

      <Dialog.Body>
        <VStack align="stretch" gap="4">
          {isEditing && usageCount > 1 && (
            <Box
              p="3"
              rounded="xl"
              bg="orange.subtle"
              borderWidth="1px"
              borderColor="orange.muted"
            >
              <HStack align="start" gap="2.5">
                <Box color="orange.fg" mt="0.5" flexShrink={0}>
                  <AlertCircle size={16} />
                </Box>
                <Text fontSize="xs" color="orange.fg" lineHeight="1.5">
                  This shared concept is attached to{" "}
                  <Text as="span" fontWeight="bold">
                    {usageCount} topics
                  </Text>
                  . Saving updates every reference
                  {onSaveAsCopyForTopic
                    ? ', or use "Save as copy for this topic" to avoid changing other topics.'
                    : "."}
                </Text>
              </HStack>
            </Box>
          )}

          <HStack gap="4" align="start" direction={{ base: "column", sm: "row" }}>
            <Field.Root invalid={Boolean(errors.title)} required flex="2">
              <Field.Label>Concept title</Field.Label>
              <Input
                placeholder="e.g. Closure Scope in JavaScript"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (errors.title) {
                    setErrors((prev) => ({ ...prev, title: "" }));
                  }
                }}
                autoFocus
              />
              {errors.title && (
                <Field.ErrorText>{errors.title}</Field.ErrorText>
              )}
            </Field.Root>

            <Field.Root flex="1">
              <Field.Label>Category</Field.Label>
              <Select.Root
                collection={categoryCollection}
                value={[category]}
                onValueChange={(details) => {
                  if (details.value[0]) {
                    setCategory(details.value[0] as ConceptCategory);
                  }
                }}
              >
                <Select.HiddenSelect />
                <Select.Control>
                  <Select.Trigger>
                    <Select.ValueText placeholder="Category" />
                  </Select.Trigger>
                  <Select.IndicatorGroup>
                    <Select.Indicator />
                  </Select.IndicatorGroup>
                </Select.Control>
                <Select.Positioner>
                  <Select.Content zIndex="1700">
                    {categoryCollection.items.map((item) => (
                      <Select.Item key={item.value} item={item}>
                        {item.label}
                        <Select.ItemIndicator />
                      </Select.Item>
                    ))}
                  </Select.Content>
                </Select.Positioner>
              </Select.Root>
            </Field.Root>
          </HStack>

          <Field.Root invalid={Boolean(errors.description)}>
            <Field.Label>Short description</Field.Label>
            <Input
              placeholder="One-line summary shown on concept cards..."
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (errors.description) {
                  setErrors((prev) => ({ ...prev, description: "" }));
                }
              }}
            />
            {errors.description && (
              <Field.ErrorText>{errors.description}</Field.ErrorText>
            )}
          </Field.Root>

          <Field.Root invalid={Boolean(errors.explanation)} required>
            <Field.Label>Detailed explanation</Field.Label>
            <Textarea
              placeholder="Explain the concept clearly with step-by-step reasoning..."
              value={explanation}
              onChange={(e) => {
                setExplanation(e.target.value);
                if (errors.explanation) {
                  setErrors((prev) => ({ ...prev, explanation: "" }));
                }
              }}
              rows={4}
            />
            {errors.explanation && (
              <Field.ErrorText>{errors.explanation}</Field.ErrorText>
            )}
          </Field.Root>

          <HStack gap="4" align="start" direction={{ base: "column", sm: "row" }}>
            <Field.Root flex="1">
              <Field.Label>Examples (one per line)</Field.Label>
              <Textarea
                placeholder={"const count = createCounter();\ncount(); // 1"}
                value={examplesText}
                onChange={(e) => setExamplesText(e.target.value)}
                rows={3}
                fontSize="xs"
                fontFamily="mono"
              />
            </Field.Root>

            <Field.Root flex="1">
              <Field.Label>Key points (one per line)</Field.Label>
              <Textarea
                placeholder={"Retains lexical scope\nUseful for encapsulation"}
                value={keyPointsText}
                onChange={(e) => setKeyPointsText(e.target.value)}
                rows={3}
                fontSize="xs"
              />
            </Field.Root>
          </HStack>

          <Field.Root>
            <Field.Label>Tags</Field.Label>
            <HStack w="full">
              <Input
                size="sm"
                placeholder="Type tag(s) separated by commas and press Enter..."
                value={tagDraft}
                onChange={(e) => setTagDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === ",") {
                    e.preventDefault();
                    addTagsFromDraft();
                  }
                }}
              />
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={addTagsFromDraft}
                disabled={!tagDraft.trim()}
              >
                <Plus size={14} />
                Add
              </Button>
            </HStack>

            {tags.length > 0 && (
              <HStack gap="1.5" wrap="wrap" pt="2">
                {tags.map((tag) => (
                  <Badge
                    key={tag}
                    variant="subtle"
                    colorPalette="blue"
                    pr="1"
                    display="inline-flex"
                    alignItems="center"
                    gap="1"
                  >
                    #{tag}
                    <IconButton
                      aria-label={`Remove tag ${tag}`}
                      size="2xs"
                      variant="ghost"
                      onClick={() => removeTag(tag)}
                    >
                      <X size={10} />
                    </IconButton>
                  </Badge>
                ))}
              </HStack>
            )}
          </Field.Root>
        </VStack>
      </Dialog.Body>

      <Dialog.Footer gap="2" flexWrap="wrap">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>

        {isEditing && onSaveAsCopyForTopic && (
          <Button
            type="button"
            variant="subtle"
            colorPalette="purple"
            onClick={handleSaveAsCopy}
          >
            <Copy size={14} />
            Save as copy for this topic
          </Button>
        )}

        <Button type="submit" colorPalette="blue">
          <Save size={15} />
          {isEditing ? "Save shared concept" : "Create concept"}
        </Button>
      </Dialog.Footer>
    </form>
  );
}
