export interface Concept {
  id: string;
  title: string;
}

export interface Section {
  id: string;
  title: string;
  conceptIds: string[];
}

export interface Chapter {
  id: string;
  title: string;
  sections: Section[];
}

export interface Course {
  id: string;
  title: string;
  description: string;
  chapters: Chapter[];
}

export interface CourseState {
  courses: Course[];
  selectedSectionId: string | null;
}

export type CourseAction =
  | { type: "ADD_COURSE"; payload: { title: string; description: string } }
  | { type: "UPDATE_COURSE"; payload: { courseId: string; title: string; description: string } }
  | { type: "DELETE_COURSE"; payload: { courseId: string } }
  | { type: "ADD_CHAPTER"; payload: { courseId: string; title: string } }
  | { type: "RENAME_CHAPTER"; payload: { courseId: string; chapterId: string; title: string } }
  | { type: "DELETE_CHAPTER"; payload: { courseId: string; chapterId: string } }
  | { type: "ADD_SECTION"; payload: { courseId: string; chapterId: string; title: string } }
  | { type: "RENAME_SECTION"; payload: { courseId: string; chapterId: string; sectionId: string; title: string } }
  | { type: "DELETE_SECTION"; payload: { courseId: string; chapterId: string; sectionId: string } }
  | { type: "SELECT_SECTION"; payload: { sectionId: string | null } }
  | { type: "ADD_CONCEPT"; payload: { courseId: string; chapterId: string; sectionId: string; conceptId: string } }
  | { type: "REMOVE_CONCEPT"; payload: { courseId: string; chapterId: string; sectionId: string; conceptId: string } };
