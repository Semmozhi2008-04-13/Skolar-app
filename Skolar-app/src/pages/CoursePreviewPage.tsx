import { useNavigate, useParams } from "react-router-dom";
import { ShieldAlert } from "lucide-react";

import { useAppSelector } from "../app/hooks";
import { selectCurrentUser } from "../features/auth/authSlice";
import { selectCourseById } from "../features/courses/courseSlice";
import { canPreviewCourse } from "../utils/permissions";
import { EmptyState } from "../components/common/EmptyState";
import { CourseReader } from "../components/course/CourseReader";

export function CoursePreviewPage() {
  const { courseId = "" } = useParams();
  const navigate = useNavigate();

  const currentUser = useAppSelector(selectCurrentUser);
  const course = useAppSelector((state) => selectCourseById(state, courseId));

  if (!course) {
    return (
      <EmptyState
        title="Course not found"
        description="This course may have been deleted or the URL is invalid."
        actionLabel="Back to dashboard"
        onAction={() => navigate("/dashboard")}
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
        onAction={() => navigate("/dashboard")}
      />
    );
  }

  return <CourseReader course={course} mode="preview" />;
}
