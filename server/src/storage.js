import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_DB_PATH = path.resolve(__dirname, "..", "data", "db.json");

export const VALID_LEVELS = ["Beginner", "Medium", "Advanced"];

export const DEMO_PROFILES = [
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

export function buildSeedData() {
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

export function arrayMove(items, fromIndex, toIndex) {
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

export function validateCourseForPublish(course) {
  const issues = [];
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

function writeJsonAtomic(filePath, data) {
  const dir = path.dirname(filePath);
  fs.mkdirSync(dir, { recursive: true });
  const tempPath = `${filePath}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), "utf8");
  fs.renameSync(tempPath, filePath);
}

export function createStorage(dbPath = DEFAULT_DB_PATH) {
  const dir = path.dirname(dbPath);
  fs.mkdirSync(dir, { recursive: true });

  let state;
  if (fs.existsSync(dbPath)) {
    try {
      const raw = fs.readFileSync(dbPath, "utf8");
      const parsed = JSON.parse(raw);
      const seed = buildSeedData();
      state = {
        auth: parsed.auth ?? seed.auth,
        courses: parsed.courses ?? seed.courses,
        concepts: parsed.concepts ?? seed.concepts,
        progress: parsed.progress ?? seed.progress,
      };
    } catch {
      state = buildSeedData();
      writeJsonAtomic(dbPath, state);
    }
  } else {
    state = buildSeedData();
    writeJsonAtomic(dbPath, state);
  }

  return {
    getDbPath() {
      return dbPath;
    },
    getState() {
      return state;
    },
    save() {
      writeJsonAtomic(dbPath, state);
    },
    update(mutator) {
      const result = mutator(state);
      writeJsonAtomic(dbPath, state);
      return result;
    },
    checkHealth() {
      const checkedAt = new Date().toISOString();
      try {
        fs.accessSync(dbPath, fs.constants.R_OK | fs.constants.W_OK);
        const stat = fs.statSync(dbPath);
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
