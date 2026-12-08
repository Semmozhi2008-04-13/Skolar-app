
import { useEffect, useMemo, useState } from "react";

import {
  Badge,
  Box,
  Button,
  Flex,
  HStack,
  Input,
  Separator,
  SegmentGroup,
  Text,
  Textarea,
  VStack,
} from "@chakra-ui/react";

import {
  Check,
  Eye,
  FileText,
  Save,
  RotateCcw,
  Type,
} from "lucide-react";

import type { Topic } from "../../types/course";

import { toaster } from "../ui/toaster";

interface TopicEditorProps {
  topic: Topic | null;
  onSave: (title: string, content: string) => void;
}

export function TopicEditor({
  topic,
  onSave,
}: TopicEditorProps) {

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  const [activeTab, setActiveTab] = useState("editor");

  // Reset editor whenever the selected topic changes

  useEffect(() => {
    setTitle(topic?.title ?? "");
    setContent(topic?.content ?? "");
    setActiveTab("editor");
  }, [topic?.id, topic?.title, topic?.content]);

  // Word count

  const wordCount = useMemo(() => {
    return content.trim()
      ? content.trim().split(/\s+/).length
      : 0;
  }, [content]);

  // Character count

  const characterCount = content.length;

  // Detect unsaved changes

  const hasChanges = Boolean(
    topic &&
    (
      title !== topic.title ||
      content !== topic.content
    )
  );

  // Save topic

  function handleSave() {
    if (!topic || !title.trim()) return;

    onSave(title.trim(), content);

    toaster.create({
      title: "Content saved successfully!",
      description: `${title.trim()} has been updated.`,
      type: "success",
    });
  }

  // Reset changes

  function handleReset() {
    if (!topic) return;

    setTitle(topic.title);
    setContent(topic.content);

    toaster.create({
      title: "Changes discarded",
      type: "info",
    });
  }

  // Empty state

  if (!topic) {
    return (
      <Flex
        minH="500px"
        align="center"
        justify="center"
        direction="column"
        gap={4}
        textAlign="center"
      >
        <Box
          p={5}
          rounded="2xl"
          bg="bg.subtle"
          color="fg.muted"
        >
          <FileText size={36} />
        </Box>

        <VStack gap={1}>
          <Text fontWeight="700" fontSize="lg">
            No topic selected
          </Text>

          <Text
            color="fg.muted"
            fontSize="sm"
            maxW="sm"
          >
            Select a topic from the curriculum panel
            to start creating learning content.
          </Text>
        </VStack>

        <Badge colorPalette="blue" variant="subtle">
          Content workspace
        </Badge>
      </Flex>
    );
  }

  return (
    <VStack
      align="stretch"
      gap={5}
      width="100%"
      minW="0"
    >

      {/* Header */}

      <Flex
        justify="space-between"
        align={{ base: "start", md: "center" }}
        direction={{ base: "column", md: "row" }}
        gap={3}
      >

        <VStack align="start" gap={1}>

          <HStack>
            <Badge colorPalette="blue">
              Topic editor
            </Badge>

            {hasChanges ? (
              <Badge colorPalette="orange">
                Unsaved changes
              </Badge>
            ) : (
              <Badge colorPalette="green">
                <Check size={11} />
                Saved
              </Badge>
            )}
          </HStack>

          <Text
            fontSize="sm"
            color="fg.muted"
          >
            Create and organize your learning material.
          </Text>

        </VStack>

        <HStack>
          <Button
            size="sm"
            variant="outline"
            onClick={handleReset}
            disabled={!hasChanges}
          >
            <RotateCcw size={14} />
            Reset
          </Button>

          <Button
            size="sm"
            colorPalette="blue"
            onClick={handleSave}
            disabled={!hasChanges || !title.trim()}
          >
            <Save size={15} />
            Save changes
          </Button>
        </HStack>

      </Flex>

      <Separator />

      {/* Topic title */}

      <VStack align="stretch" gap={2}>

        <HStack gap={2}>
          <Type size={16} />

          <Text fontSize="sm" fontWeight="semibold">
            Topic title
          </Text>
        </HStack>

        <Input
          size="lg"
          value={title}
          onChange={(event) =>
            setTitle(event.target.value)
          }
          placeholder="Enter topic title..."
          fontWeight="600"
        />

      </VStack>

      {/* Editor toolbar */}

      <Flex
        justify="space-between"
        align="center"
        wrap="wrap"
        gap={3}
      >

        <VStack align="start" gap={0}>
          <Text fontWeight="semibold" fontSize="sm">
            Learning content
          </Text>

          <Text fontSize="xs" color="fg.muted">
            Write the material for this topic.
          </Text>
        </VStack>

        {/* Editor / Preview switch */}

        <SegmentGroup.Root
          size="sm"
          value={activeTab}
          onValueChange={(details) => {
            if (details.value) {
              setActiveTab(details.value);
            }
          }}
        >
          <SegmentGroup.Indicator />

          <SegmentGroup.Items
            items={[
              {
                label: "Editor",
                value: "editor",
              },
              {
                label: "Preview",
                value: "preview",
              },
            ]}
          />
        </SegmentGroup.Root>

      </Flex>

      {/* Editor / Preview content */}

      <Box
        borderWidth="1px"
        borderColor="border"
        rounded="xl"
        overflow="hidden"
        minW="0"
      >

        {activeTab === "editor" ? (

          <VStack align="stretch" gap={0}>

            {/* Editor toolbar */}

            <HStack
              px={3}
              py={2}
              bg="bg.subtle"
              borderBottomWidth="1px"
              borderColor="border"
            >
              <HStack gap={2}>
                <FileText size={15} />

                <Text fontSize="xs" color="fg.muted">
                  Plain text editor
                </Text>
              </HStack>

              <Badge variant="outline" colorPalette="blue">
                Markdown-friendly
              </Badge>
            </HStack>

            {/* Content input */}

            <Textarea
              value={content}
              onChange={(event) =>
                setContent(event.target.value)
              }
              placeholder={`Start writing your learning content...

# Introduction

Explain the topic here.

## Important concepts

• Concept 1
• Concept 2

## Example

Add examples and explanations.

## Code

Add code snippets here.`}
              minH="380px"
              resize="vertical"
              border="none"
              rounded="none"
              outline="none"
              focusRing="none"
              p={5}
              lineHeight="1.9"
              fontSize="sm"
            />

          </VStack>

        ) : (

          <VStack
            align="stretch"
            gap={4}
            p={5}
            minH="430px"
          >

            <HStack justify="space-between">
              <HStack gap={2}>
                <Eye size={16} />

                <Text fontWeight="semibold">
                  Content preview
                </Text>
              </HStack>

              <Badge colorPalette="purple">
                Preview
              </Badge>
            </HStack>

            <Separator />

            <HeadingPreview title={title} />

            <Text
              fontSize="sm"
              lineHeight="1.9"
              whiteSpace="pre-wrap"
              overflowWrap="anywhere"
            >
              {content || "No content added yet."}
            </Text>

          </VStack>

        )}

      </Box>

      {/* Content statistics */}

      <Flex
        justify="space-between"
        align="center"
        wrap="wrap"
        gap={3}
      >

        <HStack gap={4} color="fg.muted">

          <HStack gap={1}>
            <FileText size={13} />

            <Text fontSize="xs">
              {wordCount} words
            </Text>
          </HStack>

          <HStack gap={1}>
            <Type size={13} />

            <Text fontSize="xs">
              {characterCount} characters
            </Text>
          </HStack>

        </HStack>

        <Text fontSize="xs" color="fg.muted">
          {hasChanges
            ? "You have unsaved changes"
            : "All changes saved"}
        </Text>

      </Flex>

    </VStack>
  );
}

// Reusable preview heading

function HeadingPreview({
  title,
}: {
  title: string;
}) {
  return (
    <Text
      fontSize="2xl"
      fontWeight="bold"
      letterSpacing="-0.03em"
    >
      {title || "Untitled topic"}
    </Text>
  );
}
