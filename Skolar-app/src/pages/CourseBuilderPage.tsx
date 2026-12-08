
import { useMemo, useState } from "react";
import { useNavigate, useParams, Link as RouterLink } from "react-router-dom";

import {
  Dialog,
  Portal,
  Badge,
  Box,
  Breadcrumb,
  Button,
  Flex,
  Grid,
  Heading,
  HStack,
  SimpleGrid,
  Text,
  VStack,
} from "@chakra-ui/react";

import {
  ArrowLeft,
  BookOpen,
  FileText,
  Layers3,
  PencilLine,
} from "lucide-react";

import { useAppDispatch, useAppSelector } from "../app/hooks";

import {
  addChapter,
  addSection,
  addTopic,
  deleteChapter,
  deleteSection,
  deleteTopic,
  updateTopic,
} from "../features/courses/courseSlice";

import { CurriculumPanel } from "../components/curriculum/CurriculumPanel";
import { TopicEditor } from "../components/topics/TopicEditor";
import { EmptyState } from "../components/common/EmptyState";

import type {
  Chapter,
  Section,
  Topic,
} from "../types/course";

export function CourseBuilderPage() {
  const { courseId = "" } = useParams();

  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  // Get course from Redux store

  const course = useAppSelector((state) =>
    state.courses.courses.find(
      (item) => item.id === courseId
    )
  );

  // Selected topic state

  const [selection, setSelection] = useState<{
    chapterId: string;
    sectionId: string;
    topicId: string;
  } | null>(null);

  // Calculate curriculum statistics

  const stats = useMemo(() => {
    if (!course) {
      return {
        chapters: 0,
        sections: 0,
        topics: 0,
      };
    }

    const sections = course.chapters.reduce(
      (total, chapter) =>
        total + chapter.sections.length,
      0
    );

    const topics = course.chapters.reduce(
      (total, chapter) =>
        total +
        chapter.sections.reduce(
          (sectionTotal, section) =>
            sectionTotal + section.topics.length,
          0
        ),
      0
    );

    return {
      chapters: course.chapters.length,
      sections,
      topics,
    };
  }, [course]);

  // Find selected topic

  const selectedTopic = useMemo(() => {
    if (!course || !selection) return null;

    return course.chapters
      .find(
        (chapter) =>
          chapter.id === selection.chapterId
      )
      ?.sections.find(
        (section) =>
          section.id === selection.sectionId
      )
      ?.topics.find(
        (topic) =>
          topic.id === selection.topicId
      ) ?? null;

  }, [course, selection]);

  // Course not found

  if (!course) {
    return (
      <EmptyState
        title="Course not found"
        description="This course may have been deleted or the link is invalid."
        actionLabel="Back to courses"
        onAction={() => navigate("/")}
      />
    );
  }

  // Create chapter

  function createChapter(title: string) {
    const chapter: Chapter = {
      id: crypto.randomUUID(),
      title,
      sections: [],
    };

    dispatch(
      addChapter({
        courseId,
        chapter,
      })
    );
  }

  // Create section

  function createSection(
    chapterId: string,
    title: string
  ) {
    const section: Section = {
      id: crypto.randomUUID(),
      title,
      topics: [],
    };

    dispatch(
      addSection({
        courseId,
        chapterId,
        section,
      })
    );
  }

  // Create topic

  function createTopic(
    chapterId: string,
    sectionId: string,
    title: string
  ) {
    const topic: Topic = {
      id: crypto.randomUUID(),
      title,
      content: "",
      updatedAt: new Date().toISOString(),
    };

    dispatch(
      addTopic({
        courseId,
        chapterId,
        sectionId,
        topic,
      })
    );

    // Automatically select the newly created topic

    setSelection({
      chapterId,
      sectionId,
      topicId: topic.id,
    });
  }

  // Save topic

  function saveTopic(
    title: string,
    content: string
  ) {
    if (!selection) return;

    dispatch(
      updateTopic({
        courseId,
        chapterId: selection.chapterId,
        sectionId: selection.sectionId,
        topicId: selection.topicId,

        changes: {
          title: title.trim(),
          content,
          updatedAt: new Date().toISOString(),
        },
      })
    );
  }

  // Clear selection when deleting parent items

  function handleDeleteChapter(chapterId: string) {
    dispatch(
      deleteChapter({
        courseId,
        chapterId,
      })
    );

    if (selection?.chapterId === chapterId) {
      setSelection(null);
    }
  }

  function handleDeleteSection(
    chapterId: string,
    sectionId: string
  ) {
    dispatch(
      deleteSection({
        courseId,
        chapterId,
        sectionId,
      })
    );

    if (
      selection?.chapterId === chapterId &&
      selection.sectionId === sectionId
    ) {
      setSelection(null);
    }
  }

  function handleDeleteTopic(
    chapterId: string,
    sectionId: string,
    topicId: string
  ) {
    dispatch(
      deleteTopic({
        courseId,
        chapterId,
        sectionId,
        topicId,
      })
    );

    if (selection?.topicId === topicId) {
      setSelection(null);
    }
  }

  return (
    <VStack
      align="stretch"
      gap={{ base: 5, md: 7 }}
      width="100%"
      minW="0"
    >

      {/* Breadcrumb navigation */}

      <Breadcrumb.Root>
        <Breadcrumb.List>

          <Breadcrumb.Item>
            <Breadcrumb.Link asChild>
              <RouterLink to="/">
                <HStack gap={1}>
                  <ArrowLeft size={14} />
                  <Text fontSize="sm">Courses</Text>
                </HStack>
              </RouterLink>
            </Breadcrumb.Link>
          </Breadcrumb.Item>

          <Breadcrumb.Separator />

          <Breadcrumb.Item>
            <Breadcrumb.CurrentLink>
              {course.title}
            </Breadcrumb.CurrentLink>
          </Breadcrumb.Item>

        </Breadcrumb.List>
      </Breadcrumb.Root>


      {/* Course header */}

      <Flex
        justify="space-between"
        align={{ base: "stretch", md: "center" }}
        direction={{ base: "column", md: "row" }}
        gap={4}
      >

        <VStack align="start" gap={2}>

          <Badge
            colorPalette="blue"
            variant="subtle"
            size="md"
          >
            {course.category}
          </Badge>

          <Heading
            size={{ base: "xl", md: "2xl" }}
            letterSpacing="-0.04em"
          >
            {course.title}
          </Heading>

          <Text
            color="mutedText"
            fontSize="sm"
            maxW="2xl"
          >
            {course.description ||
              "Build and organize your course curriculum."}
          </Text>

        </VStack>

        <Button
          variant="outline"
          colorPalette="blue"
          alignSelf={{ base: "start", md: "center" }}
          disabled
        >
          <PencilLine size={16} />
          Edit course details
        </Button>

      </Flex>


      {/* Curriculum statistics */}

      <SimpleGrid
        columns={{ base: 1, sm: 3 }}
        gap={4}
      >

        {/* Chapters */}

        <Box
          p={4}
          bg="panelBg"
          borderWidth="1px"
          borderColor="panelBorder"
          rounded="xl"
        >
          <HStack justify="space-between">

            <VStack align="start" gap={1}>
              <Text fontSize="xs" color="mutedText">
                Total Chapters
              </Text>

              <Heading size="xl">
                {stats.chapters}
              </Heading>
            </VStack>

            <Box
              p={3}
              rounded="lg"
              bg="blue.50"
              color="blue.600"
            >
              <BookOpen size={21} />
            </Box>

          </HStack>
        </Box>


        {/* Sections */}

        <Box
          p={4}
          bg="panelBg"
          borderWidth="1px"
          borderColor="panelBorder"
          rounded="xl"
        >
          <HStack justify="space-between">

            <VStack align="start" gap={1}>
              <Text fontSize="xs" color="mutedText">
                Total Sections
              </Text>

              <Heading size="xl">
                {stats.sections}
              </Heading>
            </VStack>

            <Box
              p={3}
              rounded="lg"
              bg="purple.50"
              color="purple.600"
            >
              <Layers3 size={21} />
            </Box>

          </HStack>
        </Box>


        {/* Topics */}

        <Box
          p={4}
          bg="panelBg"
          borderWidth="1px"
          borderColor="panelBorder"
          rounded="xl"
        >
          <HStack justify="space-between">

            <VStack align="start" gap={1}>
              <Text fontSize="xs" color="mutedText">
                Total Topics
              </Text>

              <Heading size="xl">
                {stats.topics}
              </Heading>
            </VStack>

            <Box
              p={3}
              rounded="lg"
              bg="green.50"
              color="green.600"
            >
              <FileText size={21} />
            </Box>

          </HStack>
        </Box>

      </SimpleGrid>


      {/* Main curriculum workspace */}

      <Grid
        templateColumns={{
          base: "minmax(0, 1fr)",
          xl: "340px minmax(0, 1fr)",
        }}
        gap={5}
        alignItems="start"
        width="100%"
        minW="0"
      >

        {/* Left: Curriculum panel */}

        <Box
          minW="0"
          width="100%"
          bg="panelBg"
          borderWidth="1px"
          borderColor="panelBorder"
          rounded="2xl"
          p={{ base: 3, md: 4 }}
        >

          <CurriculumPanel
            chapters={course.chapters}
            selectedTopicId={selection?.topicId ?? null}

            onSelectTopic={(
              chapterId,
              sectionId,
              topicId
            ) =>
              setSelection({
                chapterId,
                sectionId,
                topicId,
              })
            }

            onAddChapter={createChapter}
            onAddSection={createSection}
            onAddTopic={createTopic}

            onDeleteChapter={handleDeleteChapter}
            onDeleteSection={handleDeleteSection}
            onDeleteTopic={handleDeleteTopic}
          />

        </Box>


        {/* Right: Topic editor */}

        <Box
          minW="0"
          width="100%"
          bg="panelBg"
          borderWidth="1px"
          borderColor="panelBorder"
          rounded="2xl"
          p={{ base: 4, md: 6 }}
          minH="560px"
        >

          <TopicEditor
            topic={selectedTopic}
            onSave={saveTopic}
          />

        </Box>

      </Grid>

    </VStack>
  );
}
