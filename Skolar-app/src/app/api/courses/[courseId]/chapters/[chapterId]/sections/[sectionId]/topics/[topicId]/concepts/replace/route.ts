import { NextResponse } from "next/server";
import { findTopic, getServerStorage } from "@/lib/serverStorage";

export async function PUT(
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
    oldConceptId?: string;
    newConceptId?: string;
  };
  const { oldConceptId, newConceptId = "" } = body;

  const updated = getServerStorage().update((state) => {
    const course = state.courses.courses.find((c) => c.id === courseId);
    const topic = findTopic(course, chapterId, sectionId, topicId);
    if (!course || !topic) return null;
    const nextIds = (topic.conceptIds ?? []).map((id) =>
      id === oldConceptId ? newConceptId : id,
    );
    topic.conceptIds = Array.from(new Set(nextIds)).filter(Boolean);
    topic.updatedAt = new Date().toISOString();
    course.updatedAt = topic.updatedAt;
    return topic.conceptIds;
  });

  if (!updated) {
    return NextResponse.json({ error: "Topic not found." }, { status: 404 });
  }
  return NextResponse.json({ conceptIds: updated });
}
