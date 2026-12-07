import type { Course } from "../types/course";
import { getCourseSummary } from "../utils/courseSummary";

export default function CourseSummary({ course }: { course: Course }) {
  const summary = getCourseSummary(course);
  return <section className="panel"><span className="eyebrow">OVERVIEW</span><h2>Course summary</h2><div className="summary-grid"><div><strong>{summary.chapters}</strong><span>Chapters</span></div><div><strong>{summary.sections}</strong><span>Sections</span></div><div><strong>{summary.concepts}</strong><span>Attached concepts</span></div></div></section>;
}
