import { NextResponse } from "next/server";
import { getServerStorage } from "@/lib/serverStorage";

export async function POST(
  _request: Request,
  context: { params: Promise<{ courseId: string }> },
) {
  const { courseId } = await context.params;
  const updated = getServerStorage().update((state) => {
    const course = state.courses.courses.find((c) => c.id === courseId);
    if (!course) return null;
    course.status = "draft";
    course.updatedAt = new Date().toISOString();
    return course;
  });

  if (!updated) {
    return NextResponse.json({ error: "Course not found." }, { status: 404 });
  }
  return NextResponse.json({ course: updated });
}
