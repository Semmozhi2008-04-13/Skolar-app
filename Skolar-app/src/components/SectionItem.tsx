import type { Section } from "../types/course";
import { concepts } from "../data/concepts";
import { useCourses } from "../context/CourseContext";

export default function SectionItem({ courseId, chapterId, section }: { courseId: string; chapterId: string; section: Section }) {
  const { dispatch, selectedSectionId } = useCourses();
  const selected = selectedSectionId === section.id;
  const attached = section.conceptIds.map((id) => concepts.find((concept) => concept.id === id)).filter(Boolean);
  function rename() {
    const title = window.prompt("Rename section:", section.title);
    if (title?.trim()) dispatch({ type: "RENAME_SECTION", payload: { courseId, chapterId, sectionId: section.id, title } });
  }
  return (
    <div className={`section-row ${selected ? "selected" : ""}`}>
      <div className="section-main">
        <button className="section-select" onClick={() => dispatch({ type: "SELECT_SECTION", payload: { sectionId: selected ? null : section.id } })}>{section.title}<span>{attached.length} concepts</span></button>
        <div className="button-row"><button className="text-button" onClick={rename}>Rename</button><button className="text-button danger" onClick={() => dispatch({ type: "DELETE_SECTION", payload: { courseId, chapterId, sectionId: section.id } })}>Delete</button></div>
      </div>
      {attached.length > 0 && <div className="attached-list">{attached.map((concept) => concept && <span className="concept-chip" key={concept.id}>{concept.title}<button aria-label={`Remove ${concept.title}`} onClick={() => dispatch({ type: "REMOVE_CONCEPT", payload: { courseId, chapterId, sectionId: section.id, conceptId: concept.id } })}>×</button></span>)}</div>}
      {selected && <p className="muted small">Choose concepts from the library to attach them to this section.</p>}
    </div>
  );
}
