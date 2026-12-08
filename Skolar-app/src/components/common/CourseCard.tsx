
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Badge,
  Box,
  Button,
  Dialog,
  Flex,
  HStack,
  IconButton,
  Portal,
  Text,
  VStack,
} from "@chakra-ui/react";

import {
  BookOpen,
  Layers3,
  MoreHorizontal,
  Trash2,
  AlertTriangle,
} from "lucide-react";

import type { Course } from "../../types/course";

interface CourseCardProps {
  course: Course;
  onDelete: (courseId: string) => void;
}

export function CourseCard({ course, onDelete }: CourseCardProps) {
  const navigate = useNavigate();

  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const sectionCount = course.chapters.reduce(
    (total, chapter) => total + chapter.sections.length,
    0
  );

  const topicCount = course.chapters.reduce(
    (total, chapter) =>
      total +
      chapter.sections.reduce(
        (sum, section) => sum + section.topics.length,
        0
      ),
    0
  );

  function handleDelete() {
    onDelete(course.id);
    setIsDeleteOpen(false);
  }

  return (
    <>
      <Box
        bg="panelBg"
        borderWidth="1px"
        borderColor="panelBorder"
        rounded="2xl"
        overflow="hidden"
        transition="all 0.2s"
        _hover={{
          borderColor: "brand.200",
          shadow: "lg",
          transform: "translateY(-2px)",
        }}
      >
        {/* Course accent */}
        <Box h="7px" bg={course.color} />

        <VStack align="stretch" p="5" gap="4">
          {/* Course icon and actions */}
          <HStack justify="space-between" align="start">
            <Box
              p="3"
              rounded="xl"
              bg="bg.subtle"
              color="brand.600"
            >
              <BookOpen size={21} />
            </Box>

            <IconButton
              aria-label="Delete course"
              variant="ghost"
              colorPalette="red"
              size="sm"
              onClick={() => setIsDeleteOpen(true)}
            >
              <MoreHorizontal size={18} />
            </IconButton>
          </HStack>

          {/* Course information */}
          <VStack align="start" gap="1">
            <Badge colorPalette="blue" variant="subtle">
              {course.category || "General"}
            </Badge>

            <Text
              fontWeight="750"
              fontSize="lg"
              letterSpacing="-0.02em"
            >
              {course.title}
            </Text>

            <Text
              color="mutedText"
              fontSize="sm"
              lineClamp={2}
              minH="40px"
            >
              {course.description || "No description added yet."}
            </Text>
          </VStack>

          {/* Curriculum statistics */}
          <HStack gap="4" color="mutedText" fontSize="xs">
            <HStack gap="1">
              <Layers3 size={14} />
              <Text>{course.chapters.length} chapters</Text>
            </HStack>

            <Text>{sectionCount} sections</Text>
            <Text>{topicCount} topics</Text>
          </HStack>

          {/* Footer */}
          <Flex
            justify="space-between"
            align="center"
            pt="2"
            borderTopWidth="1px"
            borderColor="panelBorder"
            gap={2}
          >
            <Text fontSize="xs" color="mutedText">
              Created{" "}
              {new Date(course.createdAt).toLocaleDateString()}
            </Text>

            <Button
              size="sm"
              colorPalette="blue"
              variant="subtle"
              onClick={() => navigate(`/courses/${course.id}`)}
            >
              Open course
            </Button>
          </Flex>
        </VStack>
      </Box>

      {/* Delete confirmation dialog */}
      <Dialog.Root
        open={isDeleteOpen}
        onOpenChange={(details) => setIsDeleteOpen(details.open)}
        role="alertdialog"
        size="sm"
        placement="center"
      >
        <Portal>
          <Dialog.Backdrop bg="blackAlpha.600" />

          <Dialog.Positioner>
            <Dialog.Content
              rounded="2xl"
              p={2}
              shadow="2xl"
            >
              <Dialog.Header>
                <HStack gap={3} align="center">
                  <Box
                    p={3}
                    rounded="xl"
                    bg="red.50"
                    color="red.600"
                  >
                    <AlertTriangle size={22} />
                  </Box>

                  <VStack align="start" gap={0}>
                    <Dialog.Title fontSize="lg" fontWeight="bold">
                      Delete this course?
                    </Dialog.Title>

                    <Text fontSize="xs" color="mutedText">
                      Permanent action
                    </Text>
                  </VStack>
                </HStack>
              </Dialog.Header>

              <Dialog.Body>
                <Text fontSize="sm" color="fg.muted">
                  Are you sure you want to delete{" "}
                  <Text as="span" fontWeight="semibold" color="fg">
                    {course.title}
                  </Text>
                  ?
                </Text>

                <Box
                  mt={3}
                  p={3}
                  rounded="lg"
                  bg="red.subtle"
                  borderWidth="1px"
                  borderColor="red.muted"
                >
                  <Text fontSize="xs" color="red.fg">
                    All chapters, sections, and topics inside this
                    course will also be permanently deleted.
                  </Text>
                </Box>
              </Dialog.Body>

              <Dialog.Footer>
                <HStack justify="end" w="full" gap={2}>
                  <Button
                    variant="outline"
                    onClick={() => setIsDeleteOpen(false)}
                  >
                    Cancel
                  </Button>

                  <Button
                    colorPalette="red"
                    onClick={handleDelete}
                  >
                    <Trash2 size={16} />
                    Delete course
                  </Button>
                </HStack>
              </Dialog.Footer>
            </Dialog.Content>
          </Dialog.Positioner>
        </Portal>
      </Dialog.Root>
    </>
  );
}
