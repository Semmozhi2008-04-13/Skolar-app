import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Chapter, Course, Section, Topic } from "../../types/course";

interface CoursesState {
  courses: Course[];
}

const STORAGE_KEY = "skolar-courses";

function loadInitialCourses(): Course[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved) as Course[];
  } catch {
    // If stored data is invalid, start with the sample course below.
  }

  return [
    {
      id: "course-react",
      title: "Complete React Development",
      description: "Learn React from fundamentals to building real applications.",
      category: "Frontend Development",
      color: "#4263eb",
      createdAt: new Date().toISOString(),
      chapters: [
        {
          id: "chapter-fundamentals",
          title: "React Fundamentals",
          sections: [
            {
              id: "section-intro",
              title: "Introduction to React",
              topics: [
                {
                  id: "topic-what-is-react",
                  title: "What is React?",
                  content: "React is a JavaScript library for building user interfaces. It encourages developers to compose interfaces from small, reusable components.",
                  updatedAt: new Date().toISOString(),
                },
              ],
            },
          ],
        },
      ],
    },
  ];
}

const initialState: CoursesState = {
  courses: loadInitialCourses(),
};

const courseSlice = createSlice({
  name: "courses",
  initialState,
  reducers: {
    addCourse: (state, action: PayloadAction<Course>) => {
      state.courses.unshift(action.payload);
    },
    updateCourse: (
      state,
      action: PayloadAction<{ courseId: string; changes: Partial<Course> }>,
    ) => {
      const course = state.courses.find((item) => item.id === action.payload.courseId);
      if (course) Object.assign(course, action.payload.changes);
    },
    deleteCourse: (state, action: PayloadAction<string>) => {
      state.courses = state.courses.filter((course) => course.id !== action.payload);
    },
    addChapter: (
      state,
      action: PayloadAction<{ courseId: string; chapter: Chapter }>,
    ) => {
      const course = state.courses.find((item) => item.id === action.payload.courseId);
      course?.chapters.push(action.payload.chapter);
    },
    renameChapter: (
      state,
      action: PayloadAction<{ courseId: string; chapterId: string; title: string }>,
    ) => {
      const chapter = state.courses
        .find((course) => course.id === action.payload.courseId)
        ?.chapters.find((item) => item.id === action.payload.chapterId);
      if (chapter) chapter.title = action.payload.title;
    },
    deleteChapter: (
      state,
      action: PayloadAction<{ courseId: string; chapterId: string }>,
    ) => {
      const course = state.courses.find((item) => item.id === action.payload.courseId);
      if (course) {
        course.chapters = course.chapters.filter(
          (chapter) => chapter.id !== action.payload.chapterId,
        );
      }
    },
    addSection: (
      state,
      action: PayloadAction<{ courseId: string; chapterId: string; section: Section }>,
    ) => {
      const chapter = state.courses
        .find((course) => course.id === action.payload.courseId)
        ?.chapters.find((item) => item.id === action.payload.chapterId);
      chapter?.sections.push(action.payload.section);
    },
    renameSection: (
      state,
      action: PayloadAction<{ courseId: string; chapterId: string; sectionId: string; title: string }>,
    ) => {
      const section = state.courses
        .find((course) => course.id === action.payload.courseId)
        ?.chapters.find((chapter) => chapter.id === action.payload.chapterId)
        ?.sections.find((item) => item.id === action.payload.sectionId);
      if (section) section.title = action.payload.title;
    },
    deleteSection: (
      state,
      action: PayloadAction<{ courseId: string; chapterId: string; sectionId: string }>,
    ) => {
      const chapter = state.courses
        .find((course) => course.id === action.payload.courseId)
        ?.chapters.find((item) => item.id === action.payload.chapterId);
      if (chapter) {
        chapter.sections = chapter.sections.filter(
          (section) => section.id !== action.payload.sectionId,
        );
      }
    },
    addTopic: (
      state,
      action: PayloadAction<{ courseId: string; chapterId: string; sectionId: string; topic: Topic }>,
    ) => {
      const section = state.courses
        .find((course) => course.id === action.payload.courseId)
        ?.chapters.find((chapter) => chapter.id === action.payload.chapterId)
        ?.sections.find((item) => item.id === action.payload.sectionId);
      section?.topics.push(action.payload.topic);
    },
    updateTopic: (
      state,
      action: PayloadAction<{ courseId: string; chapterId: string; sectionId: string; topicId: string; changes: Partial<Topic> }>,
    ) => {
      const topic = state.courses
        .find((course) => course.id === action.payload.courseId)
        ?.chapters.find((chapter) => chapter.id === action.payload.chapterId)
        ?.sections.find((section) => section.id === action.payload.sectionId)
        ?.topics.find((item) => item.id === action.payload.topicId);
      if (topic) Object.assign(topic, action.payload.changes);
    },
    deleteTopic: (
      state,
      action: PayloadAction<{ courseId: string; chapterId: string; sectionId: string; topicId: string }>,
    ) => {
      const section = state.courses
        .find((course) => course.id === action.payload.courseId)
        ?.chapters.find((chapter) => chapter.id === action.payload.chapterId)
        ?.sections.find((item) => item.id === action.payload.sectionId);
      if (section) {
        section.topics = section.topics.filter((topic) => topic.id !== action.payload.topicId);
      }
    },
  },
});

export const {
  addCourse,
  updateCourse,
  deleteCourse,
  addChapter,
  renameChapter,
  deleteChapter,
  addSection,
  renameSection,
  deleteSection,
  addTopic,
  updateTopic,
  deleteTopic,
} = courseSlice.actions;

export default courseSlice.reducer;

export const selectCourses = (state: { courses: CoursesState }) => state.courses.courses;
export const selectCourseById = (state: { courses: CoursesState }, courseId: string) =>
  state.courses.courses.find((course) => course.id === courseId);
export { STORAGE_KEY };
