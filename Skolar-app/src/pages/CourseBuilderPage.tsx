import { Link, useParams } from "react-router-dom";
import { useCourses } from "../context/CourseContext";
import Header from "../components/Header";
import CourseHeader from "../components/CourseHeader";
import CurriculumTree from "../components/CurriculumTree";
import ConceptLibrary from "../components/ConceptLibrary";
import CourseSummary from "../components/CourseSummary";

export default function CourseBuilderPage() {
  const { id } = useParams<{ id: string }>();
  const { courses, dispatch } = useCourses();
  const course = courses.find((item) => item.id === id);

  if (!course) return <><Header /><main className="page-shell"><h1>Course not found</h1><Link to="/courses">← Back to courses</Link></main></>;

  return (
    <>
      <Header />
      <main className="page-shell">
        <Link className="back-link" to="/courses">← Back to courses</Link>
        <CourseHeader course={course} onSave={(title, description) => dispatch({ type: "UPDATE_COURSE", payload: { courseId: course.id, title, description } })} />
        <div className="builder-layout">
          <div className="builder-main"><CurriculumTree course={course} /><CourseSummary course={course} /></div>
          <aside><ConceptLibrary course={course} /></aside>
        </div>
      </main>
    </>
  );
}
