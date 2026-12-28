import { NextResponse } from "next/server";
import { findTopic, getServerStorage } from "@/lib/serverStorage";

export async function POST(
  request: Request,
  context: {
    params: Promise<{
      courseId: string;
      chapterId: string;
      sectionId: string;
      topicId: string;
    }>;
  },
) {
  const { courseId, chapterId, sectionId, topicId } = await context.params;
  const body = (await request.json().catch(() => ({}))) as {
    conceptIds?: string[];
  };
  const conceptIds = Array.isArray(body.conceptIds) ? body.conceptIds : [];

  const updated = getServerStorage().update((state) => {
    const course = state.courses.courses.find((c) => c.id === courseId);
    const topic = findTopic(course, chapterId, sectionId, topicId);
    if (!course || !topic) return null;
    topic.conceptIds = Array.from(
      new Set([...(topic.conceptIds ?? []), ...conceptIds]),
    );
    topic.updatedAt = new Date().toISOString();
    course.updatedAt = topic.updatedAt;
    return topic.conceptIds;
  });

  if (!updated) {
    return NextResponse.json({ error: "Topic not found." }, { status: 404 });
  }
  return NextResponse.json({ conceptIds: updated });
}
