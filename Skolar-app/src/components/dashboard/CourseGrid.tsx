import { Grid } from "@chakra-ui/react";
import type { UserProfile } from "../../types/auth";
import type { Course } from "../../types/course";
import type { LearningProgress } from "../../types/progress";
import { canCreateCourse } from "../../utils/permissions";
import { CourseCard } from "../common/CourseCard";
import { EmptyState } from "../common/EmptyState";

interface CourseGridProps {
  courses: Course[];
  currentUser: UserProfile;
  progressRecords: LearningProgress[];
  query: string;
  emptyTitle?: string;
  emptyDescription?: string;
  onCreateCourse: () => void;
  onClearSearch: () => void;
  onEditCourse: (course: Course) => void;
  onDeleteCourse: (course: Course) => void;
  onTogglePublish: (course: Course) => void;
}

export function CourseGrid({
  courses,
  currentUser,
  progressRecords,
  query,
  emptyTitle,
  emptyDescription,
  onCreateCourse,
  onClearSearch,
  onEditCourse,
  onDeleteCourse,
  onTogglePublish,
}: CourseGridProps) {
  const hasSearch = Boolean(query.trim());
  const creatorAccess = canCreateCourse(currentUser);

  if (courses.length === 0) {
    return (
      <EmptyState
        title={
          emptyTitle ??
          (hasSearch ? "No matching courses" : "No courses available")
        }
        description={
          emptyDescription ??
          (hasSearch
            ? "Try searching with a different title, description, or category."
            : creatorAccess
              ? "Create your first course, organize chapters and topics, and publish it for learners."
              : "No published courses are available to study right now.")
        }
        actionLabel={
          hasSearch
            ? "Clear search"
            : creatorAccess
              ? "Create your first course"
              : undefined
        }
        onAction={
          hasSearch
            ? onClearSearch
            : creatorAccess
              ? onCreateCourse
              : undefined
        }
      />
    );
  }

  return (
    <Grid
      templateColumns={{
        base: "1fr",
        md: "repeat(2, 1fr)",
        xl: "repeat(3, 1fr)",
      }}
      gap="5"
    >
      {courses.map((course) => {
        const progress = progressRecords.find(
          (rec) =>
            rec.learnerId === currentUser.id && rec.courseId === course.id,
        );
        return (
          <CourseCard
            key={course.id}
            course={course}
            currentUser={currentUser}
            progress={progress}
            onEdit={onEditCourse}
            onDelete={onDeleteCourse}
            onTogglePublish={onTogglePublish}
          />
        );
      })}
    </Grid>
  );
}
