import { useMemo } from "react";
import {
  Badge,
  Box,
  HStack,
  Progress,
  SimpleGrid,
  Text,
  VStack,
} from "@chakra-ui/react";
import {
  BookOpen,
  FileText,
  FolderKanban,
  Layers3,
  Library,
  Type,
} from "lucide-react";

import type { Concept } from "../../types/concept";
import type { Course } from "../../types/course";
import { countWords, getCourseStats } from "../../utils/courseHelpers";
import { StatCard } from "../common/StatCard";

interface CourseSummaryProps {
  course: Course;
  concepts: Concept[];
  compact?: boolean;
}

export function CourseSummary({
  course,
  concepts,
  compact = false,
}: CourseSummaryProps) {
  const validConceptIds = useMemo(
    () => new Set(concepts.map((c) => c.id)),
    [concepts],
  );

  const stats = useMemo(
    () => getCourseStats(course, validConceptIds),
    [course, validConceptIds],
  );

  return (
    <VStack align="stretch" gap="5">
      <SimpleGrid columns={{ base: 1, sm: 2, lg: compact ? 3 : 5 }} gap="4">
        <StatCard
          label="Chapters"
          value={stats.chaptersCount}
          icon={Layers3}
          colorPalette="blue"
        />
        <StatCard
          label="Sections"
          value={stats.sectionsCount}
          icon={FolderKanban}
          colorPalette="teal"
        />
        <StatCard
          label="Topics"
          value={stats.topicsCount}
          helperText={`${stats.topicsWithContentCount} authored`}
          icon={FileText}
          colorPalette="green"
        />
        <StatCard
          label="Attached Concepts"
          value={stats.attachedConceptsCount}
          helperText={`${stats.uniqueAttachedConceptsCount} unique`}
          icon={Library}
          colorPalette="purple"
        />
        <StatCard
          label="Content Words"
          value={stats.totalWords}
          helperText="Across all topics"
          icon={Type}
          colorPalette="orange"
        />
      </SimpleGrid>

      {/* Curriculum completion progress */}
      <Box
        bg="panelBg"
        borderWidth="1px"
        borderColor="panelBorder"
        rounded="2xl"
        p="5"
      >
        <VStack align="stretch" gap="3">
          <HStack justify="space-between" wrap="wrap" gap="2">
            <HStack gap="2">
              <BookOpen size={17} />
              <Text fontWeight="700" fontSize="sm">
                Curriculum authoring progress
              </Text>
            </HStack>
            <Badge
              colorPalette={
                stats.completionPercentage === 100
                  ? "green"
                  : stats.completionPercentage > 0
                    ? "blue"
                    : "gray"
              }
              variant="subtle"
            >
              {stats.topicsWithContentCount} / {stats.topicsCount} topics with content (
              {stats.completionPercentage}%)
            </Badge>
          </HStack>

          <Progress.Root
            value={stats.completionPercentage}
            colorPalette={stats.completionPercentage === 100 ? "green" : "blue"}
            size="sm"
          >
            <Progress.Track rounded="full">
              <Progress.Range rounded="full" />
            </Progress.Track>
          </Progress.Root>

          {!compact && course.chapters.length > 0 && (
            <VStack align="stretch" gap="2" pt="2">
              <Text fontSize="xs" fontWeight="600" color="mutedText">
                Chapter breakdown
              </Text>
              {course.chapters.map((chapter) => {
                const totalTopics = chapter.sections.reduce(
                  (sum, sec) => sum + sec.topics.length,
                  0,
                );
                const authoredTopics = chapter.sections.reduce(
                  (sum, sec) =>
                    sum +
                    sec.topics.filter((t) => countWords(t.content) > 0).length,
                  0,
                );
                const chapterPct =
                  totalTopics > 0
                    ? Math.round((authoredTopics / totalTopics) * 100)
                    : 0;

                return (
                  <HStack
                    key={chapter.id}
                    justify="space-between"
                    px="3"
                    py="2"
                    rounded="lg"
                    bg="bg.subtle"
                    gap="3"
                  >
                    <Text fontSize="sm" fontWeight="500" truncate>
                      {chapter.title}
                    </Text>
                    <HStack gap="3" flexShrink={0}>
                      <Text fontSize="xs" color="mutedText">
                        {chapter.sections.length} sections · {totalTopics} topics
                      </Text>
                      <Badge size="sm" variant="outline" colorPalette="blue">
                        {chapterPct}%
                      </Badge>
                    </HStack>
                  </HStack>
                );
              })}
            </VStack>
          )}
        </VStack>
      </Box>
    </VStack>
  );
}
