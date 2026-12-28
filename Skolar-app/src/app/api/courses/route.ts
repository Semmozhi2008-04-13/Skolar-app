import { NextResponse } from "next/server";
import { VALID_LEVELS, getServerStorage } from "@/lib/serverStorage";
import type { Course } from "@/types/course";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    courses: getServerStorage().getState().courses.courses,
  });
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as Partial<Course>;
  if (!body.title || typeof body.title !== "string" || !body.title.trim()) {
    return NextResponse.json(
      { error: "Course title is required." },
      { status: 400 },
    );
  }

  const level =
    body.level && VALID_LEVELS.includes(body.level) ? body.level : "Beginner";
  const now = new Date().toISOString();
  const course: Course = {
    id: body.id || `course-${Date.now()}`,
    title: body.title.trim(),
    description: (body.description ?? "").trim(),
    category: (body.category ?? "General").trim() || "General",
    level,
    color: body.color ?? "#4263eb",
    coverImage: body.coverImage?.trim() || undefined,
    creatorId: body.creatorId ?? "user-creator-1",
    creatorName: body.creatorName ?? "Alex Morgan",
    status: body.status === "published" ? "published" : "draft",
    createdAt: body.createdAt ?? now,
    updatedAt: body.updatedAt ?? now,
    publishedAt: body.publishedAt,
    chapters: Array.isArray(body.chapters) ? body.chapters : [],
  };

  getServerStorage().update((state) => {
    const idx = state.courses.courses.findIndex((c) => c.id === course.id);
    if (idx >= 0) {
      state.courses.courses[idx] = course;
    } else {
      state.courses.courses.unshift(course);
    }
  });

  return NextResponse.json({ course }, { status: 201 });
}
