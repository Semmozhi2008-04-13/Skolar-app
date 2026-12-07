import { Link } from "react-router-dom";
import type { Course } from "../types/course";
import { getCourseSummary } from "../utils/courseSummary";

export default function CourseCard({ course, onDelete }: { course: Course; onDelete: (id: string) => void }) {
  const summary = getCourseSummary(course);
  return (
    <article className="course-card">
      <div className="card-topline"><span className="eyebrow">COURSE</span><button className="text-button danger" onClick={() => onDelete(course.id)}>Delete</button></div>
      <h2>{course.title}</h2>
      <p>{course.description || "No description added yet."}</p>
      <div className="stats-inline"><span>{summary.chapters} chapters</span><span>{summary.sections} sections</span><span>{summary.concepts} concepts</span></div>
      <Link className="primary-link" to={`/courses/${course.id}`}>Open course →</Link>
    </article>
  );
}
