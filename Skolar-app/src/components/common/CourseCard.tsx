"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Badge,
  Box,
  Button,
  Flex,
  HStack,
  IconButton,
  Image,
  Menu,
  Portal,
  Progress,
  Text,
  VStack,
} from "@chakra-ui/react";
import {
  BookOpen,
  BookOpenCheck,
  Eye,
  Globe,
  GlobeLock,
  Layers3,
  MoreVertical,
  PencilLine,
  Play,
  Trash2,
  User,
  Wrench,
} from "lucide-react";

import type { UserProfile } from "../../types/auth";
import type { Course } from "../../types/course";
import type { LearningProgress } from "../../types/progress";
import {
  COURSE_LEVEL_COLORS,
  getCourseStats,
  getStudyProgressSummary,
} from "../../utils/courseHelpers";
import { canEditCourse, canPreviewCourse } from "../../utils/permissions";

interface CourseCardProps {
  course: Course;
  currentUser: UserProfile;
  progress?: LearningProgress;
  onEdit: (course: Course) => void;
  onDelete: (course: Course) => void;
  onTogglePublish: (course: Course) => void;
}

export function CourseCard({
  course,
  currentUser,
  progress,
  onEdit,
  onDelete,
  onTogglePublish,
}: CourseCardProps) {
  const router = useRouter();
  const [imageError, setImageError] = useState(false);

  const stats = getCourseStats(course);
  const studySummary = getStudyProgressSummary(course, progress);
  const isCreatorMode = currentUser.role === "creator";
  const isOwner = canEditCourse(currentUser, course);
  const canPreview = canPreviewCourse(currentUser, course);

  const isPublished = course.status === "published";

  function openBuilder() {
    router.push(`/courses/${course.id}/builder`);
  }

  function openPreview() {
    router.push(`/courses/${course.id}/preview`);
  }

  function openStudyMode() {
    router.push(`/courses/${course.id}/study`);
  }

  function handlePrimaryCardClick() {
    if (isCreatorMode) {
      if (isOwner) {
        openBuilder();
      } else if (isPublished) {
        openStudyMode();
      }
      return;
    }

    if (isPublished) {
      openStudyMode();
    }
  }

  return (
    <Box
      bg="panelBg"
      borderWidth="1px"
      borderColor="panelBorder"
      rounded="2xl"
      overflow="hidden"
      cursor="pointer"
      transition="border-color 0.15s ease, box-shadow 0.15s ease"
      _hover={{
        borderColor: "blue.border",
        shadow: { base: "md", _dark: "none" },
      }}
      display="flex"
      flexDirection="column"
      className="transition-colors duration-150 dark:bg-skolar-card dark:border-skolar-border dark:hover:border-skolar-accent"
      onClick={handlePrimaryCardClick}
    >
      {course.coverImage && !imageError ? (
        <Box h="120px" position="relative" overflow="hidden" bg="bg.subtle">
          <Image
            src={course.coverImage}
            alt={course.title}
            w="full"
            h="full"
            objectFit="cover"
            onError={() => setImageError(true)}
          />
          <Box
            position="absolute"
            top="0"
            left="0"
            right="0"
            h="4px"
            bg={course.color || "#4263eb"}
          />
        </Box>
      ) : (
        <Box h="6px" bg={course.color || "#4263eb"} />
      )}

      <VStack align="stretch" p="5" gap="3.5" flex="1" justify="space-between">
        <VStack align="stretch" gap="3">
          <HStack justify="space-between" align="start">
            <HStack gap="2">
              <Box p="2.5" rounded="xl" bg="bg.subtle" color="blue.fg">
                <BookOpen size={19} />
              </Box>
              {currentUser.role === "creator" && (
                <Badge
                  colorPalette={isPublished ? "green" : "orange"}
                  variant={isPublished ? "subtle" : "solid"}
                  size="sm"
                >
                  {isPublished ? "Published" : "Draft"}
                </Badge>
              )}
            </HStack>

            {isOwner && (
              <Box onClick={(e) => e.stopPropagation()}>
                <Menu.Root>
                  <Menu.Trigger asChild>
                    <IconButton
                      aria-label={`Manage ${course.title}`}
                      variant="ghost"
                      size="sm"
                    >
                      <MoreVertical size={16} />
                    </IconButton>
                  </Menu.Trigger>
                  <Portal>
                    <Menu.Positioner>
                      <Menu.Content zIndex="1500">
                        <Menu.Item value="builder" onClick={openBuilder}>
                          <Wrench size={15} />
                          Open Builder
                        </Menu.Item>
                        {canPreview && (
                          <Menu.Item value="preview" onClick={openPreview}>
                            <Eye size={15} />
                            Preview Course
                          </Menu.Item>
                        )}
                        <Menu.Item
                          value="edit"
                          onClick={() => onEdit(course)}
                        >
                          <PencilLine size={15} />
                          Edit details
                        </Menu.Item>
                        <Menu.Item
                          value="publish"
                          onClick={() => onTogglePublish(course)}
                        >
                          {isPublished ? (
                            <>
                              <GlobeLock size={15} />
                              Unpublish to Draft
                            </>
                          ) : (
                            <>
                              <Globe size={15} />
                              Publish Course
                            </>
                          )}
                        </Menu.Item>
                        <Menu.Item
                          value="delete"
                          color="fg.error"
                          onClick={() => onDelete(course)}
                        >
                          <Trash2 size={15} />
                          Delete course
                        </Menu.Item>
                      </Menu.Content>
                    </Menu.Positioner>
                  </Portal>
                </Menu.Root>
              </Box>
            )}
          </HStack>

          <VStack align="start" gap="1.5">
            <HStack gap="1.5" wrap="wrap">
              <Badge colorPalette="blue" variant="subtle">
                {course.category || "General"}
              </Badge>
              <Badge
                colorPalette={COURSE_LEVEL_COLORS[course.level ?? "Beginner"]}
                variant="outline"
              >
                {course.level ?? "Beginner"}
              </Badge>
            </HStack>

            <Text
              fontWeight="750"
              fontSize="lg"
              letterSpacing="-0.02em"
              lineClamp={1}
            >
              {course.title}
            </Text>

            <Text color="mutedText" fontSize="sm" lineClamp={2} minH="40px">
              {course.description || "No description added yet."}
            </Text>
          </VStack>

          <HStack gap="3" color="mutedText" fontSize="xs" wrap="wrap">
            <HStack gap="1">
              <User size={13} />
              <Text>{course.creatorName}</Text>
            </HStack>
            <HStack gap="1">
              <Layers3 size={13} />
              <Text>{stats.chaptersCount} ch</Text>
            </HStack>
            <Text>{stats.topicsCount} topics</Text>
          </HStack>

          {!isCreatorMode && isPublished && studySummary.hasStarted && (
            <Box pt="1">
              <HStack justify="space-between" mb="1">
                <Text fontSize="xs" color="mutedText" fontWeight="600">
                  {studySummary.isCourseCompleted
                    ? "Completed"
                    : "Your progress"}
                </Text>
                <Text fontSize="xs" fontWeight="700" color="blue.fg">
                  {studySummary.completedCount}/{studySummary.totalTopics} (
                  {studySummary.percentage}%)
                </Text>
              </HStack>
              <Progress.Root
                value={studySummary.percentage}
                colorPalette={
                  studySummary.isCourseCompleted ? "green" : "blue"
                }
                size="xs"
              >
                <Progress.Track rounded="full">
                  <Progress.Range rounded="full" />
                </Progress.Track>
              </Progress.Root>
            </Box>
          )}
        </VStack>

        <Flex
          justify="space-between"
          align="center"
          pt="3"
          borderTopWidth="1px"
          borderColor="panelBorder"
          gap="2"
          wrap="wrap"
        >
          {isOwner ? (
            <Button
              size="xs"
              variant="outline"
              onClick={(e) => {
                e.stopPropagation();
                openBuilder();
              }}
            >
              <Wrench size={13} />
              Builder
            </Button>
          ) : (
            <Text fontSize="xs" color="mutedText" suppressHydrationWarning>
              {course.publishedAt
                ? `Published ${new Date(course.publishedAt).toLocaleDateString()}`
                : ""}
            </Text>
          )}

          {isCreatorMode ? (
            <Button
              size="xs"
              variant="subtle"
              colorPalette="purple"
              onClick={(e) => {
                e.stopPropagation();
                if (isOwner) {
                  openPreview();
                } else {
                  openStudyMode();
                }
              }}
            >
              <Eye size={13} />
              {isOwner ? (isPublished ? "Preview" : "Preview Draft") : "View Course"}
            </Button>
          ) : (
            <Button
              size="xs"
              colorPalette="blue"
              onClick={(e) => {
                e.stopPropagation();
                openStudyMode();
              }}
            >
              {studySummary.hasStarted && !studySummary.isCourseCompleted ? (
                <>
                  <Play size={13} />
                  Continue Learning
                </>
              ) : (
                <>
                  <BookOpenCheck size={14} />
                  Study Course
                </>
              )}
            </Button>
          )}
        </Flex>
      </VStack>
    </Box>
  );
}
