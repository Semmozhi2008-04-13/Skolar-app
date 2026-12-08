import { useState } from "react";
import {
  Accordion,
  Badge,
  Button,
  HStack,
  IconButton,
  Input,
  Text,
  VStack,
} from "@chakra-ui/react";
import { ArrowDown, ArrowUp, Folder, Pencil, Plus, Trash2 } from "lucide-react";

import type { Chapter } from "../../types/course";
import { SectionItem } from "./SectionItem";

interface ChapterItemProps {
  chapter: Chapter;
  index: number;
  totalChapters: number;
  openSections: string[];
  selectedTopicId: string | null;
  selectedSectionId: string | null;
  validConceptIds: Set<string>;
  onOpenSectionsChange: (chapterId: string, nextOpen: string[]) => void;
  onEnsureChapterExpanded: (chapterId: string) => void;
  onEnsureSectionExpanded: (sectionId: string) => void;
  onSelectTopic: (chapterId: string, sectionId: string, topicId: string) => void;
  onSelectSection: (chapterId: string, sectionId: string) => void;
  onAddSection: (chapterId: string, title: string) => void;
  onAddTopic: (chapterId: string, sectionId: string, title: string) => void;
  onRequestEditChapter: (
    chapterId: string,
    currentTitle: string,
    currentDescription: string,
  ) => void;
  onRequestDeleteChapter: (chapterId: string, title: string) => void;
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
  onMoveChapter: (fromIndex: number, toIndex: number) => void;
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
}

export function ChapterItem({
  chapter,
  index,
  totalChapters,
  openSections,
  selectedTopicId,
  selectedSectionId,
  validConceptIds,
  onOpenSectionsChange,
  onEnsureChapterExpanded,
  onEnsureSectionExpanded,
  onSelectTopic,
  onSelectSection,
  onAddSection,
  onAddTopic,
  onRequestEditChapter,
  onRequestDeleteChapter,
  onRequestEditSection,
  onRequestDeleteSection,
  onRequestEditTopic,
  onRequestDeleteTopic,
  onMoveChapter,
  onMoveSection,
  onMoveTopic,
  onOpenAttachTopicConcepts,
}: ChapterItemProps) {
  const [showAddSection, setShowAddSection] = useState(false);
  const [sectionTitle, setSectionTitle] = useState("");

  function handleAddSectionSubmit() {
    const trimmed = sectionTitle.trim();
    if (!trimmed) return;
    onAddSection(chapter.id, trimmed);
    setSectionTitle("");
    setShowAddSection(false);
  }

  return (
    <Accordion.Item value={chapter.id} border="none" mb="2">
      <HStack
        gap="1"
        p="2"
        rounded="lg"
        borderWidth="1px"
        borderColor="panelBorder"
        _hover={{ bg: "bg.subtle" }}
      >
        <Accordion.ItemTrigger flex="1" minW="0" gap="2">
          <Accordion.ItemIndicator />
          <Folder size={16} />
          <Text fontSize="sm" fontWeight="semibold" flex="1" textAlign="left" truncate>
            {chapter.title}
          </Text>
          <Badge variant="subtle" size="xs">
            {chapter.sections.length}
          </Badge>
        </Accordion.ItemTrigger>

        <HStack gap="0.5" onClick={(e) => e.stopPropagation()} flexShrink={0}>
          <IconButton
            aria-label="Move chapter up"
            title="Move chapter up"
            size="xs"
            variant="ghost"
            disabled={index === 0}
            onClick={() => onMoveChapter(index, index - 1)}
          >
            <ArrowUp size={13} />
          </IconButton>

          <IconButton
            aria-label="Move chapter down"
            title="Move chapter down"
            size="xs"
            variant="ghost"
            disabled={index === totalChapters - 1}
            onClick={() => onMoveChapter(index, index + 1)}
          >
            <ArrowDown size={13} />
          </IconButton>

          <IconButton
            aria-label="Add section"
            title="Add section"
            size="xs"
            variant="ghost"
            colorPalette="blue"
            onClick={() => {
              setShowAddSection((prev) => !prev);
              setSectionTitle("");
              onEnsureChapterExpanded(chapter.id);
            }}
          >
            <Plus size={14} />
          </IconButton>

          <IconButton
            aria-label="Edit chapter details"
            title="Edit chapter details"
            size="xs"
            variant="ghost"
            onClick={() =>
              onRequestEditChapter(
                chapter.id,
                chapter.title,
                chapter.description ?? "",
              )
            }
          >
            <Pencil size={13} />
          </IconButton>

          <IconButton
            aria-label="Delete chapter"
            title="Delete chapter"
            size="xs"
            variant="ghost"
            colorPalette="red"
            onClick={() => onRequestDeleteChapter(chapter.id, chapter.title)}
          >
            <Trash2 size={13} />
          </IconButton>
        </HStack>
      </HStack>

      <Accordion.ItemContent>
        <Accordion.ItemBody pb="2" pt="2">
          <VStack align="stretch" pl="3" gap="2">
            {chapter.description && (
              <Text fontSize="xs" color="mutedText" px="1" lineClamp={2}>
                {chapter.description}
              </Text>
            )}

            {showAddSection && (
              <HStack py="1">
                <Input
                  size="sm"
                  placeholder="Enter section title..."
                  value={sectionTitle}
                  onChange={(e) => setSectionTitle(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddSectionSubmit();
                    } else if (e.key === "Escape") {
                      setShowAddSection(false);
                    }
                  }}
                  autoFocus
                />
                <Button
                  size="sm"
                  colorPalette="blue"
                  onClick={handleAddSectionSubmit}
                  disabled={!sectionTitle.trim()}
                >
                  Add
                </Button>
              </HStack>
            )}

            {chapter.sections.length === 0 && !showAddSection ? (
              <HStack justify="space-between" py="2" px="2">
                <Text fontSize="xs" color="fg.muted">
                  No sections yet.
                </Text>
                <Button
                  size="xs"
                  variant="ghost"
                  colorPalette="blue"
                  onClick={() => {
                    setShowAddSection(true);
                    onEnsureChapterExpanded(chapter.id);
                  }}
                >
                  <Plus size={13} />
                  Add section
                </Button>
              </HStack>
            ) : (
              <Accordion.Root
                multiple
                collapsible
                value={openSections.filter((id) =>
                  chapter.sections.some((sec) => sec.id === id),
                )}
                onValueChange={(details) =>
                  onOpenSectionsChange(chapter.id, details.value)
                }
              >
                {chapter.sections.map((section, sectionIndex) => (
                  <SectionItem
                    key={section.id}
                    chapterId={chapter.id}
                    section={section}
                    index={sectionIndex}
                    totalSections={chapter.sections.length}
                    selectedTopicId={selectedTopicId}
                    selectedSectionId={selectedSectionId}
                    validConceptIds={validConceptIds}
                    onSelectTopic={onSelectTopic}
                    onSelectSection={onSelectSection}
                    onAddTopic={onAddTopic}
                    onRequestEditSection={onRequestEditSection}
                    onRequestDeleteSection={onRequestDeleteSection}
                    onRequestEditTopic={onRequestEditTopic}
                    onRequestDeleteTopic={onRequestDeleteTopic}
                    onMoveSection={onMoveSection}
                    onMoveTopic={onMoveTopic}
                    onOpenAttachTopicConcepts={onOpenAttachTopicConcepts}
                    onEnsureSectionExpanded={onEnsureSectionExpanded}
                  />
                ))}
              </Accordion.Root>
            )}
          </VStack>
        </Accordion.ItemBody>
      </Accordion.ItemContent>
    </Accordion.Item>
  );
}
