import { useMemo, useState } from "react";
import { concepts } from "../data/concepts";
import { useCourses } from "../context/CourseContext";
import type { Course } from "../types/course";
import ConceptCard from "./ConceptCard";

export default function ConceptLibrary({ course }: { course: Course }) {
  const { selectedSectionId, dispatch } = useCourses();
  const [query, setQuery] = useState("");
  const target = course.chapters.flatMap((chapter) => chapter.sections).find((section) => section.id === selectedSectionId);
  const filtered = useMemo(() => concepts.filter((concept) => concept.title.toLowerCase().includes(query.toLowerCase())), [query]);
  const attachedIds = target?.conceptIds ?? [];
  const location = target && course.chapters.find((chapter) => chapter.sections.some((section) => section.id === target.id));
  return (
    <section className="panel library-panel">
      <span className="eyebrow">CONCEPT LIBRARY</span><h2>Concepts</h2>
      <p className="muted small">{target ? `Adding to: ${location?.title} / ${target.title}` : "Select a section in the curriculum to attach concepts."}</p>
      <input className="search-input" placeholder="Search concepts..." value={query} onChange={(e) => setQuery(e.target.value)} />
      <div className="concept-list">
        {filtered.map((concept) => <ConceptCard key={concept.id} concept={concept} attached={attachedIds.includes(concept.id)} onAdd={() => {
          if (!target) return;
          const chapter = course.chapters.find((item) => item.sections.some((section) => section.id === target.id));
          if (chapter) dispatch({ type: "ADD_CONCEPT", payload: { courseId: course.id, chapterId: chapter.id, sectionId: target.id, conceptId: concept.id } });
        }} />)}
        {filtered.length === 0 && <p className="empty-state">No matching concepts.</p>}
      </div>
    </section>
  );
}
