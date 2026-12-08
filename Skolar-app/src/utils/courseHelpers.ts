import type {
  Chapter,
  Course,
  CourseLevel,
  Section,
  Topic,
} from "../types/course";
import type { LearningProgress } from "../types/progress";

export const COURSE_LEVELS: readonly CourseLevel[] = [
  "Beginner",
  "Medium",
  "Advanced",
] as const;

export const COURSE_LEVEL_COLORS: Record<CourseLevel, string> = {
  Beginner: "green",
  Medium: "orange",
  Advanced: "purple",
};

export const COURSE_PALETTE = [
  { label: "Royal Blue", value: "#4263eb" },
  { label: "Emerald", value: "#0f9d8a" },
  { label: "Violet", value: "#7c3aed" },
  { label: "Amber", value: "#d97706" },
  { label: "Sky", value: "#0284c7" },
  { label: "Rose", value: "#e11d48" },
] as const;

export const COURSE_CATEGORIES = [
  "Frontend Development",
  "Backend Engineering",
  "Computer Science",
  "Database & Data",
  "UI/UX Design",
  "DevOps & Tools",
  "General",
] as const;

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function estimateReadingMinutes(text: string): number {
  const words = countWords(text);
  if (words === 0) return 0;
  return Math.max(1, Math.ceil(words / 180));
}

export function arrayMove<T>(
  items: T[],
  fromIndex: number,
  toIndex: number,
): T[] {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= items.length ||
    toIndex >= items.length ||
    fromIndex === toIndex
  ) {
    return items;
  }

  const next = [...items];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

export interface WorkspaceStats {
  totalCourses: number;
  publishedCourses: number;
  draftCourses: number;
  totalChapters: number;
  totalSections: number;
  totalTopics: number;
  levelCounts: Record<CourseLevel, number>;
}

export function getWorkspaceStats(courses: Course[]): WorkspaceStats {
  let publishedCourses = 0;
  let draftCourses = 0;
  let totalChapters = 0;
  let totalSections = 0;
  let totalTopics = 0;
  const levelCounts: Record<CourseLevel, number> = {
    Beginner: 0,
    Medium: 0,
    Advanced: 0,
  };

  for (const course of courses) {
    const level: CourseLevel = COURSE_LEVELS.includes(course.level)
      ? course.level
      : "Beginner";
    levelCounts[level] += 1;

    if (course.status === "published") {
      publishedCourses += 1;
    } else {
      draftCourses += 1;
    }

    totalChapters += course.chapters.length;
    for (const chapter of course.chapters) {
      totalSections += chapter.sections.length;
      for (const section of chapter.sections) {
        totalTopics += section.topics.length;
      }
    }
  }

  return {
    totalCourses: courses.length,
    publishedCourses,
    draftCourses,
    totalChapters,
    totalSections,
    totalTopics,
    levelCounts,
  };
}

export interface CourseStats {
  chaptersCount: number;
  sectionsCount: number;
  topicsCount: number;
  topicsWithContentCount: number;
  attachedConceptsCount: number;
  uniqueAttachedConceptsCount: number;
  totalWords: number;
  completionPercentage: number;
}

export function getCourseStats(
  course: Course,
  validConceptIds?: Set<string>,
): CourseStats {
  let sectionsCount = 0;
  let topicsCount = 0;
  let topicsWithContentCount = 0;
  let attachedConceptsCount = 0;
  let totalWords = 0;
  const uniqueConcepts = new Set<string>();

  for (const chapter of course.chapters) {
    sectionsCount += chapter.sections.length;
    for (const section of chapter.sections) {
      const sectionConceptIds = (section.conceptIds ?? []).filter((id) =>
        validConceptIds ? validConceptIds.has(id) : true,
      );
      for (const id of sectionConceptIds) {
        uniqueConcepts.add(id);
      }

      topicsCount += section.topics.length;
      for (const topic of section.topics) {
        const topicConceptIds = (topic.conceptIds ?? []).filter((id) =>
          validConceptIds ? validConceptIds.has(id) : true,
        );
        attachedConceptsCount += topicConceptIds.length;
        for (const id of topicConceptIds) {
          uniqueConcepts.add(id);
        }

        const words = countWords(topic.content);
        totalWords += words;
        if (words > 0) {
          topicsWithContentCount += 1;
        }
      }
    }
  }

  const completionPercentage =
    topicsCount > 0
      ? Math.round((topicsWithContentCount / topicsCount) * 100)
      : 0;

  return {
    chaptersCount: course.chapters.length,
    sectionsCount,
    topicsCount,
    topicsWithContentCount,
    attachedConceptsCount,
    uniqueAttachedConceptsCount: uniqueConcepts.size,
    totalWords,
    completionPercentage,
  };
}

export interface FlattenedTopic {
  chapter: Chapter;
  section: Section;
  topic: Topic;
  index: number;
}

export function flattenCourseTopics(course: Course): FlattenedTopic[] {
  const result: FlattenedTopic[] = [];
  for (const chapter of course.chapters) {
    for (const section of chapter.sections) {
      for (const topic of section.topics) {
        result.push({
          chapter,
          section,
          topic,
          index: result.length,
        });
      }
    }
  }
  return result;
}

export interface StudyProgressSummary {
  completedCount: number;
  totalTopics: number;
  percentage: number;
  isCourseCompleted: boolean;
  hasStarted: boolean;
  lastStudiedTopicId: string | null;
}

export function getStudyProgressSummary(
  course: Course,
  progress?: LearningProgress,
): StudyProgressSummary {
  const flatTopics = flattenCourseTopics(course);
  const validTopicIds = new Set(flatTopics.map((entry) => entry.topic.id));

  const completedIds = (progress?.completedTopicIds ?? []).filter((id) =>
    validTopicIds.has(id),
  );
  const completedCount = completedIds.length;
  const totalTopics = flatTopics.length;
  const percentage =
    totalTopics > 0 ? Math.round((completedCount / totalTopics) * 100) : 0;

  const lastStudiedTopicId =
    progress?.lastStudiedTopicId &&
    validTopicIds.has(progress.lastStudiedTopicId)
      ? progress.lastStudiedTopicId
      : null;

  return {
    completedCount,
    totalTopics,
    percentage,
    isCourseCompleted: totalTopics > 0 && completedCount === totalTopics,
    hasStarted: completedCount > 0 || lastStudiedTopicId !== null,
    lastStudiedTopicId,
  };
}

export function findChapter(
  course: Course,
  chapterId: string,
): Chapter | undefined {
  return course.chapters.find((chapter) => chapter.id === chapterId);
}

export function findSection(
  course: Course,
  chapterId: string,
  sectionId: string,
): Section | undefined {
  return findChapter(course, chapterId)?.sections.find(
    (section) => section.id === sectionId,
  );
}

export function findTopic(
  course: Course,
  chapterId: string,
  sectionId: string,
  topicId: string,
): Topic | undefined {
  return findSection(course, chapterId, sectionId)?.topics.find(
    (topic) => topic.id === topicId,
  );
}
