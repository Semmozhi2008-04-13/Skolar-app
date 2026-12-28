import { NextResponse } from "next/server";
import { arrayMove, findTopic, getServerStorage } from "@/lib/serverStorage";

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
    fromIndex?: number;
    toIndex?: number;
  };
  const { fromIndex = -1, toIndex = -1 } = body;

  const updated = getServerStorage().update((state) => {
    const course = state.courses.courses.find((c) => c.id === courseId);
    const topic = findTopic(course, chapterId, sectionId, topicId);
    if (!course || !topic) return null;
    topic.conceptIds = arrayMove(topic.conceptIds ?? [], fromIndex, toIndex);
    topic.updatedAt = new Date().toISOString();
    course.updatedAt = topic.updatedAt;
    return topic.conceptIds;
  });

  if (!updated) {
    return NextResponse.json({ error: "Topic not found." }, { status: 404 });
  }
  return NextResponse.json({ conceptIds: updated });
}
