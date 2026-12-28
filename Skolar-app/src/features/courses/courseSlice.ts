import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";
import { courseService, getApiErrorMessage } from "../../services";
import { hydrateFromStorage } from "../../store/actions";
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
  deleteConceptThunk,
  deleteMultipleConcepts,
} from "../concepts/conceptSlice";
import { bootstrapFromServer } from "../sync/syncSlice";

const now = "2026-01-01T00:00:00.000Z";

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
  loading: false,
  error: null,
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

function applyUpsertCourse(state: CourseState, incoming: Course): void {
  const normalized: Course = {
    ...incoming,
    level: incoming.level ?? "Beginner",
    status: incoming.status ?? "draft",
  };
  const index = state.courses.findIndex((c) => c.id === normalized.id);
  if (index >= 0) {
    state.courses[index] = normalized;
  } else {
    state.courses.unshift(normalized);
  }
}

function applyUpdateCourse(state: CourseState, payload: UpdateCoursePayload): void {
  const course = state.courses.find((item) => item.id === payload.courseId);
  if (!course) return;

  const { changes } = payload;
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
}

function applyPublishCourse(state: CourseState, courseId: string): void {
  const course = state.courses.find((item) => item.id === courseId);
  if (!course) return;
  const timestamp = new Date().toISOString();
  course.status = "published";
  course.publishedAt = course.publishedAt ?? timestamp;
  course.updatedAt = timestamp;
}

function applyUnpublishCourse(state: CourseState, courseId: string): void {
  const course = state.courses.find((item) => item.id === courseId);
  if (!course) return;
  course.status = "draft";
  course.updatedAt = new Date().toISOString();
}

function applyAddChapter(state: CourseState, payload: AddChapterPayload): void {
  const course = state.courses.find((item) => item.id === payload.courseId);
  if (!course) return;
  course.chapters.push({
    ...payload.chapter,
    description: payload.chapter.description?.trim() ?? "",
  });
  course.updatedAt = new Date().toISOString();
}

function applyUpdateChapter(
  state: CourseState,
  payload: UpdateChapterPayload,
): void {
  const course = state.courses.find((item) => item.id === payload.courseId);
  if (!course) return;
  const chapter = findChapter(course, payload.chapterId);
  if (!chapter) return;

  if (payload.changes.title !== undefined) {
    const trimmed = payload.changes.title.trim();
    if (trimmed) chapter.title = trimmed;
  }
  if (payload.changes.description !== undefined) {
    chapter.description = payload.changes.description.trim();
  }
  course.updatedAt = new Date().toISOString();
}

function applyDeleteChapter(
  state: CourseState,
  payload: DeleteChapterPayload,
): void {
  const course = state.courses.find((item) => item.id === payload.courseId);
  if (!course) return;
  course.chapters = course.chapters.filter(
    (chapter) => chapter.id !== payload.chapterId,
  );
  course.updatedAt = new Date().toISOString();
}

function applyReorderChapters(
  state: CourseState,
  payload: ReorderChaptersPayload,
): void {
  const course = state.courses.find((item) => item.id === payload.courseId);
  if (!course) return;
  course.chapters = arrayMove(
    course.chapters,
    payload.fromIndex,
    payload.toIndex,
  );
  course.updatedAt = new Date().toISOString();
}

function applyAddSection(state: CourseState, payload: AddSectionPayload): void {
  const course = state.courses.find((item) => item.id === payload.courseId);
  if (!course) return;
  const chapter = findChapter(course, payload.chapterId);
  if (!chapter) return;

  chapter.sections.push({
    ...payload.section,
    description: payload.section.description?.trim() ?? "",
    conceptIds: payload.section.conceptIds ?? [],
  });
  course.updatedAt = new Date().toISOString();
}

function applyUpdateSection(
  state: CourseState,
  payload: UpdateSectionPayload,
): void {
  const course = state.courses.find((item) => item.id === payload.courseId);
  if (!course) return;
  const section = findSection(course, payload.chapterId, payload.sectionId);
  if (!section) return;

  if (payload.changes.title !== undefined) {
    const trimmed = payload.changes.title.trim();
    if (trimmed) section.title = trimmed;
  }
  if (payload.changes.description !== undefined) {
    section.description = payload.changes.description.trim();
  }
  course.updatedAt = new Date().toISOString();
}

function applyDeleteSection(
  state: CourseState,
  payload: DeleteSectionPayload,
): void {
  const course = state.courses.find((item) => item.id === payload.courseId);
  if (!course) return;
  const chapter = findChapter(course, payload.chapterId);
  if (!chapter) return;

  chapter.sections = chapter.sections.filter(
    (section) => section.id !== payload.sectionId,
  );
  course.updatedAt = new Date().toISOString();
}

function applyReorderSections(
  state: CourseState,
  payload: ReorderSectionsPayload,
): void {
  const course = state.courses.find((item) => item.id === payload.courseId);
  if (!course) return;
  const chapter = findChapter(course, payload.chapterId);
  if (!chapter) return;

  chapter.sections = arrayMove(
    chapter.sections,
    payload.fromIndex,
    payload.toIndex,
  );
  course.updatedAt = new Date().toISOString();
}

function applyAddTopic(state: CourseState, payload: AddTopicPayload): void {
  const course = state.courses.find((item) => item.id === payload.courseId);
  if (!course) return;
  const section = findSection(course, payload.chapterId, payload.sectionId);
  if (!section) return;

  section.topics.push({
    ...payload.topic,
    conceptIds: payload.topic.conceptIds ?? [],
  });
  course.updatedAt = new Date().toISOString();
}

function applyUpdateTopic(state: CourseState, payload: UpdateTopicPayload): void {
  const course = state.courses.find((item) => item.id === payload.courseId);
  if (!course) return;
  const topic = findTopic(
    course,
    payload.chapterId,
    payload.sectionId,
    payload.topicId,
  );
  if (!topic) return;

  const { changes } = payload;
  if (changes.title !== undefined) {
    const trimmed = changes.title.trim();
    if (trimmed) topic.title = trimmed;
  }
  if (changes.content !== undefined) {
    topic.content = changes.content;
  }
  topic.updatedAt = changes.updatedAt ?? new Date().toISOString();
  course.updatedAt = new Date().toISOString();
}

function applyDeleteTopic(state: CourseState, payload: DeleteTopicPayload): void {
  const course = state.courses.find((item) => item.id === payload.courseId);
  if (!course) return;
  const section = findSection(course, payload.chapterId, payload.sectionId);
  if (!section) return;

  section.topics = section.topics.filter(
    (topic) => topic.id !== payload.topicId,
  );
  course.updatedAt = new Date().toISOString();
}

function applyReorderTopics(
  state: CourseState,
  payload: ReorderTopicsPayload,
): void {
  const course = state.courses.find((item) => item.id === payload.courseId);
  if (!course) return;
  const section = findSection(course, payload.chapterId, payload.sectionId);
  if (!section) return;

  section.topics = arrayMove(
    section.topics,
    payload.fromIndex,
    payload.toIndex,
  );
  course.updatedAt = new Date().toISOString();
}

function applyAttachConcept(
  state: CourseState,
  payload: AttachConceptPayload,
): void {
  const course = state.courses.find((item) => item.id === payload.courseId);
  if (!course) return;

  if (payload.topicId) {
    const topic = findTopic(
      course,
      payload.chapterId,
      payload.sectionId,
      payload.topicId,
    );
    if (!topic) return;

    const existing = new Set(topic.conceptIds ?? []);
    for (const id of payload.conceptIds) {
      if (id && !existing.has(id)) {
        existing.add(id);
      }
    }
    topic.conceptIds = Array.from(existing);
    topic.updatedAt = new Date().toISOString();
  } else {
    const section = findSection(course, payload.chapterId, payload.sectionId);
    if (!section) return;

    const existing = new Set(section.conceptIds ?? []);
    for (const id of payload.conceptIds) {
      if (id && !existing.has(id)) {
        existing.add(id);
      }
    }
    section.conceptIds = Array.from(existing);
  }

  course.updatedAt = new Date().toISOString();
}

function applyDetachConcept(
  state: CourseState,
  payload: DetachConceptPayload,
): void {
  const course = state.courses.find((item) => item.id === payload.courseId);
  if (!course) return;

  if (payload.topicId) {
    const topic = findTopic(
      course,
      payload.chapterId,
      payload.sectionId,
      payload.topicId,
    );
    if (!topic) return;

    topic.conceptIds = (topic.conceptIds ?? []).filter(
      (id) => id !== payload.conceptId,
    );
    topic.updatedAt = new Date().toISOString();
  } else {
    const section = findSection(course, payload.chapterId, payload.sectionId);
    if (!section) return;

    section.conceptIds = (section.conceptIds ?? []).filter(
      (id) => id !== payload.conceptId,
    );
  }

  course.updatedAt = new Date().toISOString();
}

function applyReplaceTopicConcept(
  state: CourseState,
  payload: ReplaceConceptPayload,
): void {
  const course = state.courses.find((item) => item.id === payload.courseId);
  if (!course) return;

  const topic = findTopic(
    course,
    payload.chapterId,
    payload.sectionId,
    payload.topicId,
  );
  if (!topic) return;

  const current = topic.conceptIds ?? [];
  const next: string[] = [];
  const seen = new Set<string>();

  for (const id of current) {
    const candidate =
      id === payload.oldConceptId ? payload.newConceptId : id;
    if (candidate && !seen.has(candidate)) {
      seen.add(candidate);
      next.push(candidate);
    }
  }

  topic.conceptIds = next;
  topic.updatedAt = new Date().toISOString();
  course.updatedAt = new Date().toISOString();
}

function applyReorderTopicConcepts(
  state: CourseState,
  payload: ReorderTopicConceptsPayload,
): void {
  const course = state.courses.find((item) => item.id === payload.courseId);
  if (!course) return;

  const topic = findTopic(
    course,
    payload.chapterId,
    payload.sectionId,
    payload.topicId,
  );
  if (!topic) return;

  topic.conceptIds = arrayMove(
    topic.conceptIds ?? [],
    payload.fromIndex,
    payload.toIndex,
  );
  topic.updatedAt = new Date().toISOString();
  course.updatedAt = new Date().toISOString();
}

function createApiMutationThunk<TPayload>(
  typePrefix: string,
  executor: (payload: TPayload) => Promise<void>,
) {
  return createAsyncThunk<TPayload, TPayload, { rejectValue: string }>(
    typePrefix,
    async (payload, { rejectWithValue }) => {
      try {
        await executor(payload);
        return payload;
      } catch (error) {
        return rejectWithValue(getApiErrorMessage(error));
      }
    },
  );
}

export const fetchCoursesThunk = createAsyncThunk<
  Course[],
  void,
  { rejectValue: string }
>("courses/fetchCoursesThunk", async (_arg, { rejectWithValue }) => {
  try {
    return await courseService.fetchCourses();
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error));
  }
});

export const createCourseThunk = createAsyncThunk<
  Course,
  Course,
  { rejectValue: string }
>("courses/createCourseThunk", async (course, { rejectWithValue }) => {
  try {
    return await courseService.createCourse(course);
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error));
  }
});

export const updateCourseThunk = createAsyncThunk<
  Course,
  UpdateCoursePayload,
  { rejectValue: string }
>("courses/updateCourseThunk", async (payload, { rejectWithValue }) => {
  try {
    return await courseService.updateCourse(payload);
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error));
  }
});

export const publishCourseThunk = createAsyncThunk<
  Course,
  { courseId: string },
  { rejectValue: string }
>("courses/publishCourseThunk", async ({ courseId }, { rejectWithValue }) => {
  try {
    return await courseService.publishCourse(courseId);
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error));
  }
});

export const unpublishCourseThunk = createAsyncThunk<
  Course,
  { courseId: string },
  { rejectValue: string }
>("courses/unpublishCourseThunk", async ({ courseId }, { rejectWithValue }) => {
  try {
    return await courseService.unpublishCourse(courseId);
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error));
  }
});

export const deleteCourseThunk = createAsyncThunk<
  string,
  string,
  { rejectValue: string }
>("courses/deleteCourseThunk", async (courseId, { rejectWithValue }) => {
  try {
    await courseService.deleteCourse(courseId);
    return courseId;
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error));
  }
});

export const addChapterThunk = createApiMutationThunk(
  "courses/addChapterThunk",
  (payload: AddChapterPayload) => courseService.addChapter(payload),
);
export const updateChapterThunk = createApiMutationThunk(
  "courses/updateChapterThunk",
  (payload: UpdateChapterPayload) => courseService.updateChapter(payload),
);
export const deleteChapterThunk = createApiMutationThunk(
  "courses/deleteChapterThunk",
  (payload: DeleteChapterPayload) => courseService.deleteChapter(payload),
);
export const reorderChaptersThunk = createApiMutationThunk(
  "courses/reorderChaptersThunk",
  (payload: ReorderChaptersPayload) => courseService.reorderChapters(payload),
);
export const addSectionThunk = createApiMutationThunk(
  "courses/addSectionThunk",
  (payload: AddSectionPayload) => courseService.addSection(payload),
);
export const updateSectionThunk = createApiMutationThunk(
  "courses/updateSectionThunk",
  (payload: UpdateSectionPayload) => courseService.updateSection(payload),
);
export const deleteSectionThunk = createApiMutationThunk(
  "courses/deleteSectionThunk",
  (payload: DeleteSectionPayload) => courseService.deleteSection(payload),
);
export const reorderSectionsThunk = createApiMutationThunk(
  "courses/reorderSectionsThunk",
  (payload: ReorderSectionsPayload) => courseService.reorderSections(payload),
);
export const addTopicThunk = createApiMutationThunk(
  "courses/addTopicThunk",
  (payload: AddTopicPayload) => courseService.addTopic(payload),
);
export const updateTopicThunk = createApiMutationThunk(
  "courses/updateTopicThunk",
  (payload: UpdateTopicPayload) => courseService.updateTopic(payload),
);
export const deleteTopicThunk = createApiMutationThunk(
  "courses/deleteTopicThunk",
  (payload: DeleteTopicPayload) => courseService.deleteTopic(payload),
);
export const reorderTopicsThunk = createApiMutationThunk(
  "courses/reorderTopicsThunk",
  (payload: ReorderTopicsPayload) => courseService.reorderTopics(payload),
);
export const attachConceptThunk = createApiMutationThunk(
  "courses/attachConceptThunk",
  (payload: AttachConceptPayload) => courseService.attachConcept(payload),
);
export const detachConceptThunk = createApiMutationThunk(
  "courses/detachConceptThunk",
  (payload: DetachConceptPayload) => courseService.detachConcept(payload),
);
export const replaceTopicConceptThunk = createApiMutationThunk(
  "courses/replaceTopicConceptThunk",
  (payload: ReplaceConceptPayload) =>
    courseService.replaceTopicConcept(payload),
);
export const reorderTopicConceptsThunk = createApiMutationThunk(
  "courses/reorderTopicConceptsThunk",
  (payload: ReorderTopicConceptsPayload) =>
    courseService.reorderTopicConcepts(payload),
);

const courseSlice = createSlice({
  name: "courses",
  initialState,
  reducers: {
    addCourse(state, action: PayloadAction<Course>) {
      applyUpsertCourse(state, action.payload);
    },
    updateCourse(state, action: PayloadAction<UpdateCoursePayload>) {
      applyUpdateCourse(state, action.payload);
    },
    publishCourse(state, action: PayloadAction<{ courseId: string }>) {
      applyPublishCourse(state, action.payload.courseId);
    },
    unpublishCourse(state, action: PayloadAction<{ courseId: string }>) {
      applyUnpublishCourse(state, action.payload.courseId);
    },
    deleteCourse(state, action: PayloadAction<string>) {
      state.courses = state.courses.filter(
        (course) => course.id !== action.payload,
      );
    },
    addChapter(state, action: PayloadAction<AddChapterPayload>) {
      applyAddChapter(state, action.payload);
    },
    updateChapter(state, action: PayloadAction<UpdateChapterPayload>) {
      applyUpdateChapter(state, action.payload);
    },
    deleteChapter(state, action: PayloadAction<DeleteChapterPayload>) {
      applyDeleteChapter(state, action.payload);
    },
    reorderChapters(state, action: PayloadAction<ReorderChaptersPayload>) {
      applyReorderChapters(state, action.payload);
    },
    addSection(state, action: PayloadAction<AddSectionPayload>) {
      applyAddSection(state, action.payload);
    },
    updateSection(state, action: PayloadAction<UpdateSectionPayload>) {
      applyUpdateSection(state, action.payload);
    },
    deleteSection(state, action: PayloadAction<DeleteSectionPayload>) {
      applyDeleteSection(state, action.payload);
    },
    reorderSections(state, action: PayloadAction<ReorderSectionsPayload>) {
      applyReorderSections(state, action.payload);
    },
    addTopic(state, action: PayloadAction<AddTopicPayload>) {
      applyAddTopic(state, action.payload);
    },
    updateTopic(state, action: PayloadAction<UpdateTopicPayload>) {
      applyUpdateTopic(state, action.payload);
    },
    deleteTopic(state, action: PayloadAction<DeleteTopicPayload>) {
      applyDeleteTopic(state, action.payload);
    },
    reorderTopics(state, action: PayloadAction<ReorderTopicsPayload>) {
      applyReorderTopics(state, action.payload);
    },
    attachConcept(state, action: PayloadAction<AttachConceptPayload>) {
      applyAttachConcept(state, action.payload);
    },
    detachConcept(state, action: PayloadAction<DetachConceptPayload>) {
      applyDetachConcept(state, action.payload);
    },
    replaceTopicConcept(state, action: PayloadAction<ReplaceConceptPayload>) {
      applyReplaceTopicConcept(state, action.payload);
    },
    reorderTopicConcepts(
      state,
      action: PayloadAction<ReorderTopicConceptsPayload>,
    ) {
      applyReorderTopicConcepts(state, action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCoursesThunk.fulfilled, (state, action) => {
        state.courses = action.payload;
        state.loading = false;
        state.error = null;
      })
      .addCase(createCourseThunk.fulfilled, (state, action) => {
        applyUpsertCourse(state, action.payload);
        state.loading = false;
        state.error = null;
      })
      .addCase(updateCourseThunk.fulfilled, (state, action) => {
        applyUpsertCourse(state, action.payload);
        state.loading = false;
        state.error = null;
      })
      .addCase(publishCourseThunk.fulfilled, (state, action) => {
        applyUpsertCourse(state, action.payload);
        state.loading = false;
        state.error = null;
      })
      .addCase(unpublishCourseThunk.fulfilled, (state, action) => {
        applyUpsertCourse(state, action.payload);
        state.loading = false;
        state.error = null;
      })
      .addCase(deleteCourseThunk.fulfilled, (state, action) => {
        state.courses = state.courses.filter(
          (course) => course.id !== action.payload,
        );
        state.loading = false;
        state.error = null;
      })
      .addCase(addChapterThunk.fulfilled, (state, action) => {
        applyAddChapter(state, action.payload);
        state.loading = false;
        state.error = null;
      })
      .addCase(updateChapterThunk.fulfilled, (state, action) => {
        applyUpdateChapter(state, action.payload);
        state.loading = false;
        state.error = null;
      })
      .addCase(deleteChapterThunk.fulfilled, (state, action) => {
        applyDeleteChapter(state, action.payload);
        state.loading = false;
        state.error = null;
      })
      .addCase(reorderChaptersThunk.fulfilled, (state, action) => {
        applyReorderChapters(state, action.payload);
        state.loading = false;
        state.error = null;
      })
      .addCase(addSectionThunk.fulfilled, (state, action) => {
        applyAddSection(state, action.payload);
        state.loading = false;
        state.error = null;
      })
      .addCase(updateSectionThunk.fulfilled, (state, action) => {
        applyUpdateSection(state, action.payload);
        state.loading = false;
        state.error = null;
      })
      .addCase(deleteSectionThunk.fulfilled, (state, action) => {
        applyDeleteSection(state, action.payload);
        state.loading = false;
        state.error = null;
      })
      .addCase(reorderSectionsThunk.fulfilled, (state, action) => {
        applyReorderSections(state, action.payload);
        state.loading = false;
        state.error = null;
      })
      .addCase(addTopicThunk.fulfilled, (state, action) => {
        applyAddTopic(state, action.payload);
        state.loading = false;
        state.error = null;
      })
      .addCase(updateTopicThunk.fulfilled, (state, action) => {
        applyUpdateTopic(state, action.payload);
        state.loading = false;
        state.error = null;
      })
      .addCase(deleteTopicThunk.fulfilled, (state, action) => {
        applyDeleteTopic(state, action.payload);
        state.loading = false;
        state.error = null;
      })
      .addCase(reorderTopicsThunk.fulfilled, (state, action) => {
        applyReorderTopics(state, action.payload);
        state.loading = false;
        state.error = null;
      })
      .addCase(attachConceptThunk.fulfilled, (state, action) => {
        applyAttachConcept(state, action.payload);
        state.loading = false;
        state.error = null;
      })
      .addCase(detachConceptThunk.fulfilled, (state, action) => {
        applyDetachConcept(state, action.payload);
        state.loading = false;
        state.error = null;
      })
      .addCase(replaceTopicConceptThunk.fulfilled, (state, action) => {
        applyReplaceTopicConcept(state, action.payload);
        state.loading = false;
        state.error = null;
      })
      .addCase(reorderTopicConceptsThunk.fulfilled, (state, action) => {
        applyReorderTopicConcepts(state, action.payload);
        state.loading = false;
        state.error = null;
      })
      .addCase(deleteConcept, (state, action) => {
        removeConceptIdsFromCourseTree(
          state.courses,
          new Set([action.payload]),
        );
      })
      .addCase(deleteConceptThunk.fulfilled, (state, action) => {
        removeConceptIdsFromCourseTree(
          state.courses,
          new Set([action.payload]),
        );
      })
      .addCase(deleteMultipleConcepts, (state, action) => {
        removeConceptIdsFromCourseTree(state.courses, new Set(action.payload));
      })
      .addCase(bootstrapFromServer.fulfilled, (state, action) => {
        state.courses = action.payload.courses.courses;
        state.loading = false;
        state.error = null;
      })
      .addCase(hydrateFromStorage, (state, action) => {
        if (action.payload.courses) {
          state.courses = action.payload.courses.courses;
        }
      })
      .addMatcher(
        (action) =>
          action.type.startsWith("courses/") &&
          action.type.endsWith("/pending"),
        (state) => {
          state.loading = true;
          state.error = null;
        },
      )
      .addMatcher(
        (action): action is PayloadAction<string | undefined> =>
          action.type.startsWith("courses/") &&
          action.type.endsWith("/rejected"),
        (state, action) => {
          state.loading = false;
          state.error = action.payload ?? "Course request failed.";
        },
      );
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
