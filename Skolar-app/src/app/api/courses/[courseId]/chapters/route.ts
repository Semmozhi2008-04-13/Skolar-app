import { NextResponse } from "next/server";
import { getServerStorage } from "@/lib/serverStorage";
import type { Chapter } from "@/types/course";

export async function POST(
  request: Request,
  context: { params: Promise<{ courseId: string }> },
) {
  const { courseId } = await context.params;
  const body = (await request.json().catch(() => ({}))) as Partial<Chapter>;
  const added = getServerStorage().update((state) => {
    const course = state.courses.courses.find((c) => c.id === courseId);
    if (!course) return null;
    const entry: Chapter = {
      id: body.id || `chapter-${Date.now()}`,
      title: (body.title ?? "Untitled Chapter").trim(),
      description: (body.description ?? "").trim(),
      sections: Array.isArray(body.sections) ? body.sections : [],
    };
    course.chapters.push(entry);
    course.updatedAt = new Date().toISOString();
    return entry;
  });

  if (!added) {
    return NextResponse.json({ error: "Course not found." }, { status: 404 });
  }
  return NextResponse.json({ chapter: added }, { status: 201 });
}
