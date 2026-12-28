import { NextResponse } from "next/server";
import { findChapter, getServerStorage } from "@/lib/serverStorage";
import type { Section } from "@/types/course";

export async function POST(
  request: Request,
  context: { params: Promise<{ courseId: string; chapterId: string }> },
) {
  const { courseId, chapterId } = await context.params;
  const body = (await request.json().catch(() => ({}))) as Partial<Section>;

  const added = getServerStorage().update((state) => {
    const course = state.courses.courses.find((c) => c.id === courseId);
    const chapter = findChapter(course, chapterId);
    if (!course || !chapter) return null;
    const entry: Section = {
      id: body.id || `section-${Date.now()}`,
      title: (body.title ?? "Untitled Section").trim(),
      description: (body.description ?? "").trim(),
      topics: Array.isArray(body.topics) ? body.topics : [],
      conceptIds: Array.isArray(body.conceptIds) ? body.conceptIds : [],
    };
    chapter.sections.push(entry);
    course.updatedAt = new Date().toISOString();
    return entry;
  });

  if (!added) {
    return NextResponse.json({ error: "Chapter not found." }, { status: 404 });
  }
  return NextResponse.json({ section: added }, { status: 201 });
}
