import { useEffect, useMemo, useState } from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import {
  Badge,
  Box,
  Breadcrumb,
  Button,
  Flex,
  Grid,
  Heading,
  HStack,
  Progress,
  Separator,
  Text,
  VStack,
} from "@chakra-ui/react";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  Eye,
  Folder,
  Globe,
  Library,
  Wrench,
} from "lucide-react";

import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { selectCurrentUser } from "../../features/auth/authSlice";
import { selectConcepts } from "../../features/concepts/conceptSlice";
import { publishCourseThunk } from "../../features/courses/courseSlice";
import {
  selectCourseProgress,
  setLastStudiedTopicThunk,
  toggleTopicCompletedThunk,
} from "../../features/progress/progressSlice";
import type { Concept } from "../../types/concept";
import type { Course } from "../../types/course";
import {
  COURSE_LEVEL_COLORS,
  estimateReadingMinutes,
  flattenCourseTopics,
  getStudyProgressSummary,
} from "../../utils/courseHelpers";
import { validateCourseForPublish } from "../../utils/validation";

import { EmptyState } from "../common/EmptyState";
import { ConceptDetailsContent } from "../concepts/ConceptLibrary";
import { SafeMarkdownPreview } from "../topics/TopicEditor";
import { toaster } from "../ui/toaster";

interface CourseReaderProps {
  course: Course;
  mode: "study" | "preview";
}

export function CourseReader({ course, mode }: CourseReaderProps) {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const currentUser = useAppSelector(selectCurrentUser);
  const concepts = useAppSelector(selectConcepts);
  const progress = useAppSelector((state) =>
    selectCourseProgress(state, currentUser.id, course.id),
  );

  const flatTopics = useMemo(() => flattenCourseTopics(course), [course]);

  const conceptMap = useMemo(
    () => new Map(concepts.map((c) => [c.id, c])),
    [concepts],
  );

  const studySummary = useMemo(
    () => getStudyProgressSummary(course, progress),
    [course, progress],
  );

  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(
    () => studySummary.lastStudiedTopicId ?? flatTopics[0]?.topic.id ?? null,
  );

  const currentEntry = useMemo(() => {
    if (flatTopics.length === 0) return null;
    if (selectedTopicId) {
      const found = flatTopics.find(
        (item) => item.topic.id === selectedTopicId,
      );
      if (found) return found;
    }
    return flatTopics[0];
  }, [flatTopics, selectedTopicId]);

  const activeTopicId = currentEntry?.topic.id ?? null;

  // Record last studied topic in Study Mode without marking it completed
  useEffect(() => {
    if (mode !== "study" || !activeTopicId) return;
    if (progress?.lastStudiedTopicId === activeTopicId) return;

    void dispatch(
      setLastStudiedTopicThunk({
        learnerId: currentUser.id,
        courseId: course.id,
        topicId: activeTopicId,
      }),
    );
  }, [
    mode,
    activeTopicId,
    progress?.lastStudiedTopicId,
    currentUser.id,
    course.id,
    dispatch,
  ]);

  const completedSet = useMemo(
    () => new Set(progress?.completedTopicIds ?? []),
    [progress?.completedTopicIds],
  );

  const prevEntry =
    currentEntry && currentEntry.index > 0
      ? flatTopics[currentEntry.index - 1]
      : null;
  const nextEntry =
    currentEntry && currentEntry.index < flatTopics.length - 1
      ? flatTopics[currentEntry.index + 1]
      : null;

  const attachedTopicConcepts = currentEntry
    ? (currentEntry.topic.conceptIds ?? [])
        .map((id) => conceptMap.get(id))
        .filter((c): c is Concept => c !== undefined)
    : [];

  const isCurrentCompleted = currentEntry
    ? completedSet.has(currentEntry.topic.id)
    : false;

  const readingMinutes = currentEntry
    ? estimateReadingMinutes(currentEntry.topic.content)
    : 0;

  function handleExplicitToggleComplete(topicId: string, completed?: boolean) {
    void dispatch(
      toggleTopicCompletedThunk({
        learnerId: currentUser.id,
        courseId: course.id,
        topicId,
        completed,
      }),
    );
  }

  function handleCompleteAndContinue() {
    if (!currentEntry) return;
    if (!isCurrentCompleted) {
      handleExplicitToggleComplete(currentEntry.topic.id, true);
    }
    if (nextEntry) {
      setSelectedTopicId(nextEntry.topic.id);
    }
  }

  function handlePublishFromPreview() {
    const validation = validateCourseForPublish(course);
    if (!validation.valid) {
      toaster.create({
        title: "Course not ready to publish",
        description: validation.issues.join(" "),
        type: "error",
      });
      return;
    }

    void dispatch(publishCourseThunk({ courseId: course.id }));
    toaster.create({
      title: "Course published",
      description: `"${course.title}" is now available to learners.`,
      type: "success",
    });
  }

  return (
    <VStack align="stretch" gap="6" width="100%" minW="0">
      {/* Preview Mode Banner */}
      {mode === "preview" && (
        <Flex
          bg="purple.subtle"
          borderWidth="1px"
          borderColor="purple.muted"
          rounded="2xl"
          px="4"
          py="3"
          justify="space-between"
          align="center"
          wrap="wrap"
          gap="3"
        >
          <HStack gap="2.5">
            <Eye size={17} />
            <Text fontSize="sm" fontWeight="600">
              Preview Mode — Viewing as a learner before publishing
            </Text>
            <Badge
              colorPalette={course.status === "published" ? "green" : "orange"}
              size="sm"
            >
              {course.status === "published" ? "Published" : "Draft"}
            </Badge>
          </HStack>

          <HStack gap="2">
            <Button asChild size="xs" variant="outline">
              <RouterLink to={`/courses/${course.id}/builder`}>
                <Wrench size={13} />
                Back to Builder
              </RouterLink>
            </Button>
            {course.status !== "published" && (
              <Button
                size="xs"
                colorPalette="green"
                onClick={handlePublishFromPreview}
              >
                <Globe size={13} />
                Publish Course
              </Button>
            )}
          </HStack>
        </Flex>
      )}

      {/* Top Navigation */}
      <Flex justify="space-between" align="center" wrap="wrap" gap="3">
        <Breadcrumb.Root>
          <Breadcrumb.List>
            <Breadcrumb.Item>
              <Breadcrumb.Link asChild>
                <RouterLink to="/dashboard">
                  <HStack gap="1.5">
                    <ArrowLeft size={14} />
                    <Text fontSize="sm">Dashboard</Text>
                  </HStack>
                </RouterLink>
              </Breadcrumb.Link>
            </Breadcrumb.Item>
            <Breadcrumb.Separator />
            <Breadcrumb.Item>
              <Breadcrumb.CurrentLink fontSize="sm">
                {course.title}
              </Breadcrumb.CurrentLink>
            </Breadcrumb.Item>
          </Breadcrumb.List>
        </Breadcrumb.Root>

        <Button asChild size="xs" variant="outline">
          <RouterLink to="/dashboard">
            <ArrowLeft size={13} />
            Back to Dashboard
          </RouterLink>
        </Button>
      </Flex>

      {/* Course Header & Progress */}
      <Box
        bg="panelBg"
        borderWidth="1px"
        borderColor="panelBorder"
        rounded="2xl"
        overflow="hidden"
      >
        <Box h="6px" bg={course.color || "#4263eb"} />
        <VStack align="stretch" p={{ base: "4", md: "6" }} gap="4">
          <Flex
            justify="space-between"
            align={{ base: "start", md: "center" }}
            direction={{ base: "column", md: "row" }}
            gap="4"
          >
            <VStack align="start" gap="2" minW="0">
              <HStack gap="2" wrap="wrap">
                <Badge colorPalette="blue" variant="subtle">
                  {course.category || "General"}
                </Badge>
                <Badge
                  colorPalette={COURSE_LEVEL_COLORS[course.level ?? "Beginner"]}
                  variant="subtle"
                >
                  {course.level ?? "Beginner"}
                </Badge>
                <Badge
                  colorPalette={mode === "preview" ? "purple" : "teal"}
                  variant="outline"
                >
                  {mode === "preview" ? "Preview Mode" : "Read Mode"}
                </Badge>
                <Text fontSize="xs" color="mutedText">
                  By {course.creatorName}
                </Text>
              </HStack>
              <Heading size={{ base: "xl", md: "2xl" }} letterSpacing="-0.03em">
                {course.title}
              </Heading>
              <Text color="mutedText" fontSize="sm" maxW="3xl">
                {course.description || "Structured course reading guide."}
              </Text>
            </VStack>

            {mode === "study" && (
              <VStack align={{ base: "start", md: "end" }} gap="1" flexShrink={0}>
                <HStack gap="1.5">
                  {studySummary.isCourseCompleted && (
                    <Badge colorPalette="green" variant="solid" size="sm">
                      <Award size={12} />
                      Course Completed
                    </Badge>
                  )}
                  <Text fontSize="xs" color="mutedText" fontWeight="600">
                    PROGRESS
                  </Text>
                </HStack>
                <Text fontSize="lg" fontWeight="800">
                  {studySummary.completedCount} / {studySummary.totalTopics}{" "}
                  topics ({studySummary.percentage}%)
                </Text>
              </VStack>
            )}
          </Flex>

          {mode === "study" && (
            <Progress.Root
              value={studySummary.percentage}
              colorPalette={studySummary.isCourseCompleted ? "green" : "blue"}
              size="sm"
            >
              <Progress.Track rounded="full">
                <Progress.Range rounded="full" />
              </Progress.Track>
            </Progress.Root>
          )}
        </VStack>
      </Box>

      {/* Main Content */}
      {flatTopics.length === 0 || !currentEntry ? (
        <EmptyState
          title="No study topics yet"
          description="This course does not contain any topics yet."
          actionLabel={
            mode === "preview" ? "Back to Course Builder" : "Back to Dashboard"
          }
          onAction={() =>
            navigate(
              mode === "preview"
                ? `/courses/${course.id}/builder`
                : "/dashboard",
            )
          }
        />
      ) : (
        <Grid
          templateColumns={{
            base: "minmax(0, 1fr)",
            xl: "330px minmax(0, 1fr)",
          }}
          gap="6"
          alignItems="start"
        >
          {/* Curriculum Navigation Outline */}
          <Box
            bg="panelBg"
            borderWidth="1px"
            borderColor="panelBorder"
            rounded="2xl"
            p="4"
            position={{ xl: "sticky" }}
            top={{ xl: "84px" }}
            maxH={{ xl: "calc(100vh - 110px)" }}
            overflowY="auto"
          >
            <VStack align="stretch" gap="4">
              <HStack justify="space-between">
                <Text fontWeight="750" fontSize="md">
                  Course Curriculum
                </Text>
                <Badge variant="subtle" size="xs">
                  {course.chapters.length} chapters
                </Badge>
              </HStack>

              <Separator />

              <VStack align="stretch" gap="4">
                {course.chapters.map((chapter, chIdx) => (
                  <VStack key={chapter.id} align="stretch" gap="2">
                    <Box px="1">
                      <HStack gap="2">
                        <Folder size={15} />
                        <Text fontSize="sm" fontWeight="700">
                          {chIdx + 1}. {chapter.title}
                        </Text>
                      </HStack>
                      {chapter.description && (
                        <Text fontSize="xs" color="mutedText" mt="1" pl="6">
                          {chapter.description}
                        </Text>
                      )}
                    </Box>

                    {chapter.sections.length === 0 ? (
                      <Text fontSize="xs" color="mutedText" pl="6">
                        No sections in this chapter.
                      </Text>
                    ) : (
                      <VStack align="stretch" gap="2" pl="3">
                        {chapter.sections.map((section) => (
                          <VStack
                            key={section.id}
                            align="stretch"
                            gap="1"
                            pl="2"
                            borderLeftWidth="2px"
                            borderColor="panelBorder"
                          >
                            <Box px="1.5">
                              <HStack gap="1.5">
                                <BookOpen size={13} />
                                <Text
                                  fontSize="xs"
                                  fontWeight="700"
                                  color="fg.muted"
                                >
                                  {section.title}
                                </Text>
                              </HStack>
                              {section.description && (
                                <Text fontSize="xs" color="mutedText" mt="0.5">
                                  {section.description}
                                </Text>
                              )}
                            </Box>

                            {section.topics.map((topic) => {
                              const isActive =
                                currentEntry.topic.id === topic.id;
                              const isDone = completedSet.has(topic.id);

                              return (
                                <Box
                                  asChild
                                  key={topic.id}
                                  px="2.5"
                                  py="2"
                                  rounded="lg"
                                  bg={isActive ? "blue.subtle" : "transparent"}
                                  color={isActive ? "blue.fg" : "fg"}
                                  borderWidth="1px"
                                  borderColor={
                                    isActive ? "blue.border" : "transparent"
                                  }
                                  _hover={{
                                    bg: isActive ? "blue.subtle" : "bg.subtle",
                                  }}
                                  cursor="pointer"
                                  textAlign="left"
                                  w="full"
                                >
                                  <button
                                    type="button"
                                    onClick={() => setSelectedTopicId(topic.id)}
                                  >
                                    <HStack gap="2" align="center">
                                      {mode === "study" && (
                                        <Box
                                          color={
                                            isDone ? "green.fg" : "mutedText"
                                          }
                                          flexShrink={0}
                                        >
                                          {isDone ? (
                                            <CheckCircle2 size={14} />
                                          ) : (
                                            <Circle size={14} />
                                          )}
                                        </Box>
                                      )}
                                      <Text
                                        fontSize="xs"
                                        fontWeight={isActive ? "700" : "500"}
                                        truncate
                                      >
                                        {topic.title}
                                      </Text>
                                    </HStack>
                                  </button>
                                </Box>
                              );
                            })}
                          </VStack>
                        ))}
                      </VStack>
                    )}
                  </VStack>
                ))}
              </VStack>
            </VStack>
          </Box>

          {/* Topic Reading Pane */}
          <VStack align="stretch" gap="5" minW="0">
            <Box
              bg="panelBg"
              borderWidth="1px"
              borderColor="panelBorder"
              rounded="2xl"
              p={{ base: "5", md: "8" }}
              className="transition-colors duration-150 dark:bg-skolar-card dark:border-skolar-border"
            >
              <VStack align="stretch" gap="5" maxW="76ch">
                <Flex justify="space-between" align="center" wrap="wrap" gap="3">
                  <HStack gap="2" wrap="wrap">
                    <Badge variant="outline" colorPalette="blue">
                      Topic {currentEntry.index + 1} of {flatTopics.length}
                    </Badge>
                    <Text fontSize="xs" color="mutedText">
                      {currentEntry.chapter.title} · {currentEntry.section.title}
                    </Text>
                  </HStack>

                  <HStack gap="2">
                    {readingMinutes > 0 && (
                      <Badge variant="subtle" colorPalette="gray">
                        <Clock size={11} />
                        {readingMinutes} min read
                      </Badge>
                    )}
                    {mode === "study" && (
                      <Button
                        size="xs"
                        variant={isCurrentCompleted ? "solid" : "outline"}
                        colorPalette={isCurrentCompleted ? "green" : "gray"}
                        onClick={() =>
                          handleExplicitToggleComplete(currentEntry.topic.id)
                        }
                      >
                        <CheckCircle2 size={13} />
                        {isCurrentCompleted ? "Completed" : "Mark as completed"}
                      </Button>
                    )}
                  </HStack>
                </Flex>

                <Heading size={{ base: "xl", md: "2xl" }} letterSpacing="-0.03em">
                  {currentEntry.topic.title}
                </Heading>

                <Separator />

                <Box minH="180px">
                  {currentEntry.topic.content.trim() ? (
                    <SafeMarkdownPreview content={currentEntry.topic.content} />
                  ) : (
                    <Text fontSize="sm" color="mutedText">
                      No written explanation has been added for this topic yet.
                    </Text>
                  )}
                </Box>
              </VStack>
            </Box>

            {/* Attached Concepts & Learning Materials */}
            <Box
              bg="panelBg"
              borderWidth="1px"
              borderColor="panelBorder"
              rounded="2xl"
              p={{ base: "5", md: "6" }}
            >
              <VStack align="stretch" gap="4">
                <HStack justify="space-between" wrap="wrap" gap="2">
                  <HStack gap="2">
                    <Library size={18} />
                    <Heading size="md">Concepts & Learning Materials</Heading>
                  </HStack>
                  <Badge colorPalette="purple" variant="subtle">
                    {attachedTopicConcepts.length}{" "}
                    {attachedTopicConcepts.length === 1 ? "concept" : "concepts"}
                  </Badge>
                </HStack>

                {attachedTopicConcepts.length === 0 ? (
                  <Text fontSize="sm" color="mutedText">
                    No concepts are attached to this topic.
                  </Text>
                ) : (
                  <VStack align="stretch" gap="4">
                    {attachedTopicConcepts.map((concept) => (
                      <Box
                        key={concept.id}
                        p="4"
                        rounded="xl"
                        borderWidth="1px"
                        borderColor="panelBorder"
                        bg="bg.subtle"
                      >
                        <VStack align="stretch" gap="2.5">
                          <HStack justify="space-between" wrap="wrap" gap="2">
                            <Text fontWeight="700" fontSize="md">
                              {concept.title}
                            </Text>
                            <Badge colorPalette="purple" variant="subtle" size="sm">
                              {concept.category}
                            </Badge>
                          </HStack>

                          {concept.description && (
                            <Text fontSize="sm" color="mutedText">
                              {concept.description}
                            </Text>
                          )}

                          {concept.tags.length > 0 && (
                            <HStack gap="1.5" wrap="wrap">
                              {concept.tags.map((tag) => (
                                <Badge key={tag} size="xs" variant="outline">
                                  #{tag}
                                </Badge>
                              ))}
                            </HStack>
                          )}

                          <ConceptDetailsContent concept={concept} />
                        </VStack>
                      </Box>
                    ))}
                  </VStack>
                )}
              </VStack>
            </Box>

            {/* Previous / Next Topic Navigation */}
            <Flex
              justify="space-between"
              align="center"
              bg="panelBg"
              borderWidth="1px"
              borderColor="panelBorder"
              rounded="2xl"
              p="4"
              gap="3"
              wrap="wrap"
            >
              <Button
                variant="outline"
                size="sm"
                disabled={!prevEntry}
                onClick={() => {
                  if (prevEntry) setSelectedTopicId(prevEntry.topic.id);
                }}
              >
                <ArrowLeft size={15} />
                {prevEntry
                  ? `Previous: ${prevEntry.topic.title}`
                  : "Previous Topic"}
              </Button>

              {mode === "study" ? (
                <HStack gap="2">
                  {nextEntry ? (
                    <>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedTopicId(nextEntry.topic.id)}
                      >
                        Next Topic
                        <ArrowRight size={15} />
                      </Button>
                      <Button
                        colorPalette="blue"
                        size="sm"
                        onClick={handleCompleteAndContinue}
                      >
                        {isCurrentCompleted
                          ? `Next: ${nextEntry.topic.title}`
                          : "Complete & Next"}
                        <ArrowRight size={15} />
                      </Button>
                    </>
                  ) : (
                    <Button
                      colorPalette={isCurrentCompleted ? "green" : "blue"}
                      size="sm"
                      onClick={() =>
                        handleExplicitToggleComplete(
                          currentEntry.topic.id,
                          !isCurrentCompleted,
                        )
                      }
                    >
                      <CheckCircle2 size={15} />
                      {isCurrentCompleted
                        ? "Topic Completed"
                        : "Mark Final Topic Complete"}
                    </Button>
                  )}
                </HStack>
              ) : (
                <Button
                  colorPalette="blue"
                  size="sm"
                  disabled={!nextEntry}
                  onClick={() => {
                    if (nextEntry) setSelectedTopicId(nextEntry.topic.id);
                  }}
                >
                  {nextEntry ? `Next: ${nextEntry.topic.title}` : "Next Topic"}
                  <ArrowRight size={15} />
                </Button>
              )}
            </Flex>
          </VStack>
        </Grid>
      )}
    </VStack>
  );
}
