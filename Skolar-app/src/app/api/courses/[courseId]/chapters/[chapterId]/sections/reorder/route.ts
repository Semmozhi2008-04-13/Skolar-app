import { NextResponse } from "next/server";
import { arrayMove, findChapter, getServerStorage } from "@/lib/serverStorage";

export async function PUT(
  request: Request,
  context: { params: Promise<{ courseId: string; chapterId: string }> },
) {
  const { courseId, chapterId } = await context.params;
  const body = (await request.json().catch(() => ({}))) as {
    fromIndex?: number;
    toIndex?: number;
  };
  const { fromIndex = -1, toIndex = -1 } = body;

  const ok = getServerStorage().update((state) => {
    const course = state.courses.courses.find((c) => c.id === courseId);
    const chapter = findChapter(course, chapterId);
    if (!course || !chapter) return false;
    chapter.sections = arrayMove(chapter.sections, fromIndex, toIndex);
    course.updatedAt = new Date().toISOString();
    return true;
  });

  if (!ok) {
    return NextResponse.json({ error: "Chapter not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
