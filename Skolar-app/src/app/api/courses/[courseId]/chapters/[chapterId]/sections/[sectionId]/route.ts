import { NextResponse } from "next/server";
import { findChapter, findSection, getServerStorage } from "@/lib/serverStorage";
import type { Section } from "@/types/course";

export async function PATCH(
  request: Request,
  context: {
    params: Promise<{ courseId: string; chapterId: string; sectionId: string }>;
  },
) {
  const { courseId, chapterId, sectionId } = await context.params;
  const changes = (await request.json().catch(() => ({}))) as Partial<Section>;

  const updated = getServerStorage().update((state) => {
    const course = state.courses.courses.find((c) => c.id === courseId);
    const section = findSection(course, chapterId, sectionId);
    if (!course || !section) return null;
    if (changes.title !== undefined && changes.title.trim()) {
      section.title = changes.title.trim();
    }
    if (changes.description !== undefined) {
      section.description = changes.description.trim();
    }
    course.updatedAt = new Date().toISOString();
    return section;
  });

  if (!updated) {
    return NextResponse.json({ error: "Section not found." }, { status: 404 });
  }
  return NextResponse.json({ section: updated });
}

export async function DELETE(
  _request: Request,
  context: {
    params: Promise<{ courseId: string; chapterId: string; sectionId: string }>;
  },
) {
  const { courseId, chapterId, sectionId } = await context.params;
  getServerStorage().update((state) => {
    const course = state.courses.courses.find((c) => c.id === courseId);
    const chapter = findChapter(course, chapterId);
    if (!course || !chapter) return;
    chapter.sections = chapter.sections.filter((sec) => sec.id !== sectionId);
    course.updatedAt = new Date().toISOString();
  });
  return new NextResponse(null, { status: 204 });
}
