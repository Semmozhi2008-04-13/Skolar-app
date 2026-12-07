import type { Course } from "../types/course";
import ChapterItem from "./ChapterItem";
import { useCourses } from "../context/CourseContext";

export default function CurriculumTree({ course }: { course: Course }) {
  const { dispatch } = useCourses();
  function addChapter() {
    const title = window.prompt("Chapter name?");
    if (title?.trim()) dispatch({ type: "ADD_CHAPTER", payload: { courseId: course.id, title } });
  }
  return (
    <section className="panel">
      <div className="section-heading"><div><span className="eyebrow">STRUCTURE</span><h2>Curriculum</h2></div><button onClick={addChapter}>+ Add chapter</button></div>
      {course.chapters.length === 0 ? <p className="empty-state">No chapters yet. Add your first chapter to begin.</p> :
        course.chapters.map((chapter, index) => <ChapterItem key={chapter.id} courseId={course.id} chapter={chapter} index={index} />)}
    </section>
  );
}
