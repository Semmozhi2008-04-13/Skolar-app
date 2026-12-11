export type CourseLevel = "Beginner" | "Medium" | "Advanced";

export type CourseStatus = "draft" | "published";

export interface Topic {
  id: string;
  title: string;
  content: string;
  conceptIds: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface Section {
  id: string;
  title: string;
  description?: string;
  topics: Topic[];
  conceptIds?: string[];
}

export interface Chapter {
  id: string;
  title: string;
  description?: string;
  sections: Section[];
}

export interface Course {
  id: string;
  title: string;
  description: string;
  category: string;
  level: CourseLevel;
  color: string;
  coverImage?: string;
  creatorId: string;
  creatorName: string;
  status: CourseStatus;
  createdAt: string;
  updatedAt?: string;
  publishedAt?: string;
  chapters: Chapter[];
}

export interface CourseState {
  courses: Course[];
  loading?: boolean;
  error?: string | null;
}

export interface UpdateCoursePayload {
  courseId: string;
  changes: Partial<
    Pick<
      Course,
      | "title"
      | "description"
      | "category"
      | "level"
      | "color"
      | "coverImage"
      | "status"
      | "publishedAt"
      | "updatedAt"
    >
  >;
}

export interface AddChapterPayload {
  courseId: string;
  chapter: Chapter;
}

export interface UpdateChapterPayload {
  courseId: string;
  chapterId: string;
  changes: Partial<Pick<Chapter, "title" | "description">>;
}

export interface DeleteChapterPayload {
  courseId: string;
  chapterId: string;
}

export interface AddSectionPayload {
  courseId: string;
  chapterId: string;
  section: Section;
}

export interface UpdateSectionPayload {
  courseId: string;
  chapterId: string;
  sectionId: string;
  changes: Partial<Pick<Section, "title" | "description">>;
}

export interface DeleteSectionPayload {
  courseId: string;
  chapterId: string;
  sectionId: string;
}

export interface AddTopicPayload {
  courseId: string;
  chapterId: string;
  sectionId: string;
  topic: Topic;
}

export interface UpdateTopicPayload {
  courseId: string;
  chapterId: string;
  sectionId: string;
  topicId: string;
  changes: Partial<Pick<Topic, "title" | "content" | "updatedAt">>;
}

export interface DeleteTopicPayload {
  courseId: string;
  chapterId: string;
  sectionId: string;
  topicId: string;
}

export interface ReorderTopicsPayload {
  courseId: string;
  chapterId: string;
  sectionId: string;
  fromIndex: number;
  toIndex: number;
}

export interface AttachConceptPayload {
  courseId: string;
  chapterId: string;
  sectionId: string;
  topicId?: string;
  conceptIds: string[];
}

export interface DetachConceptPayload {
  courseId: string;
  chapterId: string;
  sectionId: string;
  topicId?: string;
  conceptId: string;
}

export interface ReplaceConceptPayload {
  courseId: string;
  chapterId: string;
  sectionId: string;
  topicId: string;
  oldConceptId: string;
  newConceptId: string;
}

export interface ReorderTopicConceptsPayload {
  courseId: string;
  chapterId: string;
  sectionId: string;
  topicId: string;
  fromIndex: number;
  toIndex: number;
}

export interface ReorderChaptersPayload {
  courseId: string;
  fromIndex: number;
  toIndex: number;
}

export interface ReorderSectionsPayload {
  courseId: string;
  chapterId: string;
  fromIndex: number;
  toIndex: number;
}
