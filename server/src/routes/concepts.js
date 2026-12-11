import express from "express";

export function createConceptsRouter(storage) {
  const router = express.Router();

  router.get("/", (_req, res) => {
    res.json({ concepts: storage.getState().concepts.concepts });
  });

  router.post("/", (req, res) => {
    const body = req.body ?? {};
    if (!body.title || typeof body.title !== "string" || !body.title.trim()) {
      return res.status(400).json({ error: "Concept title is required." });
    }
    const now = new Date().toISOString();
    const concept = {
      id: body.id || `concept-${Date.now()}`,
      title: body.title.trim(),
      description: (body.description ?? "").trim(),
      explanation: body.explanation ?? body.content ?? "",
      content: body.content ?? body.explanation ?? "",
      examples: Array.isArray(body.examples) ? body.examples : [],
      keyPoints: Array.isArray(body.keyPoints) ? body.keyPoints : [],
      category: body.category ?? "Programming",
      tags: Array.isArray(body.tags) ? body.tags : [],
      createdAt: body.createdAt ?? now,
      updatedAt: body.updatedAt ?? now,
    };

    storage.update((state) => {
      const idx = state.concepts.concepts.findIndex((c) => c.id === concept.id);
      if (idx >= 0) {
        state.concepts.concepts[idx] = concept;
      } else {
        state.concepts.concepts.unshift(concept);
      }
    });

    return res.status(201).json({ concept });
  });

  router.put("/", (req, res) => {
    const concepts = req.body?.concepts;
    if (!Array.isArray(concepts)) {
      return res.status(400).json({ error: "concepts array is required." });
    }
    storage.update((state) => {
      state.concepts.concepts = concepts;
    });
    return res.json({ concepts });
  });

  router.patch("/:conceptId", (req, res) => {
    const { conceptId } = req.params;
    const changes = req.body ?? {};
    const updated = storage.update((state) => {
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
      return res.status(404).json({ error: "Concept not found." });
    }
    return res.json({ concept: updated });
  });

  router.delete("/:conceptId", (req, res) => {
    const { conceptId } = req.params;
    storage.update((state) => {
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
    return res.status(204).send();
  });

  return router;
}
