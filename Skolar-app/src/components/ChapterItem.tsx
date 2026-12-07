import type { Chapter } from "../types/course";
import { useCourses } from "../context/CourseContext";
import SectionItem from "./SectionItem";

export default function ChapterItem({ courseId, chapter, index }: { courseId: string; chapter: Chapter; index: number }) {
  const { dispatch } = useCourses();
  function rename() {
    const title = window.prompt("Rename chapter:", chapter.title);
    if (title?.trim()) dispatch({ type: "RENAME_CHAPTER", payload: { courseId, chapterId: chapter.id, title } });
  }
  function addSection() {
    const title = window.prompt("Section name?");
    if (title?.trim()) dispatch({ type: "ADD_SECTION", payload: { courseId, chapterId: chapter.id, title } });
  }
  return (
    <article className="chapter-block">
      <div className="chapter-heading"><h3><span className="number-pill">{index + 1}</span>{chapter.title}</h3><div className="button-row"><button className="text-button" onClick={addSection}>+ Section</button><button className="text-button" onClick={rename}>Rename</button><button className="text-button danger" onClick={() => dispatch({ type: "DELETE_CHAPTER", payload: { courseId, chapterId: chapter.id } })}>Delete</button></div></div>
      {chapter.sections.length === 0 ? <p className="muted small">No sections yet.</p> : chapter.sections.map((section) => <SectionItem key={section.id} courseId={courseId} chapterId={chapter.id} section={section} />)}
    </article>
  );
}
