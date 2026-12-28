"use client";

import { useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Box, Dialog, Grid, Portal, Tabs, VStack } from "@chakra-ui/react";
import { BarChart3, BookOpen, Library, ShieldAlert } from "lucide-react";

import { useAppDispatch, useAppSelector } from "../store/hooks";
import { selectCurrentUser } from "../features/auth/authSlice";
import {
  selectConcepts,
  setConceptsThunk,
} from "../features/concepts/conceptSlice";
import {
  addChapterThunk,
  addSectionThunk,
  addTopicThunk,
  attachConceptThunk,
  deleteChapterThunk,
  deleteSectionThunk,
  deleteTopicThunk,
  detachConceptThunk,
  publishCourseThunk,
  reorderChaptersThunk,
  reorderSectionsThunk,
  reorderTopicConceptsThunk,
  reorderTopicsThunk,
  replaceTopicConceptThunk,
  selectCourseById,
  unpublishCourseThunk,
  updateChapterThunk,
  updateSectionThunk,
  updateTopicThunk,
} from "../features/courses/courseSlice";
import type { Concept, CreateConceptPayload } from "../types/concept";
import type { Chapter, Section, Topic } from "../types/course";
import { findSection, findTopic } from "../utils/courseHelpers";
import { canEditCourse } from "../utils/permissions";
import { validateCourseForPublish } from "../utils/validation";

import { EmptyState } from "../components/common/EmptyState";
import { AttachedConcepts } from "../components/concepts/AttachedConcepts";
import { ConceptFormDialog } from "../components/concepts/ConceptFormDialog";
import { ConceptLibrary } from "../components/concepts/ConceptLibrary";
import { CourseDetailsEditor } from "../components/course/CourseDetailsEditor";
import { CourseHeader } from "../components/course/CourseHeader";
import { CourseSummary } from "../components/course/CourseSummary";
import { CurriculumPanel } from "../components/curriculum/CurriculumPanel";
import { TopicEditor } from "../components/topics/TopicEditor";
import { toaster } from "../components/ui/toaster";

export function CourseBuilderPage() {
  const params = useParams<{ courseId: string }>();
  const courseId = params?.courseId ?? "";
  const router = useRouter();
  const dispatch = useAppDispatch();

  const currentUser = useAppSelector(selectCurrentUser);
  const course = useAppSelector((state) => selectCourseById(state, courseId));
  const concepts = useAppSelector(selectConcepts);

  const [activeTab, setActiveTab] = useState("builder");
  const [editDetailsOpen, setEditDetailsOpen] = useState(false);

  const [selectedSectionRef, setSelectedSectionRef] = useState<{
    chapterId: string;
    sectionId: string;
  } | null>(null);

  const [selection, setSelection] = useState<{
    chapterId: string;
    sectionId: string;
    topicId: string;
  } | null>(null);

  const [attachModalTopic, setAttachModalTopic] = useState<{
    chapterId: string;
    sectionId: string;
    topicId: string;
  } | null>(null);

  const [editingAttachedConcept, setEditingAttachedConcept] =
    useState<Concept | null>(null);
  const [replacingConcept, setReplacingConcept] = useState<Concept | null>(
    null,
  );

  const validConceptIds = useMemo(
    () => new Set(concepts.map((c) => c.id)),
    [concepts],
  );

  const selectedTopic = useMemo(() => {
    if (!course || !selection) return null;
    return (
      findTopic(
        course,
        selection.chapterId,
        selection.sectionId,
        selection.topicId,
      ) ?? null
    );
  }, [course, selection]);

  const activeSectionRef = useMemo(
    () =>
      selection
        ? { chapterId: selection.chapterId, sectionId: selection.sectionId }
        : selectedSectionRef,
    [selection, selectedSectionRef],
  );

  const activeSection = useMemo(() => {
    if (!course || !activeSectionRef) return null;
    return (
      findSection(
        course,
        activeSectionRef.chapterId,
        activeSectionRef.sectionId,
      ) ?? null
    );
  }, [course, activeSectionRef]);

  const modalTopic = useMemo(() => {
    if (!course || !attachModalTopic) return null;
    return (
      findTopic(
        course,
        attachModalTopic.chapterId,
        attachModalTopic.sectionId,
        attachModalTopic.topicId,
      ) ?? null
    );
  }, [course, attachModalTopic]);

  if (!course) {
    return (
      <EmptyState
        title="Course not found"
        description="This course may have been deleted or the URL is invalid."
        actionLabel="Back to dashboard"
        onAction={() => router.push("/dashboard")}
      />
    );
  }

  if (!canEditCourse(currentUser, course)) {
    return (
      <EmptyState
        icon={ShieldAlert}
        title="Creator permission required"
        description={`Only the course owner (${course.creatorName}) can open Course Builder for "${course.title}".`}
        actionLabel={
          course.status === "published" ? "Open Study Mode" : "Back to dashboard"
        }
        onAction={() =>
          router.push(
            course.status === "published"
              ? `/courses/${course.id}/study`
              : "/dashboard",
          )
        }
      />
    );
  }

  function handleTogglePublish() {
    if (!course) return;
    if (course.status === "published") {
      void dispatch(unpublishCourseThunk({ courseId: course.id }));
      toaster.create({
        title: "Course unpublished",
        description: `"${course.title}" reverted to draft.`,
        type: "info",
      });
      return;
    }

    const validation = validateCourseForPublish(course);
    if (!validation.valid) {
      toaster.create({
        title: "Cannot publish yet",
        description: validation.issues.join(" "),
        type: "error",
      });
      return;
    }

    void dispatch(publishCourseThunk({ courseId: course.id }));
    toaster.create({
      title: "Course published",
      description: `"${course.title}" is now visible to learners.`,
      type: "success",
    });
  }

  function handleAddChapter(title: string): string {
    const chapter: Chapter = {
      id: crypto.randomUUID(),
      title,
      description: "",
      sections: [],
    };
    void dispatch(addChapterThunk({ courseId, chapter }));
    return chapter.id;
  }

  function handleUpdateChapter(
    chapterId: string,
    changes: { title: string; description: string },
  ) {
    void dispatch(updateChapterThunk({ courseId, chapterId, changes }));
  }

  function handleDeleteChapter(chapterId: string) {
    void dispatch(deleteChapterThunk({ courseId, chapterId }));
    if (selection?.chapterId === chapterId) setSelection(null);
    if (selectedSectionRef?.chapterId === chapterId) {
      setSelectedSectionRef(null);
    }
  }

  function handleMoveChapter(fromIndex: number, toIndex: number) {
    void dispatch(reorderChaptersThunk({ courseId, fromIndex, toIndex }));
  }

  function handleAddSection(chapterId: string, title: string): string {
    const section: Section = {
      id: crypto.randomUUID(),
      title,
      description: "",
      topics: [],
      conceptIds: [],
    };
    void dispatch(addSectionThunk({ courseId, chapterId, section }));
    setSelectedSectionRef({ chapterId, sectionId: section.id });
    return section.id;
  }

  function handleUpdateSection(
    chapterId: string,
    sectionId: string,
    changes: { title: string; description: string },
  ) {
    void dispatch(updateSectionThunk({ courseId, chapterId, sectionId, changes }));
  }

  function handleDeleteSection(chapterId: string, sectionId: string) {
    void dispatch(deleteSectionThunk({ courseId, chapterId, sectionId }));
    if (
      selection?.chapterId === chapterId &&
      selection.sectionId === sectionId
    ) {
      setSelection(null);
    }
    if (
      selectedSectionRef?.chapterId === chapterId &&
      selectedSectionRef.sectionId === sectionId
    ) {
      setSelectedSectionRef(null);
    }
  }

  function handleMoveSection(
    chapterId: string,
    fromIndex: number,
    toIndex: number,
  ) {
    void dispatch(reorderSectionsThunk({ courseId, chapterId, fromIndex, toIndex }));
  }

  function handleAddTopic(
    chapterId: string,
    sectionId: string,
    title: string,
  ) {
    const now = new Date().toISOString();
    const topic: Topic = {
      id: crypto.randomUUID(),
      title,
      content: "",
      conceptIds: [],
      createdAt: now,
      updatedAt: now,
    };
    void dispatch(addTopicThunk({ courseId, chapterId, sectionId, topic }));
    setSelection({ chapterId, sectionId, topicId: topic.id });
    setSelectedSectionRef({ chapterId, sectionId });
  }

  function handleRenameTopic(
    chapterId: string,
    sectionId: string,
    topicId: string,
    title: string,
  ) {
    void dispatch(
      updateTopicThunk({
        courseId,
        chapterId,
        sectionId,
        topicId,
        changes: { title, updatedAt: new Date().toISOString() },
      }),
    );
  }

  function handleMoveTopic(
    chapterId: string,
    sectionId: string,
    fromIndex: number,
    toIndex: number,
  ) {
    void dispatch(
      reorderTopicsThunk({ courseId, chapterId, sectionId, fromIndex, toIndex }),
    );
  }

  function handleSaveTopic(title: string, content: string) {
    if (!selection) return;
    void dispatch(
      updateTopicThunk({
        courseId,
        chapterId: selection.chapterId,
        sectionId: selection.sectionId,
        topicId: selection.topicId,
        changes: {
          title: title.trim(),
          content,
          updatedAt: new Date().toISOString(),
        },
      }),
    );
  }

  function handleDeleteTopic(
    chapterId: string,
    sectionId: string,
    topicId: string,
  ) {
    void dispatch(deleteTopicThunk({ courseId, chapterId, sectionId, topicId }));
    if (selection?.topicId === topicId) {
      setSelection(null);
    }
  }

  function handleAttachConcepts(conceptIds: string[]) {
    if (!attachModalTopic || conceptIds.length === 0) return;

    void dispatch(
      attachConceptThunk({
        courseId,
        chapterId: attachModalTopic.chapterId,
        sectionId: attachModalTopic.sectionId,
        topicId: attachModalTopic.topicId,
        conceptIds,
      }),
    );

    toaster.create({
      title: "Concepts attached",
      description: `Added ${conceptIds.length} concept${conceptIds.length === 1 ? "" : "s"} to topic.`,
      type: "success",
    });

    setAttachModalTopic(null);
  }

  function handleReplaceConcept(newConceptIds: string[]) {
    if (!selection || !replacingConcept || newConceptIds.length === 0) return;

    void dispatch(
      replaceTopicConceptThunk({
        courseId,
        chapterId: selection.chapterId,
        sectionId: selection.sectionId,
        topicId: selection.topicId,
        oldConceptId: replacingConcept.id,
        newConceptId: newConceptIds[0],
      }),
    );

    toaster.create({
      title: "Concept replaced",
      description: `Replaced "${replacingConcept.title}" on this topic.`,
      type: "success",
    });

    setReplacingConcept(null);
  }

  function handleSaveConceptAsTopicCopy(
    oldConceptId: string,
    payload: CreateConceptPayload,
  ) {
    if (!selection) return;
    const timestamp = new Date().toISOString();
    const newId = crypto.randomUUID();
    const copy: Concept = {
      id: newId,
      title: payload.title,
      description: payload.description,
      explanation: payload.explanation,
      content: payload.explanation,
      examples: payload.examples,
      keyPoints: payload.keyPoints,
      category: payload.category,
      tags: payload.tags,
      createdAt: timestamp,
      updatedAt: timestamp,
    };

    void dispatch(setConceptsThunk([copy, ...concepts]));
    void dispatch(
      replaceTopicConceptThunk({
        courseId,
        chapterId: selection.chapterId,
        sectionId: selection.sectionId,
        topicId: selection.topicId,
        oldConceptId,
        newConceptId: newId,
      }),
    );

    toaster.create({
      title: "Topic-specific concept copy created",
      description: `"${copy.title}" was saved and linked only to this topic.`,
      type: "success",
    });
  }

  function handleMoveConcept(fromIndex: number, toIndex: number) {
    if (!selection) return;
    void dispatch(
      reorderTopicConceptsThunk({
        courseId,
        chapterId: selection.chapterId,
        sectionId: selection.sectionId,
        topicId: selection.topicId,
        fromIndex,
        toIndex,
      }),
    );
  }

  function handleDetachConcept(conceptId: string, conceptTitle: string) {
    if (!selection) return;
    void dispatch(
      detachConceptThunk({
        courseId,
        chapterId: selection.chapterId,
        sectionId: selection.sectionId,
        topicId: selection.topicId,
        conceptId,
      }),
    );
    toaster.create({
      title: "Concept removed",
      description: `"${conceptTitle}" was removed from this topic.`,
      type: "info",
    });
  }

  return (
    <>
      <VStack
        align="stretch"
        gap={{ base: "5", md: "6" }}
        width="100%"
        minW="0"
      >
        <CourseHeader
          course={course}
          onEditDetails={() => setEditDetailsOpen(true)}
          onTogglePublish={handleTogglePublish}
          onOpenConceptLibrary={() => setActiveTab("concepts")}
        />

        <Tabs.Root
          value={activeTab}
          onValueChange={(details) => setActiveTab(details.value)}
          variant="enclosed"
          colorPalette="blue"
        >
          <Tabs.List>
            <Tabs.Trigger value="builder">
              <BookOpen size={15} />
              Curriculum & Editor
            </Tabs.Trigger>
            <Tabs.Trigger value="summary">
              <BarChart3 size={15} />
              Course Summary
            </Tabs.Trigger>
            <Tabs.Trigger value="concepts">
              <Library size={15} />
              Concept Library
            </Tabs.Trigger>
          </Tabs.List>

          <Tabs.Content value="builder" pt="5">
            <Grid
              templateColumns={{
                base: "minmax(0, 1fr)",
                xl: "360px minmax(0, 1fr)",
              }}
              gap="5"
              alignItems="start"
              width="100%"
              minW="0"
            >
              <Box
                minW="0"
                width="100%"
                bg="panelBg"
                borderWidth="1px"
                borderColor="panelBorder"
                rounded="2xl"
                p={{ base: "3", md: "4" }}
              >
                <CurriculumPanel
                  chapters={course.chapters}
                  selectedTopicId={selection?.topicId ?? null}
                  selectedSectionId={activeSectionRef?.sectionId ?? null}
                  validConceptIds={validConceptIds}
                  onSelectTopic={(chapterId, sectionId, topicId) => {
                    setSelection({ chapterId, sectionId, topicId });
                    setSelectedSectionRef({ chapterId, sectionId });
                  }}
                  onSelectSection={(chapterId, sectionId) => {
                    setSelectedSectionRef({ chapterId, sectionId });
                  }}
                  onAddChapter={handleAddChapter}
                  onUpdateChapter={handleUpdateChapter}
                  onDeleteChapter={handleDeleteChapter}
                  onMoveChapter={handleMoveChapter}
                  onAddSection={handleAddSection}
                  onUpdateSection={handleUpdateSection}
                  onDeleteSection={handleDeleteSection}
                  onMoveSection={handleMoveSection}
                  onAddTopic={handleAddTopic}
                  onRenameTopic={handleRenameTopic}
                  onDeleteTopic={handleDeleteTopic}
                  onMoveTopic={handleMoveTopic}
                  onOpenAttachTopicConcepts={(chapterId, sectionId, topicId) => {
                    setSelection({ chapterId, sectionId, topicId });
                    setSelectedSectionRef({ chapterId, sectionId });
                    setAttachModalTopic({ chapterId, sectionId, topicId });
                  }}
                />
              </Box>

              <VStack align="stretch" gap="5" minW="0" width="100%">
                <Box
                  minW="0"
                  width="100%"
                  bg="panelBg"
                  borderWidth="1px"
                  borderColor="panelBorder"
                  rounded="2xl"
                  p={{ base: "4", md: "6" }}
                  minH="480px"
                >
                  <TopicEditor
                    topic={selectedTopic}
                    sectionTitle={activeSection?.title}
                    onSave={handleSaveTopic}
                  />
                </Box>

                <AttachedConcepts
                  topic={selectedTopic}
                  allConcepts={concepts}
                  onOpenAttachDialog={() => {
                    if (selection) {
                      setAttachModalTopic(selection);
                    }
                  }}
                  onEditConcept={(concept) =>
                    setEditingAttachedConcept(concept)
                  }
                  onRequestReplaceConcept={(concept) =>
                    setReplacingConcept(concept)
                  }
                  onMoveConcept={handleMoveConcept}
                  onDetachConcept={handleDetachConcept}
                />
              </VStack>
            </Grid>
          </Tabs.Content>

          <Tabs.Content value="summary" pt="5">
            <CourseSummary course={course} concepts={concepts} />
          </Tabs.Content>

          <Tabs.Content value="concepts" pt="5">
            <ConceptLibrary />
          </Tabs.Content>
        </Tabs.Root>
      </VStack>

      <CourseDetailsEditor
        course={course}
        open={editDetailsOpen}
        onOpenChange={setEditDetailsOpen}
      />

      {/* Edit attached concept with optional topic-specific copy */}
      <ConceptFormDialog
        open={editingAttachedConcept !== null}
        concept={editingAttachedConcept}
        onOpenChange={(open) => {
          if (!open) setEditingAttachedConcept(null);
        }}
        onSaveAsCopyForTopic={handleSaveConceptAsTopicCopy}
      />

      {/* Attach Concepts Dialog for a specific Topic */}
      <Dialog.Root
        open={modalTopic !== null}
        onOpenChange={(details) => {
          if (!details.open) setAttachModalTopic(null);
        }}
        placement="center"
        motionPreset="scale"
        size="xl"
      >
        <Portal>
          <Dialog.Backdrop bg="blackAlpha.600" backdropFilter="blur(2px)" />
          <Dialog.Positioner>
            <Dialog.Content
              rounded="2xl"
              p="2"
              mx="4"
              shadow="2xl"
              maxH="85vh"
              overflowY="auto"
            >
              <Dialog.Body pt="6">
                {modalTopic && (
                  <ConceptLibrary
                    attachTarget={{
                      targetLabel: `Attach concepts to "${modalTopic.title}"`,
                      subtitle:
                        "Select one or more reusable concepts to attach to this topic.",
                      attachedConceptIds: modalTopic.conceptIds ?? [],
                      onAttachConcepts: handleAttachConcepts,
                      onCancel: () => setAttachModalTopic(null),
                    }}
                  />
                )}
              </Dialog.Body>
              <Dialog.CloseTrigger />
            </Dialog.Content>
          </Dialog.Positioner>
        </Portal>
      </Dialog.Root>

      {/* Replace Concept Dialog */}
      <Dialog.Root
        open={replacingConcept !== null && selectedTopic !== null}
        onOpenChange={(details) => {
          if (!details.open) setReplacingConcept(null);
        }}
        placement="center"
        motionPreset="scale"
        size="xl"
      >
        <Portal>
          <Dialog.Backdrop bg="blackAlpha.600" backdropFilter="blur(2px)" />
          <Dialog.Positioner>
            <Dialog.Content
              rounded="2xl"
              p="2"
              mx="4"
              shadow="2xl"
              maxH="85vh"
              overflowY="auto"
            >
              <Dialog.Body pt="6">
                {replacingConcept && selectedTopic && (
                  <ConceptLibrary
                    attachTarget={{
                      targetLabel: `Replace "${replacingConcept.title}"`,
                      subtitle: `Choose a replacement concept for topic "${selectedTopic.title}".`,
                      attachedConceptIds: selectedTopic.conceptIds ?? [],
                      singleSelect: true,
                      confirmLabel: "Replace concept",
                      onAttachConcepts: handleReplaceConcept,
                      onCancel: () => setReplacingConcept(null),
                    }}
                  />
                )}
              </Dialog.Body>
              <Dialog.CloseTrigger />
            </Dialog.Content>
          </Dialog.Positioner>
        </Portal>
      </Dialog.Root>
    </>
  );
}
