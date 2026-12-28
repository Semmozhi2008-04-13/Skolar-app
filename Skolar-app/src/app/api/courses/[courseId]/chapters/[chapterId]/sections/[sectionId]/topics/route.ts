import { NextResponse } from "next/server";
import { findSection, getServerStorage } from "@/lib/serverStorage";
import type { Topic } from "@/types/course";

export async function POST(
  request: Request,
  context: {
    params: Promise<{ courseId: string; chapterId: string; sectionId: string }>;
  },
) {
  const { courseId, chapterId, sectionId } = await context.params;
  const body = (await request.json().catch(() => ({}))) as Partial<Topic>;
  const now = new Date().toISOString();

  const added = getServerStorage().update((state) => {
    const course = state.courses.courses.find((c) => c.id === courseId);
    const section = findSection(course, chapterId, sectionId);
    if (!course || !section) return null;
    const entry: Topic = {
      id: body.id || `topic-${Date.now()}`,
      title: (body.title ?? "Untitled Topic").trim(),
      content: body.content ?? "",
      conceptIds: Array.isArray(body.conceptIds) ? body.conceptIds : [],
      createdAt: body.createdAt ?? now,
      updatedAt: body.updatedAt ?? now,
    };
    section.topics.push(entry);
    course.updatedAt = now;
    return entry;
  });

  if (!added) {
    return NextResponse.json({ error: "Section not found." }, { status: 404 });
  }
  return NextResponse.json({ topic: added }, { status: 201 });
}
