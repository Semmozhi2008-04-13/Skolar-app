import { NextResponse } from "next/server";
import { getServerStorage } from "@/lib/serverStorage";
import type { Concept } from "@/types/concept";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    concepts: getServerStorage().getState().concepts.concepts,
  });
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as Partial<Concept>;
  if (!body.title || typeof body.title !== "string" || !body.title.trim()) {
    return NextResponse.json(
      { error: "Concept title is required." },
      { status: 400 },
    );
  }

  const now = new Date().toISOString();
  const explanation = body.explanation ?? body.content ?? "";
  const concept: Concept = {
    id: body.id || `concept-${Date.now()}`,
    title: body.title.trim(),
    description: (body.description ?? "").trim(),
    explanation,
    content: body.content ?? explanation,
    examples: Array.isArray(body.examples) ? body.examples : [],
    keyPoints: Array.isArray(body.keyPoints) ? body.keyPoints : [],
    category: body.category ?? "Programming",
    tags: Array.isArray(body.tags) ? body.tags : [],
    createdAt: body.createdAt ?? now,
    updatedAt: body.updatedAt ?? now,
  };

  getServerStorage().update((state) => {
    const idx = state.concepts.concepts.findIndex((c) => c.id === concept.id);
    if (idx >= 0) {
      state.concepts.concepts[idx] = concept;
    } else {
      state.concepts.concepts.unshift(concept);
    }
  });

  return NextResponse.json({ concept }, { status: 201 });
}

export async function PUT(request: Request) {
  const body = (await request.json().catch(() => ({}))) as {
    concepts?: Concept[];
  };
  if (!Array.isArray(body.concepts)) {
    return NextResponse.json(
      { error: "concepts array is required." },
      { status: 400 },
    );
  }
  const concepts = body.concepts;
  getServerStorage().update((state) => {
    state.concepts.concepts = concepts;
  });
  return NextResponse.json({ concepts });
}
