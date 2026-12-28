import { NextResponse } from "next/server";
import {
  getServerStorage,
  validateCourseForPublishServer,
} from "@/lib/serverStorage";

export async function POST(
  _request: Request,
  context: { params: Promise<{ courseId: string }> },
) {
  const { courseId } = await context.params;
  const storage = getServerStorage();
  const stateCourse = storage
    .getState()
    .courses.courses.find((c) => c.id === courseId);
  if (!stateCourse) {
    return NextResponse.json({ error: "Course not found." }, { status: 404 });
  }

  const validation = validateCourseForPublishServer(stateCourse);
  if (!validation.valid) {
    return NextResponse.json(
      {
        error: validation.issues.join(" "),
        issues: validation.issues,
      },
      { status: 400 },
    );
  }

  const updated = storage.update((state) => {
    const course = state.courses.courses.find((c) => c.id === courseId)!;
    const timestamp = new Date().toISOString();
    course.status = "published";
    course.publishedAt = course.publishedAt ?? timestamp;
    course.updatedAt = timestamp;
    return course;
  });

  return NextResponse.json({ course: updated });
}
