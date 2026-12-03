import { useParams, Link } from "react-router-dom";
import { courses } from "../data/courses";

function CourseBuilderPage() {

  const { id } = useParams();

  const course = courses.find(
    (item) => item.id === id
  );

  if (!course) {
    return <h2>Course not found</h2>;
  }

  return (
    <div className="course-page">

      <Link to="/courses">
        ← Back to Courses
      </Link>

      <header className="page-header">
        <div>
          <h1>{course.title}</h1>
          <p>{course.description}</p>
        </div>
      </header>

      <h2>Curriculum</h2>

      {course.chapters.map((chapter) => (
        <div key={chapter.id} className="course-card">

          <h3>{chapter.title}</h3>

          {chapter.sections.map((section) => (
            <div key={section.id}>
              <p>{section.title}</p>
              <small>
                {section.conceptIds.length} concepts
              </small>
            </div>
          ))}

        </div>
      ))}

    </div>
  );
}

export default CourseBuilderPage;