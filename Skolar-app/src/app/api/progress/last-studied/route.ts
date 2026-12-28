import { NextResponse } from "next/server";
import { findOrCreateProgressRecord, getServerStorage } from "@/lib/serverStorage";

export async function PUT(request: Request) {
  const body = (await request.json().catch(() => ({}))) as {
    learnerId?: string;
    courseId?: string;
    topicId?: string;
  };
  const { learnerId, courseId, topicId } = body;
  if (!learnerId || !courseId || !topicId) {
    return NextResponse.json(
      { error: "learnerId, courseId, and topicId are required." },
      { status: 400 },
    );
  }

  const record = getServerStorage().update((state) => {
    const entry = findOrCreateProgressRecord(
      state.progress.records,
      learnerId,
      courseId,
    );
    entry.lastStudiedTopicId = topicId;
    entry.updatedAt = new Date().toISOString();
    return entry;
  });

  return NextResponse.json({ record });
}
