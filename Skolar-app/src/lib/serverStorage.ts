import fs from "node:fs";
import path from "node:path";
import type { AuthState, UserProfile } from "../types/auth";
import type { ConceptState } from "../types/concept";
import type {
  Chapter,
  Course,
  CourseLevel,
  CourseState,
  Section,
  Topic,
} from "../types/course";
import type { LearningProgress, ProgressState } from "../types/progress";

export const VALID_LEVELS: readonly CourseLevel[] = [
  "Beginner",
  "Medium",
  "Advanced",
];

export const DEMO_PROFILES: UserProfile[] = [
  {
    id: "user-creator-1",
    name: "Alex Morgan",
    role: "creator",
    title: "Course Creator",
  },
  {
    id: "user-creator-2",
    name: "Jordan Lee",
    role: "creator",
    title: "Course Creator",
  },
  {
    id: "user-learner-1",
    name: "Sam Rivera",
    role: "learner",
    title: "Learner",
  },
  {
    id: "user-learner-2",
    name: "Taylor Brooks",
    role: "learner",
    title: "Learner",
  },
];

export interface DatabaseState {
  auth: AuthState;
  courses: CourseState;
  concepts: ConceptState;
  progress: ProgressState;
}

export const DEFAULT_DB_PATH = path.resolve(process.cwd(), "data", "db.json");

export function buildSeedData(): DatabaseState {
  const now = new Date().toISOString();

  return {
    auth: {
      currentUser: DEMO_PROFILES[0],
      availableProfiles: DEMO_PROFILES,
    },
    courses: {
      courses: [
        {
          id: "course-react",
          title: "Complete React Development",
          description:
            "Learn React from fundamentals to building structured, production-ready applications.",
          category: "Frontend Development",
          level: "Beginner",
          color: "#4263eb",
          creatorId: "user-creator-1",
          creatorName: "Alex Morgan",
          status: "published",
          createdAt: now,
          updatedAt: now,
          publishedAt: now,
          chapters: [
            {
              id: "chapter-fundamentals",
              title: "React Fundamentals",
              description:
                "Understand components, JSX, and how React models interactive user interfaces.",
              sections: [
                {
                  id: "section-intro",
                  title: "Introduction to React",
                  description:
                    "Core concepts behind declarative UI and component composition.",
                  conceptIds: [],
                  topics: [
                    {
                      id: "topic-what-is-react",
                      title: "What is React?",
                      content:
                        "# What is React?\n\nReact is a JavaScript library for building composable user interfaces.\n\n## Core idea\nYou break an interface into small, reusable components that render predictably from state and props.",
                      conceptIds: ["concept-jsx"],
                      createdAt: now,
                      updatedAt: now,
                    },
                    {
                      id: "topic-state-updates",
                      title: "Managing State Cleanly",
                      content:
                        "# Managing State Cleanly\n\nReact re-renders components when state changes. Treating state as immutable ensures React detects updates accurately.",
                      conceptIds: ["concept-immutability"],
                      createdAt: now,
                      updatedAt: now,
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: "course-api-draft",
          title: "Web API Foundations",
          description:
            "Understand HTTP methods, JSON payloads, and clean backend contracts from scratch.",
          category: "Backend Engineering",
          level: "Beginner",
          color: "#0f9d8a",
          creatorId: "user-creator-1",
          creatorName: "Alex Morgan",
          status: "draft",
          createdAt: now,
          updatedAt: now,
          chapters: [
            {
              id: "chapter-http",
              title: "HTTP & Resources",
              description:
                "Learn how browsers and servers communicate over HTTP.",
              sections: [
                {
                  id: "section-methods",
                  title: "Request & Response Cycle",
                  description: "Methods, headers, and status codes.",
                  conceptIds: [],
                  topics: [
                    {
                      id: "topic-rest-intro",
                      title: "Designing Resource Endpoints",
                      content:
                        "# Designing Resource Endpoints\n\nClean URLs identify resources while HTTP verbs express actions.",
                      conceptIds: ["concept-rest-basics"],
                      createdAt: now,
                      updatedAt: now,
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    concepts: {
      concepts: [
        {
          id: "concept-jsx",
          title: "JSX & Declarative UI",
          description:
            "Write HTML-like UI markup inside JavaScript that stays synchronized with state.",
          explanation:
            "JSX compiles to React.createElement calls and lets components describe what the UI should look like for any given state.",
          content:
            "JSX compiles to React.createElement calls and lets components describe what the UI should look like for any given state.",
          examples: ["return <CourseBadge title={course.title} />;"],
          keyPoints: [
            "JSX expressions wrap dynamic values in curly braces {}",
            "Every component returns a single root element or Fragment",
          ],
          category: "Frontend",
          tags: ["react", "jsx", "ui"],
          createdAt: now,
          updatedAt: now,
        },
        {
          id: "concept-immutability",
          title: "Immutable State Updates",
          description:
            "Return new object/array references instead of mutating state directly.",
          explanation:
            "Immutable updates make change detection predictable and prevent subtle UI synchronization bugs.",
          content:
            "Immutable updates make change detection predictable and prevent subtle UI synchronization bugs.",
          examples: ["setItems((prev) => [...prev, newItem]);"],
          keyPoints: [
            "Use spread syntax or array map/filter to derive updated state",
            "Redux Toolkit uses Immer internally to keep updates immutable",
          ],
          category: "Programming",
          tags: ["state", "redux", "patterns"],
          createdAt: now,
          updatedAt: now,
        },
        {
          id: "concept-rest-basics",
          title: "RESTful API Contracts",
          description:
            "Design predictable HTTP endpoints around resources, methods, and status codes.",
          explanation:
            "REST organizes server capabilities around resource URLs and standard HTTP verbs (GET, POST, PUT, PATCH, DELETE).",
          content:
            "REST organizes server capabilities around resource URLs and standard HTTP verbs (GET, POST, PUT, PATCH, DELETE).",
          examples: [
            "GET /api/courses -> 200 OK",
            "POST /api/courses -> 201 Created",
          ],
          keyPoints: [
            "Use nouns for resource paths (/courses, /chapters)",
            "Return 2xx codes for success and 4xx codes for client errors",
          ],
          category: "Backend",
          tags: ["http", "api", "architecture"],
          createdAt: now,
          updatedAt: now,
        },
      ],
    },
    progress: {
      records: [],
    },
  };
}

export function arrayMove<T>(items: T[], fromIndex: number, toIndex: number): T[] {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= items.length ||
    toIndex >= items.length ||
    fromIndex === toIndex
  ) {
    return items;
  }
  const copy = [...items];
  const [moved] = copy.splice(fromIndex, 1);
  copy.splice(toIndex, 0, moved);
  return copy;
}

export function validateCourseForPublishServer(course: Course): {
  valid: boolean;
  issues: string[];
} {
  const issues: string[] = [];
  if (!course.title?.trim()) issues.push("Course title is required.");
  if (!course.category?.trim()) issues.push("Course category is required.");
  if (!course.description?.trim()) {
    issues.push("Course description is required before publishing.");
  }
  if (!Array.isArray(course.chapters) || course.chapters.length === 0) {
    issues.push("Add at least one chapter.");
  } else {
    const hasSection = course.chapters.some(
      (ch) => Array.isArray(ch.sections) && ch.sections.length > 0,
    );
    const hasTopic = course.chapters.some((ch) =>
      ch.sections?.some(
        (sec) => Array.isArray(sec.topics) && sec.topics.length > 0,
      ),
    );
    if (!hasSection) issues.push("Add at least one section.");
    if (!hasTopic) issues.push("Add at least one topic with content.");
  }
  return { valid: issues.length === 0, issues };
}

export function findChapter(course: Course | undefined, chapterId: string): Chapter | null {
  return course?.chapters?.find((c) => c.id === chapterId) ?? null;
}

export function findSection(
  course: Course | undefined,
  chapterId: string,
  sectionId: string,
): Section | null {
  return (
    findChapter(course, chapterId)?.sections?.find((s) => s.id === sectionId) ??
    null
  );
}

export function findTopic(
  course: Course | undefined,
  chapterId: string,
  sectionId: string,
  topicId: string,
): Topic | null {
  return (
    findSection(course, chapterId, sectionId)?.topics?.find(
      (t) => t.id === topicId,
    ) ?? null
  );
}

export function findOrCreateProgressRecord(
  records: LearningProgress[],
  learnerId: string,
  courseId: string,
): LearningProgress {
  let record = records.find(
    (item) => item.learnerId === learnerId && item.courseId === courseId,
  );
  if (!record) {
    record = {
      learnerId,
      courseId,
      completedTopicIds: [],
      lastStudiedTopicId: null,
      updatedAt: new Date().toISOString(),
    };
    records.push(record);
  }
  return record;
}

function writeJsonAtomic(filePath: string, data: DatabaseState): void {
  const dir = path.dirname(filePath);
  fs.mkdirSync(/*turbopackIgnore: true*/ dir, { recursive: true });
  const tempPath = `${filePath}.tmp`;
  fs.writeFileSync(
    /*turbopackIgnore: true*/ tempPath,
    JSON.stringify(data, null, 2),
    "utf8",
  );
  fs.renameSync(/*turbopackIgnore: true*/ tempPath, filePath);
}

function loadStateFromDisk(dbPath: string): DatabaseState {
  fs.mkdirSync(/*turbopackIgnore: true*/ path.dirname(dbPath), {
    recursive: true,
  });
  if (fs.existsSync(/*turbopackIgnore: true*/ dbPath)) {
    try {
      const raw = fs.readFileSync(/*turbopackIgnore: true*/ dbPath, "utf8");
      const parsed = JSON.parse(raw) as Partial<DatabaseState>;
      const seed = buildSeedData();
      return {
        auth: parsed.auth ?? seed.auth,
        courses: parsed.courses ?? seed.courses,
        concepts: parsed.concepts ?? seed.concepts,
        progress: parsed.progress ?? seed.progress,
      };
    } catch {
      const seed = buildSeedData();
      writeJsonAtomic(dbPath, seed);
      return seed;
    }
  }
  const seed = buildSeedData();
  writeJsonAtomic(dbPath, seed);
  return seed;
}

export interface ServerStorage {
  getDbPath(): string;
  getState(): DatabaseState;
  update<T>(mutator: (state: DatabaseState) => T): T;
  checkHealth(): {
    ok: boolean;
    mode: string;
    dbPath: string;
    sizeBytes?: number;
    readable: boolean;
    writable: boolean;
    counts?: {
      courses: number;
      concepts: number;
      progressRecords: number;
    };
    error?: string;
    checkedAt: string;
  };
}

export function createServerStorage(dbPath = DEFAULT_DB_PATH): ServerStorage {
  const state = loadStateFromDisk(dbPath);

  return {
    getDbPath() {
      return dbPath;
    },
    getState() {
      return state;
    },
    update<T>(mutator: (draft: DatabaseState) => T): T {
      const result = mutator(state);
      writeJsonAtomic(dbPath, state);
      return result;
    },
    checkHealth() {
      const checkedAt = new Date().toISOString();
      try {
        fs.accessSync(
          /*turbopackIgnore: true*/ dbPath,
          fs.constants.R_OK | fs.constants.W_OK,
        );
        const stat = fs.statSync(/*turbopackIgnore: true*/ dbPath);
        return {
          ok: true,
          mode: "file",
          dbPath,
          sizeBytes: stat.size,
          readable: true,
          writable: true,
          counts: {
            courses: state.courses.courses.length,
            concepts: state.concepts.concepts.length,
            progressRecords: state.progress.records.length,
          },
          checkedAt,
        };
      } catch (err) {
        return {
          ok: false,
          mode: "file",
          dbPath,
          readable: false,
          writable: false,
          error: err instanceof Error ? err.message : "File check failed",
          checkedAt,
        };
      }
    },
  };
}

declare global {
  var __skolarServerStorage: ServerStorage | undefined;
}

export function getServerStorage(): ServerStorage {
  if (!globalThis.__skolarServerStorage) {
    globalThis.__skolarServerStorage = createServerStorage();
  }
  return globalThis.__skolarServerStorage;
}
