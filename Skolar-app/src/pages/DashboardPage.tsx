
import { useMemo, useState } from "react";
import {
  Plus,
  Search,
  BookOpen,
  GraduationCap,
  Layers3,
  Trash2,
  AlertTriangle,
} from "lucide-react";

import {
  Box,
  Button,
  Dialog,
  Grid,
  HStack,
  Input,
  Text,
  VStack,
  Portal,
} from "@chakra-ui/react";

import { useAppDispatch, useAppSelector } from "../app/hooks";
import { addCourse, deleteCourse } from "../features/courses/courseSlice";

import { CourseCard } from "../components/common/CourseCard";
import { EmptyState } from "../components/common/EmptyState";
import { SectionHeading } from "../components/common/SectionHeading";

import type { Course } from "../types/course";
import { toaster } from "../components/ui/toaster";

const palette = ["#4263eb", "#0f9d8a", "#a855f7", "#e08a32"];

export function DashboardPage() {
  const dispatch = useAppDispatch();

  const courses = useAppSelector(
    (state) => state.courses.courses
  );

  const [query, setQuery] = useState("");

  const [showForm, setShowForm] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("General");

  // Course deletion dialog state
  const [deleteCourseId, setDeleteCourseId] = useState<string | null>(
    null
  );

  const courseToDelete = courses.find(
    (course) => course.id === deleteCourseId
  );

  // Search courses
  const filteredCourses = useMemo(
    () =>
      courses.filter((course) =>
        `${course.title} ${course.description} ${course.category}`
          .toLowerCase()
          .includes(query.toLowerCase())
      ),
    [courses, query]
  );

  // Dashboard statistics
  const totalChapters = courses.reduce(
    (sum, course) => sum + course.chapters.length,
    0
  );

  const totalTopics = courses.reduce(
    (sum, course) =>
      sum +
      course.chapters.reduce(
        (chapterSum, chapter) =>
          chapterSum +
          chapter.sections.reduce(
            (sectionSum, section) =>
              sectionSum + section.topics.length,
            0
          ),
        0
      ),
    0
  );

  // Create course
  function handleCreateCourse() {
    if (!title.trim()) return;

    const course: Course = {
      id: crypto.randomUUID(),
      title: title.trim(),
      description: description.trim(),
      category: category.trim() || "General",
      color: palette[courses.length % palette.length],
      createdAt: new Date().toISOString(),
      chapters: [],
    };

    dispatch(addCourse(course));

    setTitle("");
    setDescription("");
    setCategory("General");
    setShowForm(false);

    toaster.create({
      title: "Course created successfully!",
      description: `${course.title} is ready to build.`,
      type: "success",
    });
  }

  // Open custom delete dialog
  function handleDeleteCourse(courseId: string) {
    setDeleteCourseId(courseId);
  }

  // Confirm course deletion
  function confirmDeleteCourse() {
    if (!deleteCourseId) return;

    dispatch(deleteCourse(deleteCourseId));

    setDeleteCourseId(null);

    toaster.create({
      title: "Course deleted",
      description: "The course and its curriculum were removed successfully.",
      type: "success",
    });
  }

  // Close delete dialog
  function closeDeleteDialog() {
    setDeleteCourseId(null);
  }

  return (
    <>
      <VStack align="stretch" gap="8">

        {/* Dashboard heading */}
        <SectionHeading
          title="Your workspace"
          description="Create courses and turn your knowledge into structured learning experiences."
          action={
            <Button
              colorPalette="blue"
              onClick={() => setShowForm((value) => !value)}
            >
              <Plus size={17} />
              New course
            </Button>
          }
        />

        {/* Dashboard statistics */}
        <Grid
          templateColumns={{
            base: "1fr",
            md: "repeat(3, 1fr)",
          }}
          gap="4"
        >
          {[
            {
              label: "Total courses",
              value: courses.length,
              icon: BookOpen,
            },
            {
              label: "Total chapters",
              value: totalChapters,
              icon: Layers3,
            },
            {
              label: "Learning topics",
              value: totalTopics,
              icon: GraduationCap,
            },
          ].map((stat) => {
            const Icon = stat.icon;

            return (
              <HStack
                key={stat.label}
                bg="panelBg"
                borderWidth="1px"
                borderColor="panelBorder"
                rounded="2xl"
                p="5"
                gap="4"
              >
                <Box
                  p="3"
                  rounded="xl"
                  bg="brand.50"
                  color="brand.600"
                >
                  <Icon size={21} />
                </Box>

                <Box>
                  <Text color="mutedText" fontSize="sm">
                    {stat.label}
                  </Text>

                  <Text
                    fontWeight="800"
                    fontSize="2xl"
                    letterSpacing="-0.04em"
                  >
                    {stat.value}
                  </Text>
                </Box>
              </HStack>
            );
          })}
        </Grid>

        {/* Create course form */}
        {showForm && (
          <Box
            bg="panelBg"
            borderWidth="1px"
            borderColor="panelBorder"
            rounded="2xl"
            p="5"
          >
            <VStack align="stretch" gap="3">
              <Text fontWeight="700">
                Create a new course
              </Text>

              <Input
                placeholder="Course title"
                value={title}
                onChange={(event) =>
                  setTitle(event.target.value)
                }
              />

              <Input
                placeholder="Short description"
                value={description}
                onChange={(event) =>
                  setDescription(event.target.value)
                }
              />

              <Input
                placeholder="Category (e.g. Frontend Development)"
                value={category}
                onChange={(event) =>
                  setCategory(event.target.value)
                }
              />

              <HStack justify="end">
                <Button
                  variant="ghost"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </Button>

                <Button
                  colorPalette="blue"
                  onClick={handleCreateCourse}
                  disabled={!title.trim()}
                >
                  Create course
                </Button>
              </HStack>
            </VStack>
          </Box>
        )}

        {/* Course catalogue */}
        <VStack align="stretch" gap="4">
          <HStack justify="space-between" wrap="wrap">
            <Box>
              <Text fontWeight="750" fontSize="lg">
                Your courses
              </Text>

              <Text color="mutedText" fontSize="sm">
                Manage your course catalogue and curriculum.
              </Text>
            </Box>

            {/* Search */}
            <Box
              position="relative"
              w={{ base: "100%", sm: "280px" }}
            >
              <Box
                position="absolute"
                left="3"
                top="50%"
                transform="translateY(-50%)"
                color="mutedText"
                zIndex="1"
              >
                <Search size={16} />
              </Box>

              <Input
                pl="9"
                placeholder="Search courses..."
                value={query}
                onChange={(event) =>
                  setQuery(event.target.value)
                }
              />
            </Box>
          </HStack>

          {/* Course cards */}
          {filteredCourses.length ? (
            <Grid
              templateColumns={{
                base: "1fr",
                md: "repeat(2, 1fr)",
                xl: "repeat(3, 1fr)",
              }}
              gap="5"
            >
              {filteredCourses.map((course) => (
                <CourseCard
                  key={course.id}
                  course={course}
                  onDelete={handleDeleteCourse}
                />
              ))}
            </Grid>
          ) : (
            <EmptyState
              title={
                query
                  ? "No matching courses"
                  : "Your first course starts here"
              }
              description={
                query
                  ? "Try another search term."
                  : "Create a course, then organize it into chapters, sections and topics."
              }
              actionLabel={
                query ? undefined : "Create your first course"
              }
              onAction={
                query ? undefined : () => setShowForm(true)
              }
            />
          )}
        </VStack>
      </VStack>

      {/* Custom course deletion dialog */}
      <Dialog.Root
        open={deleteCourseId !== null}
        onOpenChange={(details) => {
          if (!details.open) {
            closeDeleteDialog();
          }
        }}
        placement="center"
        motionPreset="scale"
        size="sm"
      >
        <Portal>
          <Dialog.Backdrop
            bg="blackAlpha.600"
            backdropFilter="blur(3px)"
          />

          <Dialog.Positioner>
            <Dialog.Content rounded="2xl" p="2">

              <Dialog.Header>
                <HStack align="center" gap="3">
                  <Box
                    p="3"
                    rounded="xl"
                    bg="red.subtle"
                    color="red.600"
                  >
                    <AlertTriangle size={23} />
                  </Box>

                  <Box>
                    <Dialog.Title fontSize="lg" fontWeight="bold">
                      Delete course?
                    </Dialog.Title>

                    <Text fontSize="xs" color="fg.muted">
                      This action requires your confirmation.
                    </Text>
                  </Box>
                </HStack>
              </Dialog.Header>

              <Dialog.Body>
                <Text color="fg.muted" fontSize="sm">
                  Are you sure you want to delete{" "}
                  <Text
                    as="span"
                    fontWeight="semibold"
                    color="fg"
                  >
                    {courseToDelete?.title ?? "this course"}
                  </Text>
                  ? All its chapters, sections and topics will
                  also be permanently deleted.
                </Text>
              </Dialog.Body>

              <Dialog.Footer>
                <Button
                  variant="outline"
                  onClick={closeDeleteDialog}
                >
                  Cancel
                </Button>

                <Button
                  colorPalette="red"
                  onClick={confirmDeleteCourse}
                  disabled={!courseToDelete}
                >
                  <Trash2 size={16} />
                  Delete course
                </Button>
              </Dialog.Footer>

            </Dialog.Content>
          </Dialog.Positioner>
        </Portal>
      </Dialog.Root>
    </>
  );
}
