import { Fragment, useMemo, useState } from "react";
import {
  Badge,
  Box,
  Button,
  Code,
  Flex,
  Heading,
  HStack,
  Input,
  SegmentGroup,
  Separator,
  Text,
  Textarea,
  VStack,
} from "@chakra-ui/react";
import { Check, Eye, FileText, RotateCcw, Save, Type } from "lucide-react";

import type { Topic } from "../../types/course";
import { countWords } from "../../utils/courseHelpers";
import { toaster } from "../ui/toaster";

interface TopicEditorProps {
  topic: Topic | null;
  sectionTitle?: string;
  onSave: (title: string, content: string) => void;
}

export function TopicEditor({
  topic,
  sectionTitle,
  onSave,
}: TopicEditorProps) {
  if (!topic) {
    return (
      <Flex
        minH="500px"
        align="center"
        justify="center"
        direction="column"
        gap="4"
        textAlign="center"
      >
        <Box p="5" rounded="2xl" bg="bg.subtle" color="fg.muted">
          <FileText size={36} />
        </Box>
        <VStack gap="1">
          <Text fontWeight="700" fontSize="lg">
            No topic selected
          </Text>
          <Text color="fg.muted" fontSize="sm" maxW="sm">
            Select a topic from the curriculum panel on the left, or create a new
            topic inside any section to begin authoring.
          </Text>
        </VStack>
        <Badge colorPalette="blue" variant="subtle">
          Topic workspace
        </Badge>
      </Flex>
    );
  }

  return (
    <TopicEditorForm
      key={`${topic.id}:${topic.title}`}
      topic={topic}
      sectionTitle={sectionTitle}
      onSave={onSave}
    />
  );
}

function TopicEditorForm({
  topic,
  sectionTitle,
  onSave,
}: {
  topic: Topic;
  sectionTitle?: string;
  onSave: (title: string, content: string) => void;
}) {
  const [title, setTitle] = useState(topic.title);
  const [content, setContent] = useState(topic.content);
  const [activeTab, setActiveTab] = useState("editor");

  const wordCount = useMemo(() => countWords(content), [content]);
  const characterCount = content.length;

  const hasChanges = title !== topic.title || content !== topic.content;

  function handleSave() {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      toaster.create({
        title: "Topic title required",
        description: "Please enter a non-empty topic title before saving.",
        type: "error",
      });
      return;
    }

    setTitle(trimmedTitle);
    onSave(trimmedTitle, content);
    toaster.create({
      title: "Topic saved",
      description: `"${trimmedTitle}" has been updated.`,
      type: "success",
    });
  }

  function handleReset() {
    setTitle(topic.title);
    setContent(topic.content);
    toaster.create({
      title: "Unsaved changes discarded",
      type: "info",
    });
  }

  return (
    <VStack align="stretch" gap="5" width="100%" minW="0">
      <Flex
        justify="space-between"
        align={{ base: "start", md: "center" }}
        direction={{ base: "column", md: "row" }}
        gap="3"
      >
        <VStack align="start" gap="1">
          <HStack wrap="wrap" gap="2">
            <Badge colorPalette="blue">Topic editor</Badge>
            {sectionTitle && (
              <Badge variant="outline" colorPalette="gray">
                {sectionTitle}
              </Badge>
            )}
            {hasChanges ? (
              <Badge colorPalette="orange">Unsaved changes</Badge>
            ) : (
              <Badge colorPalette="green">
                <Check size={11} />
                Saved
              </Badge>
            )}
          </HStack>
          <Text fontSize="xs" color="fg.muted" suppressHydrationWarning>
            {topic.updatedAt
              ? `Last saved ${new Date(topic.updatedAt).toLocaleString()}`
              : "Write and preview structured learning material."}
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

      <VStack align="stretch" gap="2">
        <HStack gap="2">
          <Type size={16} />
          <Text fontSize="sm" fontWeight="semibold">
            Topic title
          </Text>
        </HStack>

        <Input
          size="lg"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter topic title..."
          fontWeight="600"
        />
      </VStack>

      <Flex justify="space-between" align="center" wrap="wrap" gap="3">
        <VStack align="start" gap="0">
          <Text fontWeight="semibold" fontSize="sm">
            Learning content
          </Text>
          <Text fontSize="xs" color="fg.muted">
            Supports headings (#, ##), lists (-), inline `code`, and ```code blocks```.
          </Text>
        </VStack>

        <SegmentGroup.Root
          size="sm"
          value={activeTab}
          onValueChange={(details) => {
            if (details.value) setActiveTab(details.value);
          }}
        >
          <SegmentGroup.Indicator />
          <SegmentGroup.Items
            items={[
              { label: "Editor", value: "editor" },
              { label: "Preview", value: "preview" },
            ]}
          />
        </SegmentGroup.Root>
      </Flex>

      <Box
        borderWidth="1px"
        borderColor="panelBorder"
        rounded="xl"
        overflow="hidden"
        minW="0"
        _focusWithin={{ borderColor: "blue.border" }}
      >
        {activeTab === "editor" ? (
          <VStack align="stretch" gap="0">
            <HStack
              px="3"
              py="2"
              bg="bg.subtle"
              borderBottomWidth="1px"
              borderColor="panelBorder"
              justify="space-between"
            >
              <HStack gap="2">
                <FileText size={14} />
                <Text fontSize="xs" color="fg.muted">
                  Markdown-friendly text editor
                </Text>
              </HStack>
              <Badge variant="outline" colorPalette="blue" size="xs">
                Safe preview
              </Badge>
            </HStack>

            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={`# Introduction\n\nExplain the topic clearly.\n\n## Key points\n- Point one\n- Point two`}
              minH="360px"
              resize="vertical"
              bg="inputBg"
              border="none"
              rounded="none"
              outline="none"
              focusRing="none"
              p="5"
              lineHeight="1.8"
              fontSize="sm"
              className="dark:bg-skolar-input dark:text-skolar-text"
            />
          </VStack>
        ) : (
          <VStack align="stretch" gap="4" p="5" minH="400px">
            <HStack justify="space-between">
              <HStack gap="2">
                <Eye size={16} />
                <Text fontWeight="semibold">Content preview</Text>
              </HStack>
              <Badge colorPalette="purple">Preview</Badge>
            </HStack>

            <Separator />

            <Heading size="xl" letterSpacing="-0.03em">
              {title.trim() || "Untitled topic"}
            </Heading>

            <SafeMarkdownPreview content={content} />
          </VStack>
        )}
      </Box>

      <Flex justify="space-between" align="center" wrap="wrap" gap="3">
        <HStack gap="4" color="fg.muted">
          <HStack gap="1">
            <FileText size={13} />
            <Text fontSize="xs">{wordCount} words</Text>
          </HStack>
          <HStack gap="1">
            <Type size={13} />
            <Text fontSize="xs">{characterCount} characters</Text>
          </HStack>
        </HStack>

        <Text fontSize="xs" color="fg.muted">
          {hasChanges ? "You have unsaved changes" : "All changes saved"}
        </Text>
      </Flex>
    </VStack>
  );
}

function renderInlineFormatting(line: string) {
  const segments = line.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return segments.map((part, index) => {
    if (part.startsWith("`") && part.endsWith("`") && part.length >= 2) {
      return (
        <Code key={index} size="sm" variant="subtle">
          {part.slice(1, -1)}
        </Code>
      );
    }
    if (part.startsWith("**") && part.endsWith("**") && part.length >= 4) {
      return (
        <Text as="strong" key={index} fontWeight="bold">
          {part.slice(2, -2)}
        </Text>
      );
    }
    return <Fragment key={index}>{part}</Fragment>;
  });
}

export function SafeMarkdownPreview({ content }: { content: string }) {
  if (!content.trim()) {
    return (
      <Text fontSize="sm" color="fg.muted">
        No content added yet.
      </Text>
    );
  }

  const blocks: React.ReactNode[] = [];
  const lines = content.split("\n");
  let inCodeBlock = false;
  let codeLines: string[] = [];

  lines.forEach((rawLine, idx) => {
    const trimmed = rawLine.trim();

    if (trimmed.startsWith("```")) {
      if (inCodeBlock) {
        blocks.push(
          <Box
            key={`code-${idx}`}
            as="pre"
            p="3.5"
            rounded="lg"
            bg="bg.subtle"
            borderWidth="1px"
            borderColor="panelBorder"
            overflowX="auto"
            fontSize="xs"
            fontFamily="mono"
          >
            {codeLines.join("\n")}
          </Box>,
        );
        codeLines = [];
        inCodeBlock = false;
      } else {
        inCodeBlock = true;
      }
      return;
    }

    if (inCodeBlock) {
      codeLines.push(rawLine);
      return;
    }

    if (!trimmed) {
      blocks.push(<Box key={`sp-${idx}`} h="1" />);
      return;
    }

    if (trimmed.startsWith("### ")) {
      blocks.push(
        <Heading key={`h3-${idx}`} size="sm" pt="2">
          {renderInlineFormatting(trimmed.slice(4))}
        </Heading>,
      );
      return;
    }

    if (trimmed.startsWith("## ")) {
      blocks.push(
        <Heading key={`h2-${idx}`} size="md" pt="2">
          {renderInlineFormatting(trimmed.slice(3))}
        </Heading>,
      );
      return;
    }

    if (trimmed.startsWith("# ")) {
      blocks.push(
        <Heading key={`h1-${idx}`} size="lg" pt="2">
          {renderInlineFormatting(trimmed.slice(2))}
        </Heading>,
      );
      return;
    }

    if (/^[-*•]\s+/.test(trimmed)) {
      const itemText = trimmed.replace(/^[-*•]\s+/, "");
      blocks.push(
        <HStack key={`li-${idx}`} align="start" gap="2" pl="2">
          <Text fontSize="sm" color="blue.fg" fontWeight="bold">
            •
          </Text>
          <Text fontSize="sm" lineHeight="1.75" overflowWrap="anywhere">
            {renderInlineFormatting(itemText)}
          </Text>
        </HStack>,
      );
      return;
    }

    blocks.push(
      <Text
        key={`p-${idx}`}
        fontSize="sm"
        lineHeight="1.8"
        overflowWrap="anywhere"
      >
        {renderInlineFormatting(rawLine)}
      </Text>,
    );
  });

  if (inCodeBlock && codeLines.length > 0) {
    blocks.push(
      <Box
        key="code-unclosed"
        as="pre"
        p="3.5"
        rounded="lg"
        bg="bg.subtle"
        borderWidth="1px"
        borderColor="panelBorder"
        overflowX="auto"
        fontSize="xs"
        fontFamily="mono"
      >
        {codeLines.join("\n")}
      </Box>,
    );
  }

  return (
    <VStack align="stretch" gap="1.5">
      {blocks}
    </VStack>
  );
}
