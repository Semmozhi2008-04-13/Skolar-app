import { useNavigate, useParams } from "react-router-dom";
import { ShieldAlert } from "lucide-react";

import { useAppSelector } from "../app/hooks";
import { selectCurrentUser } from "../features/auth/authSlice";
import { selectCourseById } from "../features/courses/courseSlice";
import { canStudyCourse } from "../utils/permissions";
import { EmptyState } from "../components/common/EmptyState";
import { CourseReader } from "../components/course/CourseReader";

export function CourseStudyPage() {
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

  if (!canStudyCourse(currentUser, course)) {
    return (
      <EmptyState
        icon={ShieldAlert}
        title="Course not published"
        description="Draft courses are private to their creator until published."
        actionLabel="Back to dashboard"
        onAction={() => navigate("/dashboard")}
      />
    );
  }

  return <CourseReader course={course} mode="study" />;
}
