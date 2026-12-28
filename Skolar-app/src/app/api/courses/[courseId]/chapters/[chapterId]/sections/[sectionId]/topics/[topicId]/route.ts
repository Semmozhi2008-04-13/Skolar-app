import { NextResponse } from "next/server";
import { findSection, findTopic, getServerStorage } from "@/lib/serverStorage";
import type { Topic } from "@/types/course";

export async function PATCH(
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
  const changes = (await request.json().catch(() => ({}))) as Partial<Topic>;

  const updated = getServerStorage().update((state) => {
    const course = state.courses.courses.find((c) => c.id === courseId);
    const topic = findTopic(course, chapterId, sectionId, topicId);
    if (!course || !topic) return null;
    if (changes.title !== undefined && changes.title.trim()) {
      topic.title = changes.title.trim();
    }
    if (changes.content !== undefined) {
      topic.content = changes.content;
    }
    topic.updatedAt = changes.updatedAt ?? new Date().toISOString();
    course.updatedAt = topic.updatedAt;
    return topic;
  });

  if (!updated) {
    return NextResponse.json({ error: "Topic not found." }, { status: 404 });
  }
  return NextResponse.json({ topic: updated });
}

export async function DELETE(
  _request: Request,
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
  getServerStorage().update((state) => {
    const course = state.courses.courses.find((c) => c.id === courseId);
    const section = findSection(course, chapterId, sectionId);
    if (!course || !section) return;
    section.topics = section.topics.filter((t) => t.id !== topicId);
    course.updatedAt = new Date().toISOString();
  });
  return new NextResponse(null, { status: 204 });
}
