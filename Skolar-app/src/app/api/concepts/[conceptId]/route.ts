import { NextResponse } from "next/server";
import { getServerStorage } from "@/lib/serverStorage";
import type { Concept } from "@/types/concept";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ conceptId: string }> },
) {
  const { conceptId } = await context.params;
  const changes = (await request.json().catch(() => ({}))) as Partial<Concept>;

  const updated = getServerStorage().update((state) => {
    const concept = state.concepts.concepts.find((c) => c.id === conceptId);
    if (!concept) return null;
    if (changes.title !== undefined) concept.title = changes.title.trim();
    if (changes.description !== undefined) {
      concept.description = changes.description.trim();
    }
    if (changes.explanation !== undefined) {
      concept.explanation = changes.explanation;
      concept.content = changes.explanation;
    }
    if (changes.content !== undefined && changes.explanation === undefined) {
      concept.content = changes.content;
      concept.explanation = changes.content;
    }
    if (Array.isArray(changes.examples)) concept.examples = changes.examples;
    if (Array.isArray(changes.keyPoints)) concept.keyPoints = changes.keyPoints;
    if (changes.category !== undefined) concept.category = changes.category;
    if (Array.isArray(changes.tags)) concept.tags = changes.tags;
    concept.updatedAt = new Date().toISOString();
    return concept;
  });

  if (!updated) {
    return NextResponse.json({ error: "Concept not found." }, { status: 404 });
  }
  return NextResponse.json({ concept: updated });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ conceptId: string }> },
) {
  const { conceptId } = await context.params;
  getServerStorage().update((state) => {
    state.concepts.concepts = state.concepts.concepts.filter(
      (c) => c.id !== conceptId,
    );
    for (const course of state.courses.courses) {
      for (const ch of course.chapters ?? []) {
        for (const sec of ch.sections ?? []) {
          if (Array.isArray(sec.conceptIds)) {
            sec.conceptIds = sec.conceptIds.filter((id) => id !== conceptId);
          }
          for (const top of sec.topics ?? []) {
            if (Array.isArray(top.conceptIds)) {
              top.conceptIds = top.conceptIds.filter((id) => id !== conceptId);
            }
          }
        }
      }
    }
  });
  return new NextResponse(null, { status: 204 });
}
