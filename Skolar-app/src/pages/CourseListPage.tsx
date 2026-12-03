import { courses } from "../data/courses";
import CourseCard from "../components/coursecard";

function CourseListPage() {
  return (
    <div className="course-page">
      <header className="page-header">
        <div>
          <h1>My Courses</h1>
          <p>Manage and organize your learning content.</p>
        </div>

        <button className="create-button">
          + Create Course
        </button>
      </header>

      <div className="course-grid">
        {courses.map((course) => (
          <CourseCard key={course.id} course={course} />
        ))}
      </div>
    </div>
  );
}

export default CourseListPage;