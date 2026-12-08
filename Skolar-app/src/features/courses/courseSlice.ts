import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type {
  AddChapterPayload,
  AddSectionPayload,
  AddTopicPayload,
  AttachConceptPayload,
  Course,
  CourseState,
  DeleteChapterPayload,
  DeleteSectionPayload,
  DeleteTopicPayload,
  DetachConceptPayload,
  ReorderChaptersPayload,
  ReorderSectionsPayload,
  ReorderTopicConceptsPayload,
  ReorderTopicsPayload,
  ReplaceConceptPayload,
  UpdateChapterPayload,
  UpdateCoursePayload,
  UpdateSectionPayload,
  UpdateTopicPayload,
} from "../../types/course";
import {
  arrayMove,
  findChapter,
  findSection,
  findTopic,
} from "../../utils/courseHelpers";
import {
  deleteConcept,
  deleteMultipleConcepts,
} from "../concepts/conceptSlice";

const now = new Date().toISOString();

const initialCourses: Course[] = [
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
        description: "Learn how browsers and servers communicate over HTTP.",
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
];

const initialState: CourseState = {
  courses: initialCourses,
};

function removeConceptIdsFromCourseTree(
  courses: Course[],
  removedIds: Set<string>,
): void {
  for (const course of courses) {
    for (const chapter of course.chapters) {
      for (const section of chapter.sections) {
        if (section.conceptIds?.length) {
          section.conceptIds = section.conceptIds.filter(
            (id) => !removedIds.has(id),
          );
        }
        for (const topic of section.topics) {
          if (topic.conceptIds?.length) {
            topic.conceptIds = topic.conceptIds.filter(
              (id) => !removedIds.has(id),
            );
          }
        }
      }
    }
  }
}

const courseSlice = createSlice({
  name: "courses",
  initialState,
  reducers: {
    addCourse(state, action: PayloadAction<Course>) {
      state.courses.unshift({
        ...action.payload,
        level: action.payload.level ?? "Beginner",
        status: action.payload.status ?? "draft",
      });
    },

    updateCourse(state, action: PayloadAction<UpdateCoursePayload>) {
      const course = state.courses.find(
        (item) => item.id === action.payload.courseId,
      );
      if (!course) return;

      const { changes } = action.payload;
      if (changes.title !== undefined) course.title = changes.title.trim();
      if (changes.description !== undefined) {
        course.description = changes.description.trim();
      }
      if (changes.category !== undefined) {
        course.category = changes.category.trim() || "General";
      }
      if (changes.level !== undefined) course.level = changes.level;
      if (changes.color !== undefined) course.color = changes.color;
      if (changes.coverImage !== undefined) {
        course.coverImage = changes.coverImage.trim() || undefined;
      }
      if (changes.status !== undefined) course.status = changes.status;
      if (changes.publishedAt !== undefined) {
        course.publishedAt = changes.publishedAt;
      }
      course.updatedAt = changes.updatedAt ?? new Date().toISOString();
    },

    publishCourse(state, action: PayloadAction<{ courseId: string }>) {
      const course = state.courses.find(
        (item) => item.id === action.payload.courseId,
      );
      if (!course) return;
      const timestamp = new Date().toISOString();
      course.status = "published";
      course.publishedAt = course.publishedAt ?? timestamp;
      course.updatedAt = timestamp;
    },

    unpublishCourse(state, action: PayloadAction<{ courseId: string }>) {
      const course = state.courses.find(
        (item) => item.id === action.payload.courseId,
      );
      if (!course) return;
      course.status = "draft";
      course.updatedAt = new Date().toISOString();
    },

    deleteCourse(state, action: PayloadAction<string>) {
      state.courses = state.courses.filter(
        (course) => course.id !== action.payload,
      );
    },

    addChapter(state, action: PayloadAction<AddChapterPayload>) {
      const course = state.courses.find(
        (item) => item.id === action.payload.courseId,
      );
      if (!course) return;
      course.chapters.push({
        ...action.payload.chapter,
        description: action.payload.chapter.description?.trim() ?? "",
      });
      course.updatedAt = new Date().toISOString();
    },

    updateChapter(state, action: PayloadAction<UpdateChapterPayload>) {
      const course = state.courses.find(
        (item) => item.id === action.payload.courseId,
      );
      if (!course) return;
      const chapter = findChapter(course, action.payload.chapterId);
      if (!chapter) return;

      if (action.payload.changes.title !== undefined) {
        const trimmed = action.payload.changes.title.trim();
        if (trimmed) chapter.title = trimmed;
      }
      if (action.payload.changes.description !== undefined) {
        chapter.description = action.payload.changes.description.trim();
      }
      course.updatedAt = new Date().toISOString();
    },

    deleteChapter(state, action: PayloadAction<DeleteChapterPayload>) {
      const course = state.courses.find(
        (item) => item.id === action.payload.courseId,
      );
      if (!course) return;
      course.chapters = course.chapters.filter(
        (chapter) => chapter.id !== action.payload.chapterId,
      );
      course.updatedAt = new Date().toISOString();
    },

    reorderChapters(state, action: PayloadAction<ReorderChaptersPayload>) {
      const course = state.courses.find(
        (item) => item.id === action.payload.courseId,
      );
      if (!course) return;
      course.chapters = arrayMove(
        course.chapters,
        action.payload.fromIndex,
        action.payload.toIndex,
      );
      course.updatedAt = new Date().toISOString();
    },

    addSection(state, action: PayloadAction<AddSectionPayload>) {
      const course = state.courses.find(
        (item) => item.id === action.payload.courseId,
      );
      if (!course) return;
      const chapter = findChapter(course, action.payload.chapterId);
      if (!chapter) return;

      chapter.sections.push({
        ...action.payload.section,
        description: action.payload.section.description?.trim() ?? "",
        conceptIds: action.payload.section.conceptIds ?? [],
      });
      course.updatedAt = new Date().toISOString();
    },

    updateSection(state, action: PayloadAction<UpdateSectionPayload>) {
      const course = state.courses.find(
        (item) => item.id === action.payload.courseId,
      );
      if (!course) return;
      const section = findSection(
        course,
        action.payload.chapterId,
        action.payload.sectionId,
      );
      if (!section) return;

      if (action.payload.changes.title !== undefined) {
        const trimmed = action.payload.changes.title.trim();
        if (trimmed) section.title = trimmed;
      }
      if (action.payload.changes.description !== undefined) {
        section.description = action.payload.changes.description.trim();
      }
      course.updatedAt = new Date().toISOString();
    },

    deleteSection(state, action: PayloadAction<DeleteSectionPayload>) {
      const course = state.courses.find(
        (item) => item.id === action.payload.courseId,
      );
      if (!course) return;
      const chapter = findChapter(course, action.payload.chapterId);
      if (!chapter) return;

      chapter.sections = chapter.sections.filter(
        (section) => section.id !== action.payload.sectionId,
      );
      course.updatedAt = new Date().toISOString();
    },

    reorderSections(state, action: PayloadAction<ReorderSectionsPayload>) {
      const course = state.courses.find(
        (item) => item.id === action.payload.courseId,
      );
      if (!course) return;
      const chapter = findChapter(course, action.payload.chapterId);
      if (!chapter) return;

      chapter.sections = arrayMove(
        chapter.sections,
        action.payload.fromIndex,
        action.payload.toIndex,
      );
      course.updatedAt = new Date().toISOString();
    },

    addTopic(state, action: PayloadAction<AddTopicPayload>) {
      const course = state.courses.find(
        (item) => item.id === action.payload.courseId,
      );
      if (!course) return;
      const section = findSection(
        course,
        action.payload.chapterId,
        action.payload.sectionId,
      );
      if (!section) return;

      section.topics.push({
        ...action.payload.topic,
        conceptIds: action.payload.topic.conceptIds ?? [],
      });
      course.updatedAt = new Date().toISOString();
    },

    updateTopic(state, action: PayloadAction<UpdateTopicPayload>) {
      const course = state.courses.find(
        (item) => item.id === action.payload.courseId,
      );
      if (!course) return;
      const topic = findTopic(
        course,
        action.payload.chapterId,
        action.payload.sectionId,
        action.payload.topicId,
      );
      if (!topic) return;

      const { changes } = action.payload;
      if (changes.title !== undefined) {
        const trimmed = changes.title.trim();
        if (trimmed) topic.title = trimmed;
      }
      if (changes.content !== undefined) {
        topic.content = changes.content;
      }
      topic.updatedAt = changes.updatedAt ?? new Date().toISOString();
      course.updatedAt = new Date().toISOString();
    },

    deleteTopic(state, action: PayloadAction<DeleteTopicPayload>) {
      const course = state.courses.find(
        (item) => item.id === action.payload.courseId,
      );
      if (!course) return;
      const section = findSection(
        course,
        action.payload.chapterId,
        action.payload.sectionId,
      );
      if (!section) return;

      section.topics = section.topics.filter(
        (topic) => topic.id !== action.payload.topicId,
      );
      course.updatedAt = new Date().toISOString();
    },

    reorderTopics(state, action: PayloadAction<ReorderTopicsPayload>) {
      const course = state.courses.find(
        (item) => item.id === action.payload.courseId,
      );
      if (!course) return;
      const section = findSection(
        course,
        action.payload.chapterId,
        action.payload.sectionId,
      );
      if (!section) return;

      section.topics = arrayMove(
        section.topics,
        action.payload.fromIndex,
        action.payload.toIndex,
      );
      course.updatedAt = new Date().toISOString();
    },

    attachConcept(state, action: PayloadAction<AttachConceptPayload>) {
      const course = state.courses.find(
        (item) => item.id === action.payload.courseId,
      );
      if (!course) return;

      if (action.payload.topicId) {
        const topic = findTopic(
          course,
          action.payload.chapterId,
          action.payload.sectionId,
          action.payload.topicId,
        );
        if (!topic) return;

        const existing = new Set(topic.conceptIds ?? []);
        for (const id of action.payload.conceptIds) {
          if (id && !existing.has(id)) {
            existing.add(id);
          }
        }
        topic.conceptIds = Array.from(existing);
        topic.updatedAt = new Date().toISOString();
      } else {
        const section = findSection(
          course,
          action.payload.chapterId,
          action.payload.sectionId,
        );
        if (!section) return;

        const existing = new Set(section.conceptIds ?? []);
        for (const id of action.payload.conceptIds) {
          if (id && !existing.has(id)) {
            existing.add(id);
          }
        }
        section.conceptIds = Array.from(existing);
      }

      course.updatedAt = new Date().toISOString();
    },

    detachConcept(state, action: PayloadAction<DetachConceptPayload>) {
      const course = state.courses.find(
        (item) => item.id === action.payload.courseId,
      );
      if (!course) return;

      if (action.payload.topicId) {
        const topic = findTopic(
          course,
          action.payload.chapterId,
          action.payload.sectionId,
          action.payload.topicId,
        );
        if (!topic) return;

        topic.conceptIds = (topic.conceptIds ?? []).filter(
          (id) => id !== action.payload.conceptId,
        );
        topic.updatedAt = new Date().toISOString();
      } else {
        const section = findSection(
          course,
          action.payload.chapterId,
          action.payload.sectionId,
        );
        if (!section) return;

        section.conceptIds = (section.conceptIds ?? []).filter(
          (id) => id !== action.payload.conceptId,
        );
      }

      course.updatedAt = new Date().toISOString();
    },

    replaceTopicConcept(state, action: PayloadAction<ReplaceConceptPayload>) {
      const course = state.courses.find(
        (item) => item.id === action.payload.courseId,
      );
      if (!course) return;

      const topic = findTopic(
        course,
        action.payload.chapterId,
        action.payload.sectionId,
        action.payload.topicId,
      );
      if (!topic) return;

      const current = topic.conceptIds ?? [];
      const next: string[] = [];
      const seen = new Set<string>();

      for (const id of current) {
        const candidate =
          id === action.payload.oldConceptId ? action.payload.newConceptId : id;
        if (candidate && !seen.has(candidate)) {
          seen.add(candidate);
          next.push(candidate);
        }
      }

      topic.conceptIds = next;
      topic.updatedAt = new Date().toISOString();
      course.updatedAt = new Date().toISOString();
    },

    reorderTopicConcepts(
      state,
      action: PayloadAction<ReorderTopicConceptsPayload>,
    ) {
      const course = state.courses.find(
        (item) => item.id === action.payload.courseId,
      );
      if (!course) return;

      const topic = findTopic(
        course,
        action.payload.chapterId,
        action.payload.sectionId,
        action.payload.topicId,
      );
      if (!topic) return;

      topic.conceptIds = arrayMove(
        topic.conceptIds ?? [],
        action.payload.fromIndex,
        action.payload.toIndex,
      );
      topic.updatedAt = new Date().toISOString();
      course.updatedAt = new Date().toISOString();
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(deleteConcept, (state, action) => {
        removeConceptIdsFromCourseTree(
          state.courses,
          new Set([action.payload]),
        );
      })
      .addCase(deleteMultipleConcepts, (state, action) => {
        removeConceptIdsFromCourseTree(state.courses, new Set(action.payload));
      });
  },
});

export const {
  addCourse,
  updateCourse,
  publishCourse,
  unpublishCourse,
  deleteCourse,
  addChapter,
  updateChapter,
  deleteChapter,
  reorderChapters,
  addSection,
  updateSection,
  deleteSection,
  reorderSections,
  addTopic,
  updateTopic,
  deleteTopic,
  reorderTopics,
  attachConcept,
  detachConcept,
  replaceTopicConcept,
  reorderTopicConcepts,
} = courseSlice.actions;

export default courseSlice.reducer;

export const selectCourses = (state: { courses: CourseState }) =>
  state.courses.courses;

export const selectCourseById = (
  state: { courses: CourseState },
  courseId: string,
) => state.courses.courses.find((course) => course.id === courseId);
