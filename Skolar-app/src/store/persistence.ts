import { DEMO_PROFILES } from "../features/auth/authSlice";
import type { AuthState } from "../types/auth";
import type { Concept, ConceptState } from "../types/concept";
import type {
  Chapter,
  Course,
  CourseLevel,
  CourseState,
  CourseStatus,
  Section,
  Topic,
} from "../types/course";
import type { LearningProgress, ProgressState } from "../types/progress";
import { CONCEPT_CATEGORIES } from "../utils/conceptHelpers";
import { COURSE_LEVELS } from "../utils/courseHelpers";

export const STORAGE_KEY = "skolar-app-state";
const LEGACY_COURSES_KEY = "skolar-courses";

export interface PersistedAppState {
  auth?: AuthState;
  courses?: CourseState;
  concepts?: ConceptState;
  progress?: ProgressState;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function sanitizeStringArray(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return Array.from(
    new Set(
      raw
        .filter((item): item is string => typeof item === "string")
        .map((item) => item.trim())
        .filter(Boolean),
    ),
  );
}

function sanitizeTopic(raw: unknown): Topic | null {
  if (
    !isRecord(raw) ||
    typeof raw.id !== "string" ||
    typeof raw.title !== "string"
  ) {
    return null;
  }

  return {
    id: raw.id,
    title: raw.title,
    content: typeof raw.content === "string" ? raw.content : "",
    conceptIds: sanitizeStringArray(raw.conceptIds),
    createdAt: typeof raw.createdAt === "string" ? raw.createdAt : undefined,
    updatedAt: typeof raw.updatedAt === "string" ? raw.updatedAt : undefined,
  };
}

function sanitizeSection(raw: unknown): Section | null {
  if (
    !isRecord(raw) ||
    typeof raw.id !== "string" ||
    typeof raw.title !== "string"
  ) {
    return null;
  }

  const topics = Array.isArray(raw.topics)
    ? raw.topics.map(sanitizeTopic).filter((t): t is Topic => t !== null)
    : [];

  const legacySectionConceptIds = sanitizeStringArray(raw.conceptIds);
  if (legacySectionConceptIds.length > 0 && topics.length > 0) {
    const firstTopic = topics[0];
    if (firstTopic.conceptIds.length === 0) {
      firstTopic.conceptIds = legacySectionConceptIds;
    }
  }

  return {
    id: raw.id,
    title: raw.title,
    description: typeof raw.description === "string" ? raw.description : "",
    topics,
    conceptIds: legacySectionConceptIds,
  };
}

function sanitizeChapter(raw: unknown): Chapter | null {
  if (
    !isRecord(raw) ||
    typeof raw.id !== "string" ||
    typeof raw.title !== "string"
  ) {
    return null;
  }

  const sections = Array.isArray(raw.sections)
    ? raw.sections
        .map(sanitizeSection)
        .filter((s): s is Section => s !== null)
    : [];

  return {
    id: raw.id,
    title: raw.title,
    description: typeof raw.description === "string" ? raw.description : "",
    sections,
  };
}

function sanitizeCourse(
  raw: unknown,
  migratedProgressRecords: LearningProgress[],
): Course | null {
  if (
    !isRecord(raw) ||
    typeof raw.id !== "string" ||
    typeof raw.title !== "string"
  ) {
    return null;
  }

  const chapters = Array.isArray(raw.chapters)
    ? raw.chapters
        .map(sanitizeChapter)
        .filter((c): c is Chapter => c !== null)
    : [];

  const status: CourseStatus =
    raw.status === "draft" || raw.status === "published"
      ? raw.status
      : "published";

  const creatorId =
    typeof raw.creatorId === "string" && raw.creatorId.trim()
      ? raw.creatorId
      : DEMO_PROFILES[0].id;

  const creatorName =
    typeof raw.creatorName === "string" && raw.creatorName.trim()
      ? raw.creatorName
      : DEMO_PROFILES[0].name;

  if (Array.isArray(raw.completedTopicIds) && raw.completedTopicIds.length > 0) {
    const legacyCompleted = sanitizeStringArray(raw.completedTopicIds);
    if (legacyCompleted.length > 0) {
      migratedProgressRecords.push({
        learnerId: "user-learner-1",
        courseId: raw.id,
        completedTopicIds: legacyCompleted,
        lastStudiedTopicId: legacyCompleted[legacyCompleted.length - 1] ?? null,
        updatedAt: new Date().toISOString(),
      });
    }
  }

  const level: CourseLevel =
    typeof raw.level === "string" &&
    (COURSE_LEVELS as readonly string[]).includes(raw.level)
      ? (raw.level as CourseLevel)
      : raw.level === "Intermediate"
        ? "Medium"
        : "Beginner";

  return {
    id: raw.id,
    title: raw.title,
    description: typeof raw.description === "string" ? raw.description : "",
    category:
      typeof raw.category === "string" && raw.category.trim()
        ? raw.category
        : "General",
    level,
    color:
      typeof raw.color === "string" && raw.color.trim() ? raw.color : "#4263eb",
    coverImage:
      typeof raw.coverImage === "string" && raw.coverImage.trim()
        ? raw.coverImage.trim()
        : undefined,
    creatorId,
    creatorName,
    status,
    createdAt:
      typeof raw.createdAt === "string"
        ? raw.createdAt
        : new Date().toISOString(),
    updatedAt: typeof raw.updatedAt === "string" ? raw.updatedAt : undefined,
    publishedAt:
      typeof raw.publishedAt === "string"
        ? raw.publishedAt
        : status === "published"
          ? typeof raw.createdAt === "string"
            ? raw.createdAt
            : new Date().toISOString()
          : undefined,
    chapters,
  };
}

function sanitizeConcept(raw: unknown): Concept | null {
  if (
    !isRecord(raw) ||
    typeof raw.id !== "string" ||
    typeof raw.title !== "string"
  ) {
    return null;
  }

  const category =
    typeof raw.category === "string" &&
    (CONCEPT_CATEGORIES as readonly string[]).includes(raw.category)
      ? (raw.category as Concept["category"])
      : "Other";

  const explanation =
    typeof raw.explanation === "string"
      ? raw.explanation
      : typeof raw.content === "string"
        ? raw.content
        : "";

  const now = new Date().toISOString();

  return {
    id: raw.id,
    title: raw.title,
    description: typeof raw.description === "string" ? raw.description : "",
    explanation,
    content: explanation,
    examples: Array.isArray(raw.examples)
      ? raw.examples.filter((item): item is string => typeof item === "string")
      : [],
    keyPoints: Array.isArray(raw.keyPoints)
      ? raw.keyPoints.filter((item): item is string => typeof item === "string")
      : [],
    category,
    tags: sanitizeStringArray(raw.tags),
    createdAt: typeof raw.createdAt === "string" ? raw.createdAt : now,
    updatedAt: typeof raw.updatedAt === "string" ? raw.updatedAt : now,
  };
}

function sanitizeProgressRecord(raw: unknown): LearningProgress | null {
  if (
    !isRecord(raw) ||
    typeof raw.learnerId !== "string" ||
    typeof raw.courseId !== "string"
  ) {
    return null;
  }

  return {
    learnerId: raw.learnerId,
    courseId: raw.courseId,
    completedTopicIds: sanitizeStringArray(raw.completedTopicIds),
    lastStudiedTopicId:
      typeof raw.lastStudiedTopicId === "string"
        ? raw.lastStudiedTopicId
        : null,
    updatedAt:
      typeof raw.updatedAt === "string"
        ? raw.updatedAt
        : new Date().toISOString(),
  };
}

export function loadPersistedState(): PersistedAppState {
  const result: PersistedAppState = {};
  if (typeof window === "undefined") {
    return result;
  }

  const migratedProgressRecords: LearningProgress[] = [];

  try {
    const savedState = window.localStorage.getItem(STORAGE_KEY);
    if (savedState) {
      const parsed: unknown = JSON.parse(savedState);
      if (isRecord(parsed)) {
        if (isRecord(parsed.auth) && isRecord(parsed.auth.currentUser)) {
          const rawUserId = parsed.auth.currentUser.id;
          const matchedProfile = DEMO_PROFILES.find(
            (p) => p.id === rawUserId,
          );
          if (matchedProfile) {
            result.auth = {
              currentUser: matchedProfile,
              availableProfiles: DEMO_PROFILES,
            };
          }
        }

        if (isRecord(parsed.courses) && Array.isArray(parsed.courses.courses)) {
          result.courses = {
            courses: parsed.courses.courses
              .map((c) => sanitizeCourse(c, migratedProgressRecords))
              .filter((c): c is Course => c !== null),
          };
        }

        if (
          isRecord(parsed.concepts) &&
          Array.isArray(parsed.concepts.concepts)
        ) {
          result.concepts = {
            concepts: parsed.concepts.concepts
              .map(sanitizeConcept)
              .filter((c): c is Concept => c !== null),
          };
        }

        if (
          isRecord(parsed.progress) &&
          Array.isArray(parsed.progress.records)
        ) {
          result.progress = {
            records: parsed.progress.records
              .map(sanitizeProgressRecord)
              .filter((r): r is LearningProgress => r !== null),
          };
        } else if (migratedProgressRecords.length > 0) {
          result.progress = { records: migratedProgressRecords };
        }
      }
      return result;
    }

    const legacyCourses = window.localStorage.getItem(LEGACY_COURSES_KEY);
    if (legacyCourses) {
      const parsedLegacy: unknown = JSON.parse(legacyCourses);
      if (Array.isArray(parsedLegacy)) {
        result.courses = {
          courses: parsedLegacy
            .map((c) => sanitizeCourse(c, migratedProgressRecords))
            .filter((c): c is Course => c !== null),
        };
        if (migratedProgressRecords.length > 0) {
          result.progress = { records: migratedProgressRecords };
        }
      }
    }
  } catch (error) {
    console.error("Failed to load Skolar persisted state:", error);
  }

  return result;
}

export function savePersistedState(state: {
  auth: AuthState;
  courses: CourseState;
  concepts: ConceptState;
  progress: ProgressState;
}): void {
  if (typeof window === "undefined") return;
  try {
    if (!state || !state.courses || !state.concepts || !state.progress) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.error("Failed to save Skolar state:", error);
  }
}

export function clearPersistedState(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    window.localStorage.removeItem(LEGACY_COURSES_KEY);
  } catch (error) {
    console.error("Failed to clear Skolar state:", error);
  }
}
