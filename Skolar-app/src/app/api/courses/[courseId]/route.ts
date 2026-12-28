import { NextResponse } from "next/server";
import { VALID_LEVELS, getServerStorage } from "@/lib/serverStorage";
import type { Course } from "@/types/course";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ courseId: string }> },
) {
  const { courseId } = await context.params;
  const course = getServerStorage()
    .getState()
    .courses.courses.find((c) => c.id === courseId);
  if (!course) {
    return NextResponse.json({ error: "Course not found." }, { status: 404 });
  }
  return NextResponse.json({ course });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ courseId: string }> },
) {
  const { courseId } = await context.params;
  const changes = (await request.json().catch(() => ({}))) as Partial<Course>;

  const updated = getServerStorage().update((state) => {
    const course = state.courses.courses.find((c) => c.id === courseId);
    if (!course) return null;

    if (changes.title !== undefined) course.title = changes.title.trim();
    if (changes.description !== undefined) {
      course.description = changes.description.trim();
    }
    if (changes.category !== undefined) {
      course.category = changes.category.trim() || "General";
    }
    if (changes.level !== undefined && VALID_LEVELS.includes(changes.level)) {
      course.level = changes.level;
    }
    if (changes.color !== undefined) course.color = changes.color;
    if (changes.coverImage !== undefined) {
      course.coverImage = changes.coverImage?.trim() || undefined;
    }
    if (changes.status !== undefined) course.status = changes.status;
    if (changes.publishedAt !== undefined) {
      course.publishedAt = changes.publishedAt;
    }
    course.updatedAt = changes.updatedAt ?? new Date().toISOString();
    return course;
  });

  if (!updated) {
    return NextResponse.json({ error: "Course not found." }, { status: 404 });
  }
  return NextResponse.json({ course: updated });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ courseId: string }> },
) {
  const { courseId } = await context.params;
  getServerStorage().update((state) => {
    state.courses.courses = state.courses.courses.filter(
      (c) => c.id !== courseId,
    );
    state.progress.records = state.progress.records.filter(
      (r) => r.courseId !== courseId,
    );
  });
  return new NextResponse(null, { status: 204 });
}
