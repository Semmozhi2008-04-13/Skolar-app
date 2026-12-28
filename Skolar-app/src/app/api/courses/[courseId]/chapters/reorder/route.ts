import { NextResponse } from "next/server";
import { arrayMove, getServerStorage } from "@/lib/serverStorage";

export async function PUT(
  request: Request,
  context: { params: Promise<{ courseId: string }> },
) {
  const { courseId } = await context.params;
  const body = (await request.json().catch(() => ({}))) as {
    fromIndex?: number;
    toIndex?: number;
  };
  const { fromIndex = -1, toIndex = -1 } = body;

  const ok = getServerStorage().update((state) => {
    const course = state.courses.courses.find((c) => c.id === courseId);
    if (!course) return false;
    course.chapters = arrayMove(course.chapters, fromIndex, toIndex);
    course.updatedAt = new Date().toISOString();
    return true;
  });

  if (!ok) {
    return NextResponse.json({ error: "Course not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
