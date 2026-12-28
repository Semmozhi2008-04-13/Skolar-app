import { NextResponse } from "next/server";
import { findTopic, getServerStorage } from "@/lib/serverStorage";

export async function DELETE(
  _request: Request,
  context: {
    params: Promise<{
      courseId: string;
      chapterId: string;
      sectionId: string;
      topicId: string;
      conceptId: string;
    }>;
  },
) {
  const { courseId, chapterId, sectionId, topicId, conceptId } =
    await context.params;

  getServerStorage().update((state) => {
    const course = state.courses.courses.find((c) => c.id === courseId);
    const topic = findTopic(course, chapterId, sectionId, topicId);
    if (!course || !topic) return;
    topic.conceptIds = (topic.conceptIds ?? []).filter(
      (id) => id !== conceptId,
    );
    topic.updatedAt = new Date().toISOString();
    course.updatedAt = topic.updatedAt;
  });
  return new NextResponse(null, { status: 204 });
}
