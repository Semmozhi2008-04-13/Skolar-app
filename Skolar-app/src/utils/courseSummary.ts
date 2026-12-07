import type { Course } from "../types/course";

export function getCourseSummary(course: Course) {
  const chapters = course.chapters.length;
  const sections = course.chapters.reduce((total, chapter) => total + chapter.sections.length, 0);
  const concepts = course.chapters.reduce(
    (total, chapter) =>
      total + chapter.sections.reduce((sectionTotal, section) => sectionTotal + section.conceptIds.length, 0),
    0
  );
  return { chapters, sections, concepts };
}
