
import { useState } from "react";

import {
  Accordion,
  Badge,
  Box,
  Button,
  Dialog,
  HStack,
  IconButton,
  Input,
  Portal,
  ScrollArea,
  Separator,
  Text,
  VStack,
} from "@chakra-ui/react";

import {
  BookOpen,
  FileText,
  Folder,
  Plus,
  Trash2,
  AlertTriangle,
} from "lucide-react";

import type { Chapter } from "../../types/course";
import { toaster } from "../ui/toaster";

interface CurriculumPanelProps {
  chapters: Chapter[];
  selectedTopicId: string | null;

  onSelectTopic: (
    chapterId: string,
    sectionId: string,
    topicId: string
  ) => void;

  onAddChapter: (title: string) => void;

  onAddSection: (
    chapterId: string,
    title: string
  ) => void;

  onAddTopic: (
    chapterId: string,
    sectionId: string,
    title: string
  ) => void;

  onDeleteChapter: (chapterId: string) => void;

  onDeleteSection: (
    chapterId: string,
    sectionId: string
  ) => void;

  onDeleteTopic: (
    chapterId: string,
    sectionId: string,
    topicId: string
  ) => void;
}

interface DeleteTarget {
  type: "chapter" | "section" | "topic";
  title: string;
  description: string;
  onConfirm: () => void;
}

export function CurriculumPanel({
  chapters,
  selectedTopicId,
  onSelectTopic,
  onAddChapter,
  onAddSection,
  onAddTopic,
  onDeleteChapter,
  onDeleteSection,
  onDeleteTopic,
}: CurriculumPanelProps) {
  const [chapterName, setChapterName] = useState("");
  const [sectionName, setSectionName] = useState("");
  const [topicName, setTopicName] = useState("");

  const [sectionFor, setSectionFor] = useState<string | null>(null);
  const [topicFor, setTopicFor] = useState<string | null>(null);

  // Track expanded sections
  const [openSections, setOpenSections] = useState<string[]>([]);

  // Custom delete dialog state
  const [deleteTarget, setDeleteTarget] =
    useState<DeleteTarget | null>(null);

  // Add chapter
  function handleAddChapter() {
    const name = chapterName.trim();

    if (!name) return;

    onAddChapter(name);

    toaster.create({
      title: "Chapter added",
      description: name,
      type: "success",
    });

    setChapterName("");
  }

  // Add section
  function handleAddSection(chapterId: string) {
    const name = sectionName.trim();

    if (!name) return;

    onAddSection(chapterId, name);

    toaster.create({
      title: "Section added",
      description: name,
      type: "success",
    });

    setSectionName("");
    setSectionFor(null);
  }

  // Add topic
  function handleAddTopic(
    chapterId: string,
    sectionId: string
  ) {
    const name = topicName.trim();

    if (!name) return;

    onAddTopic(chapterId, sectionId, name);

    toaster.create({
      title: "Topic added",
      description: name,
      type: "success",
    });

    setTopicName("");
    setTopicFor(null);
  }

  // Open custom delete confirmation
  function confirmDelete(
    type: DeleteTarget["type"],
    name: string,
    callback: () => void
  ) {
    const descriptions = {
      chapter:
        "This chapter and all its sections and topics will be permanently deleted.",
      section:
        "This section and all its topics will be permanently deleted.",
      topic:
        "This topic and its learning content will be permanently deleted.",
    };

    setDeleteTarget({
      type,
      title: name,
      description: descriptions[type],
      onConfirm: callback,
    });
  }

  // Execute deletion
  function handleConfirmDelete() {
    if (!deleteTarget) return;

    deleteTarget.onConfirm();

    toaster.create({
      title: `${deleteTarget.type.charAt(0).toUpperCase()}${deleteTarget.type.slice(1)} deleted`,
      description: `"${deleteTarget.title}" was removed successfully.`,
      type: "success",
    });

    setDeleteTarget(null);
  }

  // Statistics
  const sectionCount = chapters.reduce(
    (total, chapter) => total + chapter.sections.length,
    0
  );

  const topicCount = chapters.reduce(
    (total, chapter) =>
      total +
      chapter.sections.reduce(
        (sum, section) => sum + section.topics.length,
        0
      ),
    0
  );

  return (
    <>
      <VStack align="stretch" gap={4} width="100%" minW="0">

        {/* Header */}
        <HStack justify="space-between" align="center">
          <VStack align="start" gap={0}>
            <Text fontSize="lg" fontWeight="bold">
              Curriculum
            </Text>

            <Text fontSize="xs" color="fg.muted">
              Organize your learning content
            </Text>
          </VStack>

          <Badge colorPalette="blue" variant="subtle">
            {chapters.length} chapters
          </Badge>
        </HStack>

        {/* Statistics */}
        <HStack
          gap={2}
          justify="space-between"
          p={3}
          bg="bg.subtle"
          rounded="lg"
        >
          <VStack gap={0}>
            <Text fontWeight="bold" fontSize="md">
              {chapters.length}
            </Text>
            <Text fontSize="xs" color="fg.muted">
              Chapters
            </Text>
          </VStack>

          <Separator orientation="vertical" height="30px" />

          <VStack gap={0}>
            <Text fontWeight="bold" fontSize="md">
              {sectionCount}
            </Text>
            <Text fontSize="xs" color="fg.muted">
              Sections
            </Text>
          </VStack>

          <Separator orientation="vertical" height="30px" />

          <VStack gap={0}>
            <Text fontWeight="bold" fontSize="md">
              {topicCount}
            </Text>
            <Text fontSize="xs" color="fg.muted">
              Topics
            </Text>
          </VStack>
        </HStack>

        {/* Add chapter */}
        <VStack align="stretch" gap={2}>
          <Text fontSize="sm" fontWeight="semibold">
            Add new chapter
          </Text>

          <HStack>
            <Input
              size="sm"
              placeholder="Enter chapter name..."
              value={chapterName}
              onChange={(event) =>
                setChapterName(event.target.value)
              }
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  handleAddChapter();
                }
              }}
            />

            <Button
              size="sm"
              colorPalette="blue"
              onClick={handleAddChapter}
              disabled={!chapterName.trim()}
            >
              <Plus size={15} />
              Add
            </Button>
          </HStack>
        </VStack>

        <Separator />

        {/* Curriculum hierarchy */}
        <HStack justify="space-between">
          <Text fontSize="sm" fontWeight="semibold">
            Course structure
          </Text>

          <Text fontSize="xs" color="fg.muted">
            {topicCount} topics
          </Text>
        </HStack>

        <ScrollArea.Root height="520px">
          <ScrollArea.Viewport>
            <ScrollArea.Content>

              {chapters.length === 0 ? (
                <VStack
                  py={10}
                  gap={3}
                  color="fg.muted"
                  textAlign="center"
                >
                  <Folder size={30} />

                  <Text fontSize="sm" fontWeight="semibold">
                    No chapters yet
                  </Text>

                  <Text fontSize="xs">
                    Add your first chapter to get started.
                  </Text>
                </VStack>
              ) : (
                <Accordion.Root
                  multiple
                  collapsible
                  defaultValue={chapters.map(
                    (chapter) => chapter.id
                  )}
                >
                  {chapters.map((chapter) => (
                    <Accordion.Item
                      key={chapter.id}
                      value={chapter.id}
                      border="none"
                      mb={2}
                    >
                      {/* Chapter row */}
                      <HStack
                        gap={1}
                        p={2}
                        rounded="lg"
                        borderWidth="1px"
                        borderColor="border"
                        _hover={{ bg: "bg.subtle" }}
                      >
                        <Accordion.ItemTrigger
                          flex="1"
                          minW="0"
                          gap={2}
                        >
                          <Accordion.ItemIndicator />

                          <Folder size={17} />

                          <Text
                            fontSize="sm"
                            fontWeight="semibold"
                            flex="1"
                            textAlign="left"
                            truncate
                          >
                            {chapter.title}
                          </Text>

                          <Badge variant="subtle">
                            {chapter.sections.length}
                          </Badge>
                        </Accordion.ItemTrigger>

                        <IconButton
                          aria-label="Add section"
                          title="Add section"
                          size="xs"
                          variant="ghost"
                          onClick={() => {
                            setSectionFor(
                              sectionFor === chapter.id
                                ? null
                                : chapter.id
                            );
                            setSectionName("");
                          }}
                        >
                          <Plus size={15} />
                        </IconButton>

                        <IconButton
                          aria-label="Delete chapter"
                          title="Delete chapter"
                          size="xs"
                          variant="ghost"
                          colorPalette="red"
                          onClick={() =>
                            confirmDelete(
                              "chapter",
                              chapter.title,
                              () => onDeleteChapter(chapter.id)
                            )
                          }
                        >
                          <Trash2 size={14} />
                        </IconButton>
                      </HStack>

                      {/* Chapter content */}
                      <Accordion.ItemContent>
                        <Accordion.ItemBody>
                          <VStack align="stretch" pl={4} gap={2}>

                            {/* Add section form */}
                            {sectionFor === chapter.id && (
                              <HStack py={2}>
                                <Input
                                  size="sm"
                                  placeholder="Enter section name..."
                                  value={sectionName}
                                  onChange={(event) =>
                                    setSectionName(event.target.value)
                                  }
                                  onKeyDown={(event) => {
                                    if (event.key === "Enter") {
                                      handleAddSection(chapter.id);
                                    }
                                  }}
                                />

                                <Button
                                  size="sm"
                                  colorPalette="blue"
                                  onClick={() =>
                                    handleAddSection(chapter.id)
                                  }
                                  disabled={!sectionName.trim()}
                                >
                                  Add
                                </Button>
                              </HStack>
                            )}

                            {chapter.sections.length === 0 &&
                              sectionFor !== chapter.id && (
                                <Text
                                  fontSize="xs"
                                  color="fg.muted"
                                  py={2}
                                >
                                  No sections. Add a section to continue.
                                </Text>
                              )}

                            {/* Sections */}
                            <Accordion.Root
                              multiple
                              collapsible
                              value={openSections.filter((id) =>
                                chapter.sections.some(
                                  (section) => section.id === id
                                )
                              )}
                              onValueChange={(details) => {
                                const chapterSectionIds =
                                  chapter.sections.map(
                                    (section) => section.id
                                  );

                                setOpenSections((previous) => [
                                  ...previous.filter(
                                    (id) =>
                                      !chapterSectionIds.includes(id)
                                  ),
                                  ...details.value,
                                ]);
                              }}
                            >
                              {chapter.sections.map((section) => (
                                <Accordion.Item
                                  key={section.id}
                                  value={section.id}
                                  border="none"
                                  mb={1}
                                >
                                  {/* Section row */}
                                  <HStack
                                    gap={1}
                                    px={2}
                                    py={2}
                                    rounded="md"
                                    _hover={{ bg: "bg.subtle" }}
                                  >
                                    <Accordion.ItemTrigger
                                      flex="1"
                                      minW="0"
                                      gap={2}
                                    >
                                      <Accordion.ItemIndicator />

                                      <BookOpen size={15} />

                                      <Text
                                        fontSize="sm"
                                        flex="1"
                                        textAlign="left"
                                        truncate
                                      >
                                        {section.title}
                                      </Text>

                                      <Text
                                        fontSize="xs"
                                        color="fg.muted"
                                      >
                                        {section.topics.length}
                                      </Text>
                                    </Accordion.ItemTrigger>

                                    {/* Add topic */}
                                    <IconButton
                                      aria-label="Add topic"
                                      title="Add topic"
                                      size="xs"
                                      variant="ghost"
                                      onClick={() => {
                                        setTopicFor(
                                          topicFor === section.id
                                            ? null
                                            : section.id
                                        );

                                        setTopicName("");

                                        // Automatically expand section
                                        setOpenSections((previous) =>
                                          previous.includes(section.id)
                                            ? previous
                                            : [
                                                ...previous,
                                                section.id,
                                              ]
                                        );
                                      }}
                                    >
                                      <Plus size={14} />
                                    </IconButton>

                                    <IconButton
                                      aria-label="Delete section"
                                      title="Delete section"
                                      size="xs"
                                      variant="ghost"
                                      colorPalette="red"
                                      onClick={() =>
                                        confirmDelete(
                                          "section",
                                          section.title,
                                          () =>
                                            onDeleteSection(
                                              chapter.id,
                                              section.id
                                            )
                                        )
                                      }
                                    >
                                      <Trash2 size={13} />
                                    </IconButton>
                                  </HStack>

                                  {/* Section content */}
                                  <Accordion.ItemContent>
                                    <Accordion.ItemBody>
                                      <VStack
                                        align="stretch"
                                        pl={4}
                                        gap={2}
                                      >
                                        {/* Add topic form */}
                                        {topicFor === section.id && (
                                          <HStack py={2}>
                                            <Input
                                              size="sm"
                                              placeholder="Enter topic name..."
                                              value={topicName}
                                              onChange={(event) =>
                                                setTopicName(
                                                  event.target.value
                                                )
                                              }
                                              onKeyDown={(event) => {
                                                if (event.key === "Enter") {
                                                  handleAddTopic(
                                                    chapter.id,
                                                    section.id
                                                  );
                                                }
                                              }}
                                            />

                                            <Button
                                              size="sm"
                                              colorPalette="blue"
                                              onClick={() =>
                                                handleAddTopic(
                                                  chapter.id,
                                                  section.id
                                                )
                                              }
                                              disabled={!topicName.trim()}
                                            >
                                              Add
                                            </Button>
                                          </HStack>
                                        )}

                                        {/* Topics */}
                                        {section.topics.map((topic) => {
                                          const isSelected =
                                            selectedTopicId === topic.id;

                                          return (
                                            <HStack
                                              key={topic.id}
                                              px={3}
                                              py={2}
                                              rounded="md"
                                              borderWidth="1px"
                                              borderColor={
                                                isSelected
                                                  ? "blue.500"
                                                  : "transparent"
                                              }
                                              bg={
                                                isSelected
                                                  ? "blue.subtle"
                                                  : "transparent"
                                              }
                                              _hover={{
                                                bg: isSelected
                                                  ? "blue.subtle"
                                                  : "bg.subtle",
                                              }}
                                            >
                                              <Box
                                                as="button"
                                                flex="1"
                                                minW="0"
                                                textAlign="left"
                                                onClick={() =>
                                                  onSelectTopic(
                                                    chapter.id,
                                                    section.id,
                                                    topic.id
                                                  )
                                                }
                                              >
                                                <HStack gap={2}>
                                                  <FileText size={14} />

                                                  <Text
                                                    fontSize="sm"
                                                    fontWeight={
                                                      isSelected
                                                        ? "semibold"
                                                        : "normal"
                                                    }
                                                    truncate
                                                  >
                                                    {topic.title}
                                                  </Text>
                                                </HStack>
                                              </Box>

                                              {isSelected && (
                                                <Badge colorPalette="blue">
                                                  Active
                                                </Badge>
                                              )}

                                              <IconButton
                                                aria-label="Delete topic"
                                                title="Delete topic"
                                                size="xs"
                                                variant="ghost"
                                                colorPalette="red"
                                                onClick={() =>
                                                  confirmDelete(
                                                    "topic",
                                                    topic.title,
                                                    () =>
                                                      onDeleteTopic(
                                                        chapter.id,
                                                        section.id,
                                                        topic.id
                                                      )
                                                  )
                                                }
                                              >
                                                <Trash2 size={13} />
                                              </IconButton>
                                            </HStack>
                                          );
                                        })}

                                        {section.topics.length === 0 &&
                                          topicFor !== section.id && (
                                            <Text
                                              fontSize="xs"
                                              color="fg.muted"
                                              py={2}
                                            >
                                              No topics yet. Add a topic to get started.
                                            </Text>
                                          )}
                                      </VStack>
                                    </Accordion.ItemBody>
                                  </Accordion.ItemContent>
                                </Accordion.Item>
                              ))}
                            </Accordion.Root>
                          </VStack>
                        </Accordion.ItemBody>
                      </Accordion.ItemContent>
                    </Accordion.Item>
                  ))}
                </Accordion.Root>
              )}
            </ScrollArea.Content>
          </ScrollArea.Viewport>

          <ScrollArea.Scrollbar orientation="vertical">
            <ScrollArea.Thumb />
          </ScrollArea.Scrollbar>
        </ScrollArea.Root>
      </VStack>

      {/* Custom delete confirmation dialog */}
      <Dialog.Root
        open={deleteTarget !== null}
        onOpenChange={(details) => {
          if (!details.open) {
            setDeleteTarget(null);
          }
        }}
        placement="center"
        motionPreset="scale"
      >
        <Portal>
          <Dialog.Backdrop bg="blackAlpha.600" />

          <Dialog.Positioner>
            <Dialog.Content
              maxW="420px"
              mx={4}
              rounded="2xl"
              shadow="2xl"
              overflow="hidden"
            >
              <Dialog.Header pb={2}>
                <HStack gap={3}>
                  <Box
                    p={3}
                    rounded="xl"
                    bg="red.subtle"
                    color="red.fg"
                  >
                    <AlertTriangle size={22} />
                  </Box>

                  <VStack align="start" gap={0}>
                    <Dialog.Title fontSize="lg" fontWeight="bold">
                      Delete {deleteTarget?.type}?
                    </Dialog.Title>

                    <Text fontSize="xs" color="fg.muted">
                      This action cannot be undone.
                    </Text>
                  </VStack>
                </HStack>
              </Dialog.Header>

              <Dialog.Body>
                <Text fontWeight="semibold" mb={2}>
                  {deleteTarget?.title}
                </Text>

                <Text color="fg.muted" fontSize="sm">
                  {deleteTarget?.description}
                </Text>
              </Dialog.Body>

              <Dialog.Footer>
                <Button
                  variant="outline"
                  onClick={() => setDeleteTarget(null)}
                >
                  Cancel
                </Button>

                <Button
                  colorPalette="red"
                  onClick={handleConfirmDelete}
                >
                  <Trash2 size={15} />
                  Delete {deleteTarget?.type}
                </Button>
              </Dialog.Footer>

              <Dialog.CloseTrigger />
            </Dialog.Content>
          </Dialog.Positioner>
        </Portal>
      </Dialog.Root>
    </>
  );
}
