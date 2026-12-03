import type { Course } from "../types/course";

type CourseCardProps = {
  course: Course;
};

function CourseCard({ course }: CourseCardProps) {
  const chapterCount = course.chapters.length;

  const sectionCount = course.chapters.reduce(
    (total, chapter) => total + chapter.sections.length,
    0
  );

  return (
    <div className="course-card">
      <h2>{course.title}</h2>

      <p>{course.description}</p>

      <div className="course-stats">
        <span>{chapterCount} Chapters</span>
        <span>{sectionCount} Sections</span>
      </div>

      <button>Open Course</button>
    </div>
  );
}

export default CourseCard;