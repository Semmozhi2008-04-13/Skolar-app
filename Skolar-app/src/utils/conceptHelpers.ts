import type { Concept, ConceptCategory } from "../types/concept";
import type { Course } from "../types/course";

export const CONCEPT_CATEGORIES: readonly ConceptCategory[] = [
  "Programming",
  "Frontend",
  "Backend",
  "Database",
  "Computer Science",
  "Tools",
  "Other",
] as const;

export const CONCEPT_CATEGORY_COLORS: Record<ConceptCategory, string> = {
  Programming: "blue",
  Frontend: "cyan",
  Backend: "purple",
  Database: "green",
  "Computer Science": "orange",
  Tools: "teal",
  Other: "gray",
};

export function parseTagsInput(raw: string): string[] {
  const seen = new Set<string>();
  const tags: string[] = [];

  for (const part of raw.split(",")) {
    const cleaned = part.trim();
    if (!cleaned) continue;
    const normalized = cleaned.toLowerCase();
    if (!seen.has(normalized)) {
      seen.add(normalized);
      tags.push(cleaned);
    }
  }

  return tags;
}

export function filterConcepts(
  concepts: Concept[],
  query: string,
  category: ConceptCategory | "All",
): Concept[] {
  const normalizedQuery = query.trim().toLowerCase();

  return concepts.filter((concept) => {
    const matchesCategory =
      category === "All" || concept.category === category;

    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;

    const searchable = [
      concept.title,
      concept.description,
      concept.explanation,
      concept.category,
      ...concept.examples,
      ...concept.keyPoints,
      ...concept.tags,
    ]
      .join(" ")
      .toLowerCase();

    return searchable.includes(normalizedQuery);
  });
}

export function getConceptUsageCount(
  courses: Course[],
  conceptId: string,
): number {
  let count = 0;
  for (const course of courses) {
    for (const chapter of course.chapters) {
      for (const section of chapter.sections) {
        if ((section.conceptIds ?? []).includes(conceptId)) {
          count += 1;
        }
        for (const topic of section.topics) {
          if ((topic.conceptIds ?? []).includes(conceptId)) {
            count += 1;
          }
        }
      }
    }
  }
  return count;
}
