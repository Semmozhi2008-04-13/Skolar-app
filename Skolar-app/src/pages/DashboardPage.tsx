import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus } from "lucide-react";
import { Badge, Box, Button, HStack, Text, VStack } from "@chakra-ui/react";

import { useAppDispatch, useAppSelector } from "../app/hooks";
import { selectCurrentUser } from "../features/auth/authSlice";
import {
  deleteCourse,
  publishCourse,
  selectCourses,
  unpublishCourse,
} from "../features/courses/courseSlice";
import { selectProgressRecords } from "../features/progress/progressSlice";
import type { Course } from "../types/course";
import { canCreateCourse, canEditCourse } from "../utils/permissions";
import { validateCourseForPublish } from "../utils/validation";

import { ConfirmDialog } from "../components/common/ConfirmDialog";
import { SearchInput } from "../components/common/SearchInput";
import { SectionHeading } from "../components/common/SectionHeading";
import { CourseDetailsEditor } from "../components/course/CourseDetailsEditor";
import { CourseGrid } from "../components/dashboard/CourseGrid";
import { CreateCourseDialog } from "../components/dashboard/CreateCourseDialog";
import { DashboardStats } from "../components/dashboard/DashboardStats";
import { toaster } from "../components/ui/toaster";

type DashboardScope = "all" | "published" | "my";

interface DashboardPageProps {
  initialScope?: DashboardScope;
}

export function DashboardPage({ initialScope = "all" }: DashboardPageProps) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const currentUser = useAppSelector(selectCurrentUser);
  const courses = useAppSelector(selectCourses);
  const progressRecords = useAppSelector(selectProgressRecords);

  const creatorAccess = canCreateCourse(currentUser);
  const [scope, setScope] = useState<DashboardScope>(initialScope);
  const [query, setQuery] = useState("");

  const [createOpen, setCreateOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [deletingCourse, setDeletingCourse] = useState<Course | null>(null);

  const effectiveScope: DashboardScope =
    !creatorAccess && scope === "my" ? "published" : scope;

  const publishedCourses = useMemo(
    () => courses.filter((course) => course.status === "published"),
    [courses],
  );

  const myCourses = useMemo(
    () => courses.filter((course) => course.creatorId === currentUser.id),
    [courses, currentUser.id],
  );

  const scopedCourses = useMemo(() => {
    if (effectiveScope === "my" && creatorAccess) {
      return myCourses;
    }
    // Public discovery ("all" or "published") strictly shows only published courses
    return publishedCourses;
  }, [effectiveScope, creatorAccess, myCourses, publishedCourses]);

  const filteredCourses = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return scopedCourses;

    return scopedCourses.filter((course) =>
      `${course.title} ${course.description} ${course.category} ${course.creatorName} ${course.level}`
        .toLowerCase()
        .includes(trimmed),
    );
  }, [scopedCourses, query]);

  function handleConfirmDelete() {
    if (!deletingCourse || !canEditCourse(currentUser, deletingCourse)) return;

    dispatch(deleteCourse(deletingCourse.id));
    toaster.create({
      title: "Course deleted",
      description: `"${deletingCourse.title}" and its curriculum were removed.`,
      type: "success",
    });
    setDeletingCourse(null);
  }

  function handleTogglePublish(course: Course) {
    if (!canEditCourse(currentUser, course)) return;

    if (course.status === "published") {
      dispatch(unpublishCourse({ courseId: course.id }));
      toaster.create({
        title: "Course unpublished",
        description: `"${course.title}" is now a draft and hidden from public discovery.`,
        type: "info",
      });
      return;
    }

    const validation = validateCourseForPublish(course);
    if (!validation.valid) {
      toaster.create({
        title: "Course is not ready to publish",
        description: validation.issues[0],
        type: "error",
      });
      return;
    }

    dispatch(publishCourse({ courseId: course.id }));
    toaster.create({
      title: "Course published",
      description: `"${course.title}" is now live for learners.`,
      type: "success",
    });
  }

  return (
    <>
      <VStack align="stretch" gap="8">
        <SectionHeading
          title={
            effectiveScope === "my"
              ? "My Courses"
              : creatorAccess
                ? "Course Workspace"
                : "Discover Courses"
          }
          description={
            effectiveScope === "my"
              ? "Manage your drafts and published courses."
              : creatorAccess
                ? "Discover published courses or manage your own drafts and curriculums."
                : "Browse published Beginner courses and track your learning progress."
          }
          action={
            creatorAccess ? (
              <Button colorPalette="blue" onClick={() => setCreateOpen(true)}>
                <Plus size={17} />
                Create Course
              </Button>
            ) : undefined
          }
        />

        <DashboardStats
          allCourses={courses}
          currentUser={currentUser}
          progressRecords={progressRecords}
        />

        <VStack align="stretch" gap="4">
          <HStack justify="space-between" wrap="wrap" gap="3">
            <HStack gap="2" wrap="wrap">
              <Button
                size="xs"
                variant={effectiveScope === "all" ? "solid" : "outline"}
                colorPalette={effectiveScope === "all" ? "blue" : "gray"}
                onClick={() => setScope("all")}
              >
                All Courses
                <Badge size="xs" variant="subtle" ml="1">
                  {publishedCourses.length}
                </Badge>
              </Button>

              <Button
                size="xs"
                variant={effectiveScope === "published" ? "solid" : "outline"}
                colorPalette={effectiveScope === "published" ? "blue" : "gray"}
                onClick={() => setScope("published")}
              >
                Published
                <Badge size="xs" variant="subtle" ml="1">
                  {publishedCourses.length}
                </Badge>
              </Button>

              {creatorAccess && (
                <Button
                  size="xs"
                  variant={effectiveScope === "my" ? "solid" : "outline"}
                  colorPalette={effectiveScope === "my" ? "blue" : "gray"}
                  onClick={() => setScope("my")}
                >
                  My Courses
                  <Badge size="xs" variant="subtle" ml="1">
                    {myCourses.length}
                  </Badge>
                </Button>
              )}
            </HStack>

            <SearchInput
              value={query}
              onChange={setQuery}
              placeholder="Search title, description, category..."
            />
          </HStack>

          <Box>
            <Text fontSize="xs" color="mutedText">
              {effectiveScope === "my"
                ? "Showing your owned courses (drafts and published)."
                : "Showing published courses available to study."}
            </Text>
          </Box>

          <CourseGrid
            courses={filteredCourses}
            currentUser={currentUser}
            progressRecords={progressRecords}
            query={query}
            onCreateCourse={() => setCreateOpen(true)}
            onClearSearch={() => setQuery("")}
            onEditCourse={(course) => setEditingCourse(course)}
            onDeleteCourse={(course) => setDeletingCourse(course)}
            onTogglePublish={handleTogglePublish}
          />
        </VStack>
      </VStack>

      <CreateCourseDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreated={(courseId) => navigate(`/courses/${courseId}/builder`)}
      />

      <CourseDetailsEditor
        course={editingCourse}
        open={editingCourse !== null}
        onOpenChange={(open) => {
          if (!open) setEditingCourse(null);
        }}
      />

      <ConfirmDialog
        open={deletingCourse !== null}
        title="Delete course?"
        subtitle="Permanent action"
        description={`Are you sure you want to delete "${deletingCourse?.title ?? "this course"}"?`}
        warningNote="All chapters, sections, and topics inside this course will be permanently deleted. Reusable concepts in the Concept Library will remain intact."
        confirmText="Delete course"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingCourse(null)}
      />
    </>
  );
}
