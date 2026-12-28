import { NextResponse } from "next/server";
import { arrayMove, findSection, getServerStorage } from "@/lib/serverStorage";

export async function PUT(
  request: Request,
  context: {
    params: Promise<{ courseId: string; chapterId: string; sectionId: string }>;
  },
) {
  const { courseId, chapterId, sectionId } = await context.params;
  const body = (await request.json().catch(() => ({}))) as {
    fromIndex?: number;
    toIndex?: number;
  };
  const { fromIndex = -1, toIndex = -1 } = body;

  const ok = getServerStorage().update((state) => {
    const course = state.courses.courses.find((c) => c.id === courseId);
    const section = findSection(course, chapterId, sectionId);
    if (!course || !section) return false;
    section.topics = arrayMove(section.topics, fromIndex, toIndex);
    course.updatedAt = new Date().toISOString();
    return true;
  });

  if (!ok) {
    return NextResponse.json({ error: "Section not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
