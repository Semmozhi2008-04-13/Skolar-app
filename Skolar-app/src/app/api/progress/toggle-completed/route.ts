import { NextResponse } from "next/server";
import { findOrCreateProgressRecord, getServerStorage } from "@/lib/serverStorage";

export async function PUT(request: Request) {
  const body = (await request.json().catch(() => ({}))) as {
    learnerId?: string;
    courseId?: string;
    topicId?: string;
    completed?: boolean;
  };
  const { learnerId, courseId, topicId, completed } = body;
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
    const set = new Set(entry.completedTopicIds);
    const shouldComplete = completed ?? !set.has(topicId);
    if (shouldComplete) {
      set.add(topicId);
    } else {
      set.delete(topicId);
    }
    entry.completedTopicIds = Array.from(set);
    entry.lastStudiedTopicId = topicId;
    entry.updatedAt = new Date().toISOString();
    return entry;
  });

  return NextResponse.json({ record });
}
