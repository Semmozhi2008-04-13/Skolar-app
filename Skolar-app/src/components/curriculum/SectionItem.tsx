import { useState } from "react";
import {
  Accordion,
  Badge,
  Box,
  Button,
  HStack,
  IconButton,
  Input,
  Text,
  VStack,
} from "@chakra-ui/react";
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  FileText,
  Library,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";

import type { Section } from "../../types/course";

interface SectionItemProps {
  chapterId: string;
  section: Section;
  index: number;
  totalSections: number;
  selectedTopicId: string | null;
  selectedSectionId: string | null;
  validConceptIds: Set<string>;
  onSelectTopic: (chapterId: string, sectionId: string, topicId: string) => void;
  onSelectSection: (chapterId: string, sectionId: string) => void;
  onAddTopic: (chapterId: string, sectionId: string, title: string) => void;
  onRequestEditSection: (
    chapterId: string,
    sectionId: string,
    currentTitle: string,
    currentDescription: string,
  ) => void;
  onRequestDeleteSection: (
    chapterId: string,
    sectionId: string,
    title: string,
  ) => void;
  onRequestEditTopic: (
    chapterId: string,
    sectionId: string,
    topicId: string,
    currentTitle: string,
  ) => void;
  onRequestDeleteTopic: (
    chapterId: string,
    sectionId: string,
    topicId: string,
    title: string,
  ) => void;
  onMoveSection: (chapterId: string, fromIndex: number, toIndex: number) => void;
  onMoveTopic: (
    chapterId: string,
    sectionId: string,
    fromIndex: number,
    toIndex: number,
  ) => void;
  onOpenAttachTopicConcepts: (
    chapterId: string,
    sectionId: string,
    topicId: string,
  ) => void;
  onEnsureSectionExpanded: (sectionId: string) => void;
}

export function SectionItem({
  chapterId,
  section,
  index,
  totalSections,
  selectedTopicId,
  selectedSectionId,
  validConceptIds,
  onSelectTopic,
  onSelectSection,
  onAddTopic,
  onRequestEditSection,
  onRequestDeleteSection,
  onRequestEditTopic,
  onRequestDeleteTopic,
  onMoveSection,
  onMoveTopic,
  onOpenAttachTopicConcepts,
  onEnsureSectionExpanded,
}: SectionItemProps) {
  const [showAddTopic, setShowAddTopic] = useState(false);
  const [topicTitle, setTopicTitle] = useState("");

  const isSectionSelected = selectedSectionId === section.id;

  function handleAddTopicSubmit() {
    const trimmed = topicTitle.trim();
    if (!trimmed) return;
    onAddTopic(chapterId, section.id, trimmed);
    setTopicTitle("");
    setShowAddTopic(false);
  }

  return (
    <Accordion.Item value={section.id} border="none" mb="1">
      <HStack
        gap="1"
        px="2"
        py="1.5"
        rounded="md"
        bg={isSectionSelected ? "bg.subtle" : "transparent"}
        _hover={{ bg: "bg.subtle" }}
      >
        <Accordion.ItemTrigger
          flex="1"
          minW="0"
          gap="2"
          onClick={() => onSelectSection(chapterId, section.id)}
        >
          <Accordion.ItemIndicator />
          <BookOpen size={14} />
          <Text fontSize="sm" fontWeight="500" flex="1" textAlign="left" truncate>
            {section.title}
          </Text>
          <Badge size="xs" variant="subtle" colorPalette="gray">
            {section.topics.length}
          </Badge>
        </Accordion.ItemTrigger>

        <HStack gap="0.5" onClick={(e) => e.stopPropagation()} flexShrink={0}>
          <IconButton
            aria-label="Move section up"
            title="Move section up"
            size="2xs"
            variant="ghost"
            disabled={index === 0}
            onClick={() => onMoveSection(chapterId, index, index - 1)}
          >
            <ArrowUp size={12} />
          </IconButton>

          <IconButton
            aria-label="Move section down"
            title="Move section down"
            size="2xs"
            variant="ghost"
            disabled={index === totalSections - 1}
            onClick={() => onMoveSection(chapterId, index, index + 1)}
          >
            <ArrowDown size={12} />
          </IconButton>

          <IconButton
            aria-label="Add topic"
            title="Add topic"
            size="2xs"
            variant="ghost"
            colorPalette="blue"
            onClick={() => {
              setShowAddTopic((prev) => !prev);
              setTopicTitle("");
              onEnsureSectionExpanded(section.id);
            }}
          >
            <Plus size={13} />
          </IconButton>

          <IconButton
            aria-label="Edit section details"
            title="Edit section details"
            size="2xs"
            variant="ghost"
            onClick={() =>
              onRequestEditSection(
                chapterId,
                section.id,
                section.title,
                section.description ?? "",
              )
            }
          >
            <Pencil size={12} />
          </IconButton>

          <IconButton
            aria-label="Delete section"
            title="Delete section"
            size="2xs"
            variant="ghost"
            colorPalette="red"
            onClick={() =>
              onRequestDeleteSection(chapterId, section.id, section.title)
            }
          >
            <Trash2 size={12} />
          </IconButton>
        </HStack>
      </HStack>

      <Accordion.ItemContent>
        <Accordion.ItemBody pb="2" pt="1">
          <VStack align="stretch" pl="4" gap="1.5">
            {section.description && (
              <Text fontSize="xs" color="mutedText" px="1" lineClamp={2}>
                {section.description}
              </Text>
            )}

            {showAddTopic && (
              <HStack py="1">
                <Input
                  size="xs"
                  placeholder="Enter topic title..."
                  value={topicTitle}
                  onChange={(e) => setTopicTitle(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddTopicSubmit();
                    } else if (e.key === "Escape") {
                      setShowAddTopic(false);
                    }
                  }}
                  autoFocus
                />
                <Button
                  size="xs"
                  colorPalette="blue"
                  onClick={handleAddTopicSubmit}
                  disabled={!topicTitle.trim()}
                >
                  Add
                </Button>
              </HStack>
            )}

            {section.topics.map((topic, topicIndex) => {
              const isSelected = selectedTopicId === topic.id;
              const topicConceptCount = (topic.conceptIds ?? []).filter((id) =>
                validConceptIds.has(id),
              ).length;

              return (
                <HStack
                  key={topic.id}
                  px="2.5"
                  py="1.5"
                  rounded="md"
                  borderWidth="1px"
                  borderColor={isSelected ? "blue.border" : "transparent"}
                  bg={isSelected ? "blue.subtle" : "transparent"}
                  _hover={{ bg: isSelected ? "blue.subtle" : "bg.subtle" }}
                  gap="1"
                >
                  <Box
                    asChild
                    flex="1"
                    minW="0"
                    textAlign="left"
                    cursor="pointer"
                    bg="transparent"
                    border="none"
                    p="0"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        onSelectTopic(chapterId, section.id, topic.id)
                      }
                    >
                      <HStack gap="2">
                        <FileText size={13} />
                        <Text
                          fontSize="xs"
                          fontWeight={isSelected ? "700" : "500"}
                          truncate
                        >
                          {topic.title}
                        </Text>
                      </HStack>
                    </button>
                  </Box>

                  {topicConceptCount > 0 && (
                    <Badge size="xs" colorPalette="purple" variant="subtle">
                      {topicConceptCount}
                    </Badge>
                  )}

                  <IconButton
                    aria-label="Move topic up"
                    title="Move topic up"
                    size="2xs"
                    variant="ghost"
                    disabled={topicIndex === 0}
                    onClick={(e) => {
                      e.stopPropagation();
                      onMoveTopic(
                        chapterId,
                        section.id,
                        topicIndex,
                        topicIndex - 1,
                      );
                    }}
                  >
                    <ArrowUp size={11} />
                  </IconButton>

                  <IconButton
                    aria-label="Move topic down"
                    title="Move topic down"
                    size="2xs"
                    variant="ghost"
                    disabled={topicIndex === section.topics.length - 1}
                    onClick={(e) => {
                      e.stopPropagation();
                      onMoveTopic(
                        chapterId,
                        section.id,
                        topicIndex,
                        topicIndex + 1,
                      );
                    }}
                  >
                    <ArrowDown size={11} />
                  </IconButton>

                  <IconButton
                    aria-label="Attach concepts to topic"
                    title="Attach concepts to topic"
                    size="2xs"
                    variant="ghost"
                    colorPalette={topicConceptCount > 0 ? "purple" : "gray"}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectTopic(chapterId, section.id, topic.id);
                      onOpenAttachTopicConcepts(
                        chapterId,
                        section.id,
                        topic.id,
                      );
                    }}
                  >
                    <Library size={11} />
                  </IconButton>

                  <IconButton
                    aria-label="Rename topic"
                    title="Rename topic"
                    size="2xs"
                    variant="ghost"
                    onClick={(e) => {
                      e.stopPropagation();
                      onRequestEditTopic(
                        chapterId,
                        section.id,
                        topic.id,
                        topic.title,
                      );
                    }}
                  >
                    <Pencil size={11} />
                  </IconButton>

                  <IconButton
                    aria-label="Delete topic"
                    title="Delete topic"
                    size="2xs"
                    variant="ghost"
                    colorPalette="red"
                    onClick={(e) => {
                      e.stopPropagation();
                      onRequestDeleteTopic(
                        chapterId,
                        section.id,
                        topic.id,
                        topic.title,
                      );
                    }}
                  >
                    <Trash2 size={11} />
                  </IconButton>
                </HStack>
              );
            })}

            {section.topics.length === 0 && !showAddTopic && (
              <HStack justify="space-between" py="1.5" px="1">
                <Text fontSize="xs" color="fg.muted">
                  No topics yet.
                </Text>
                <Button
                  size="2xs"
                  variant="ghost"
                  colorPalette="blue"
                  onClick={() => {
                    setShowAddTopic(true);
                    onEnsureSectionExpanded(section.id);
                  }}
                >
                  <Plus size={12} />
                  Add topic
                </Button>
              </HStack>
            )}
          </VStack>
        </Accordion.ItemBody>
      </Accordion.ItemContent>
    </Accordion.Item>
  );
}
