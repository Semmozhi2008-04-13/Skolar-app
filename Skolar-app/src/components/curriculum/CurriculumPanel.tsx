import { useState } from "react";
import {
  Accordion,
  Badge,
  Button,
  Dialog,
  Field,
  HStack,
  Input,
  Portal,
  ScrollArea,
  Separator,
  Text,
  Textarea,
  VStack,
} from "@chakra-ui/react";
import { Folder, Save } from "lucide-react";

import type { Chapter } from "../../types/course";
import { ConfirmDialog } from "../common/ConfirmDialog";
import { toaster } from "../ui/toaster";
import { ChapterItem } from "./ChapterItem";
import { CurriculumActions } from "./CurriculumActions";

interface CurriculumPanelProps {
  chapters: Chapter[];
  selectedTopicId: string | null;
  selectedSectionId: string | null;
  validConceptIds: Set<string>;
  onSelectTopic: (chapterId: string, sectionId: string, topicId: string) => void;
  onSelectSection: (chapterId: string, sectionId: string) => void;
  onAddChapter: (title: string) => string | undefined;
  onUpdateChapter: (
    chapterId: string,
    changes: { title: string; description: string },
  ) => void;
  onDeleteChapter: (chapterId: string) => void;
  onMoveChapter: (fromIndex: number, toIndex: number) => void;
  onAddSection: (chapterId: string, title: string) => string | undefined;
  onUpdateSection: (
    chapterId: string,
    sectionId: string,
    changes: { title: string; description: string },
  ) => void;
  onDeleteSection: (chapterId: string, sectionId: string) => void;
  onMoveSection: (chapterId: string, fromIndex: number, toIndex: number) => void;
  onAddTopic: (chapterId: string, sectionId: string, title: string) => void;
  onRenameTopic: (
    chapterId: string,
    sectionId: string,
    topicId: string,
    title: string,
  ) => void;
  onDeleteTopic: (chapterId: string, sectionId: string, topicId: string) => void;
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

interface DeleteTarget {
  type: "chapter" | "section" | "topic";
  title: string;
  description: string;
  onConfirm: () => void;
}

interface EditTarget {
  type: "chapter" | "section" | "topic";
  supportsDescription: boolean;
  currentTitle: string;
  currentDescription: string;
  onSave: (title: string, description: string) => void;
}

export function CurriculumPanel({
  chapters,
  selectedTopicId,
  selectedSectionId,
  validConceptIds,
  onSelectTopic,
  onSelectSection,
  onAddChapter,
  onUpdateChapter,
  onDeleteChapter,
  onMoveChapter,
  onAddSection,
  onUpdateSection,
  onDeleteSection,
  onMoveSection,
  onAddTopic,
  onRenameTopic,
  onDeleteTopic,
  onMoveTopic,
  onOpenAttachTopicConcepts,
}: CurriculumPanelProps) {
  const [openChapters, setOpenChapters] = useState<string[]>(() =>
    chapters.map((c) => c.id),
  );
  const [openSections, setOpenSections] = useState<string[]>(() =>
    chapters.flatMap((c) => c.sections.map((s) => s.id)),
  );

  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);
  const [editTarget, setEditTarget] = useState<EditTarget | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editError, setEditError] = useState("");

  function ensureChapterExpanded(chapterId: string) {
    setOpenChapters((prev) =>
      prev.includes(chapterId) ? prev : [...prev, chapterId],
    );
  }

  function ensureSectionExpanded(sectionId: string) {
    setOpenSections((prev) =>
      prev.includes(sectionId) ? prev : [...prev, sectionId],
    );
  }

  function handleAddChapter(title: string) {
    const newChapterId = onAddChapter(title);
    if (newChapterId) {
      ensureChapterExpanded(newChapterId);
    }
    toaster.create({
      title: "Chapter added",
      description: title,
      type: "success",
    });
  }

  function handleAddSection(chapterId: string, title: string) {
    const newSectionId = onAddSection(chapterId, title);
    ensureChapterExpanded(chapterId);
    if (newSectionId) {
      ensureSectionExpanded(newSectionId);
    }
    toaster.create({
      title: "Section added",
      description: title,
      type: "success",
    });
  }

  function handleAddTopic(chapterId: string, sectionId: string, title: string) {
    onAddTopic(chapterId, sectionId, title);
    ensureChapterExpanded(chapterId);
    ensureSectionExpanded(sectionId);
    toaster.create({
      title: "Topic added",
      description: title,
      type: "success",
    });
  }

  function openEditModal(target: EditTarget) {
    setEditTarget(target);
    setEditTitle(target.currentTitle);
    setEditDescription(target.currentDescription);
    setEditError("");
  }

  function handleEditSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!editTarget) return;
    const trimmedTitle = editTitle.trim();
    if (!trimmedTitle) {
      setEditError("Title cannot be empty.");
      return;
    }

    editTarget.onSave(trimmedTitle, editDescription.trim());
    toaster.create({
      title: `${editTarget.type.charAt(0).toUpperCase()}${editTarget.type.slice(1)} updated`,
      description: trimmedTitle,
      type: "success",
    });
    setEditTarget(null);
  }

  function confirmDelete(
    type: DeleteTarget["type"],
    title: string,
    onConfirm: () => void,
  ) {
    const descriptions: Record<DeleteTarget["type"], string> = {
      chapter: `Are you sure you want to delete chapter "${title}"? All its sections and topics will be permanently removed.`,
      section: `Are you sure you want to delete section "${title}"? All its topics will be permanently removed.`,
      topic: `Are you sure you want to delete topic "${title}" and its learning content?`,
    };

    setDeleteTarget({
      type,
      title,
      description: descriptions[type],
      onConfirm,
    });
  }

  function handleConfirmDelete() {
    if (!deleteTarget) return;
    deleteTarget.onConfirm();
    toaster.create({
      title: `${deleteTarget.type.charAt(0).toUpperCase()}${deleteTarget.type.slice(1)} deleted`,
      description: `"${deleteTarget.title}" was removed.`,
      type: "success",
    });
    setDeleteTarget(null);
  }

  const sectionCount = chapters.reduce(
    (sum, chapter) => sum + chapter.sections.length,
    0,
  );
  const topicCount = chapters.reduce(
    (sum, chapter) =>
      sum +
      chapter.sections.reduce((secSum, sec) => secSum + sec.topics.length, 0),
    0,
  );

  return (
    <>
      <VStack align="stretch" gap="4" width="100%" minW="0">
        <HStack justify="space-between" align="center">
          <VStack align="start" gap="0">
            <Text fontSize="lg" fontWeight="bold">
              Curriculum
            </Text>
            <Text fontSize="xs" color="fg.muted">
              Chapters, sections, and topics
            </Text>
          </VStack>
          <Badge colorPalette="blue" variant="subtle">
            {chapters.length} chapters
          </Badge>
        </HStack>

        <HStack
          gap="2"
          justify="space-between"
          p="3"
          bg="bg.subtle"
          rounded="lg"
        >
          <VStack gap="0" flex="1">
            <Text fontWeight="bold" fontSize="md">
              {chapters.length}
            </Text>
            <Text fontSize="xs" color="fg.muted">
              Chapters
            </Text>
          </VStack>
          <Separator orientation="vertical" height="28px" />
          <VStack gap="0" flex="1">
            <Text fontWeight="bold" fontSize="md">
              {sectionCount}
            </Text>
            <Text fontSize="xs" color="fg.muted">
              Sections
            </Text>
          </VStack>
          <Separator orientation="vertical" height="28px" />
          <VStack gap="0" flex="1">
            <Text fontWeight="bold" fontSize="md">
              {topicCount}
            </Text>
            <Text fontSize="xs" color="fg.muted">
              Topics
            </Text>
          </VStack>
        </HStack>

        <CurriculumActions
          hasChapters={chapters.length > 0}
          onAddChapter={handleAddChapter}
          onExpandAll={() => {
            setOpenChapters(chapters.map((c) => c.id));
            setOpenSections(
              chapters.flatMap((c) => c.sections.map((s) => s.id)),
            );
          }}
          onCollapseAll={() => {
            setOpenChapters([]);
            setOpenSections([]);
          }}
        />

        <Separator />

        <ScrollArea.Root maxH="540px">
          <ScrollArea.Viewport>
            <ScrollArea.Content pr="1">
              {chapters.length === 0 ? (
                <VStack py="10" gap="3" color="fg.muted" textAlign="center">
                  <Folder size={30} />
                  <Text fontSize="sm" fontWeight="semibold">
                    No chapters yet
                  </Text>
                  <Text fontSize="xs">
                    Add your first chapter above to start organizing your course.
                  </Text>
                </VStack>
              ) : (
                <Accordion.Root
                  multiple
                  collapsible
                  value={openChapters.filter((id) =>
                    chapters.some((c) => c.id === id),
                  )}
                  onValueChange={(details) => setOpenChapters(details.value)}
                >
                  {chapters.map((chapter, index) => (
                    <ChapterItem
                      key={chapter.id}
                      chapter={chapter}
                      index={index}
                      totalChapters={chapters.length}
                      openSections={openSections}
                      selectedTopicId={selectedTopicId}
                      selectedSectionId={selectedSectionId}
                      validConceptIds={validConceptIds}
                      onOpenSectionsChange={(chapterId, nextOpen) => {
                        const targetChapter = chapters.find(
                          (c) => c.id === chapterId,
                        );
                        const chapterSectionIds =
                          targetChapter?.sections.map((s) => s.id) ?? [];
                        setOpenSections((prev) => [
                          ...prev.filter((id) => !chapterSectionIds.includes(id)),
                          ...nextOpen,
                        ]);
                      }}
                      onEnsureChapterExpanded={ensureChapterExpanded}
                      onEnsureSectionExpanded={ensureSectionExpanded}
                      onSelectTopic={onSelectTopic}
                      onSelectSection={onSelectSection}
                      onAddSection={handleAddSection}
                      onAddTopic={handleAddTopic}
                      onRequestEditChapter={(
                        chapterId,
                        currentTitle,
                        currentDescription,
                      ) =>
                        openEditModal({
                          type: "chapter",
                          supportsDescription: true,
                          currentTitle,
                          currentDescription,
                          onSave: (title, description) =>
                            onUpdateChapter(chapterId, { title, description }),
                        })
                      }
                      onRequestDeleteChapter={(chapterId, title) =>
                        confirmDelete("chapter", title, () =>
                          onDeleteChapter(chapterId),
                        )
                      }
                      onRequestEditSection={(
                        chapterId,
                        sectionId,
                        currentTitle,
                        currentDescription,
                      ) =>
                        openEditModal({
                          type: "section",
                          supportsDescription: true,
                          currentTitle,
                          currentDescription,
                          onSave: (title, description) =>
                            onUpdateSection(chapterId, sectionId, {
                              title,
                              description,
                            }),
                        })
                      }
                      onRequestDeleteSection={(chapterId, sectionId, title) =>
                        confirmDelete("section", title, () =>
                          onDeleteSection(chapterId, sectionId),
                        )
                      }
                      onRequestEditTopic={(
                        chapterId,
                        sectionId,
                        topicId,
                        currentTitle,
                      ) =>
                        openEditModal({
                          type: "topic",
                          supportsDescription: false,
                          currentTitle,
                          currentDescription: "",
                          onSave: (title) =>
                            onRenameTopic(chapterId, sectionId, topicId, title),
                        })
                      }
                      onRequestDeleteTopic={(
                        chapterId,
                        sectionId,
                        topicId,
                        title,
                      ) =>
                        confirmDelete("topic", title, () =>
                          onDeleteTopic(chapterId, sectionId, topicId),
                        )
                      }
                      onMoveChapter={onMoveChapter}
                      onMoveSection={onMoveSection}
                      onMoveTopic={onMoveTopic}
                      onOpenAttachTopicConcepts={onOpenAttachTopicConcepts}
                    />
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

      {/* Custom Edit Chapter / Section / Topic Dialog */}
      <Dialog.Root
        open={editTarget !== null}
        onOpenChange={(details) => {
          if (!details.open) setEditTarget(null);
        }}
        placement="center"
        motionPreset="scale"
        size="sm"
      >
        <Portal>
          <Dialog.Backdrop bg="blackAlpha.600" backdropFilter="blur(2px)" />
          <Dialog.Positioner>
            <Dialog.Content rounded="2xl" p="2" mx="4" shadow="2xl">
              <form onSubmit={handleEditSubmit}>
                <Dialog.Header>
                  <Dialog.Title fontSize="lg" fontWeight="bold">
                    Edit {editTarget?.type}
                  </Dialog.Title>
                </Dialog.Header>
                <Dialog.Body>
                  <VStack align="stretch" gap="3.5">
                    <Field.Root invalid={Boolean(editError)} required>
                      <Field.Label>Title</Field.Label>
                      <Input
                        value={editTitle}
                        onChange={(e) => {
                          setEditTitle(e.target.value);
                          if (editError) setEditError("");
                        }}
                        placeholder="Enter title..."
                        autoFocus
                      />
                      {editError && (
                        <Field.ErrorText>{editError}</Field.ErrorText>
                      )}
                    </Field.Root>

                    {editTarget?.supportsDescription && (
                      <Field.Root>
                        <Field.Label>Description</Field.Label>
                        <Textarea
                          value={editDescription}
                          onChange={(e) => setEditDescription(e.target.value)}
                          placeholder={`Brief ${editTarget.type} overview...`}
                          rows={3}
                        />
                      </Field.Root>
                    )}
                  </VStack>
                </Dialog.Body>
                <Dialog.Footer gap="2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setEditTarget(null)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" colorPalette="blue">
                    <Save size={15} />
                    Save changes
                  </Button>
                </Dialog.Footer>
              </form>
              <Dialog.CloseTrigger />
            </Dialog.Content>
          </Dialog.Positioner>
        </Portal>
      </Dialog.Root>

      {/* Custom Delete Dialog */}
      <ConfirmDialog
        open={deleteTarget !== null}
        title={`Delete ${deleteTarget?.type ?? "item"}?`}
        description={deleteTarget?.description ?? ""}
        confirmText={`Delete ${deleteTarget?.type ?? ""}`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}
