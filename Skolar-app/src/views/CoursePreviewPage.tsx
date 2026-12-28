"use client";

import { useParams, useRouter } from "next/navigation";
import { ShieldAlert } from "lucide-react";

import { useAppSelector } from "../store/hooks";
import { selectCurrentUser } from "../features/auth/authSlice";
import { selectCourseById } from "../features/courses/courseSlice";
import { canPreviewCourse } from "../utils/permissions";
import { EmptyState } from "../components/common/EmptyState";
import { CourseReader } from "../components/course/CourseReader";

export function CoursePreviewPage() {
  const params = useParams<{ courseId: string }>();
  const courseId = params?.courseId ?? "";
  const router = useRouter();

  const currentUser = useAppSelector(selectCurrentUser);
  const course = useAppSelector((state) => selectCourseById(state, courseId));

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

  if (!canPreviewCourse(currentUser, course)) {
    return (
      <EmptyState
        icon={ShieldAlert}
        title="Creator permission required"
        description="Only the course owner can preview unpublished drafts."
        actionLabel="Back to dashboard"
        onAction={() => router.push("/dashboard")}
      />
    );
  }

  return <CourseReader course={course} mode="preview" />;
}
