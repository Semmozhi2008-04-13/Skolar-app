import { NextResponse } from "next/server";
import { findChapter, getServerStorage } from "@/lib/serverStorage";
import type { Chapter } from "@/types/course";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ courseId: string; chapterId: string }> },
) {
  const { courseId, chapterId } = await context.params;
  const changes = (await request.json().catch(() => ({}))) as Partial<Chapter>;

  const updated = getServerStorage().update((state) => {
    const course = state.courses.courses.find((c) => c.id === courseId);
    const chapter = findChapter(course, chapterId);
    if (!course || !chapter) return null;
    if (changes.title !== undefined && changes.title.trim()) {
      chapter.title = changes.title.trim();
    }
    if (changes.description !== undefined) {
      chapter.description = changes.description.trim();
    }
    course.updatedAt = new Date().toISOString();
    return chapter;
  });

  if (!updated) {
    return NextResponse.json({ error: "Chapter not found." }, { status: 404 });
  }
  return NextResponse.json({ chapter: updated });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ courseId: string; chapterId: string }> },
) {
  const { courseId, chapterId } = await context.params;
  getServerStorage().update((state) => {
    const course = state.courses.courses.find((c) => c.id === courseId);
    if (!course) return;
    course.chapters = course.chapters.filter((ch) => ch.id !== chapterId);
    course.updatedAt = new Date().toISOString();
  });
  return new NextResponse(null, { status: 204 });
}
