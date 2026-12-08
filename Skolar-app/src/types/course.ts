
export interface Topic {
  id: string;
  title: string;
  content: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Section {
  id: string;
  title: string;
  topics: Topic[];
  conceptIds?: string[];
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
  category: string;
  color: string;
  createdAt: string;
  updatedAt?: string;
  chapters: Chapter[];
}

export interface CourseState {
  courses: Course[];
}

export interface UpdateTopicPayload {
  courseId: string;
  chapterId: string;
  sectionId: string;
  topicId: string;
  changes: Partial<Pick<Topic, "title" | "content" | "updatedAt">>;
}
