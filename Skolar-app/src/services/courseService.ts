import type {
  AddChapterPayload,
  AddSectionPayload,
  AddTopicPayload,
  AttachConceptPayload,
  Course,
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
} from "../types/course";

const BASE_URL = (process.env.NEXT_PUBLIC_API_URL ?? "/api").replace(/\/+$/, "");
const REQUEST_TIMEOUT_MS = 5000;

export class ApiHttpError extends Error {
  status: number;
  data: unknown;

  constructor(message: string, status: number, data: unknown) {
    super(message);
    this.name = "ApiHttpError";
    this.status = status;
    this.data = data;
  }
}

async function request<T>(
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE",
  path: string,
  body?: unknown,
): Promise<{ data: T }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers: {
        "Content-Type": "application/json",
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    const text = await response.text();
    let parsed: unknown = null;
    if (text) {
      try {
        parsed = JSON.parse(text);
      } catch {
        parsed = text;
      }
    }

    if (!response.ok) {
      const serverMessage =
        typeof parsed === "object" &&
        parsed !== null &&
        "error" in parsed &&
        typeof parsed.error === "string"
          ? parsed.error
          : `Request failed with status ${response.status}`;
      throw new ApiHttpError(serverMessage, response.status, parsed);
    }

    return { data: parsed as T };
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new Error("Request timed out.", { cause: error });
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

export const apiClient = {
  get<T = unknown>(path: string) {
    return request<T>("GET", path);
  },
  post<T = unknown>(path: string, body?: unknown) {
    return request<T>("POST", path, body);
  },
  put<T = unknown>(path: string, body?: unknown) {
    return request<T>("PUT", path, body);
  },
  patch<T = unknown>(path: string, body?: unknown) {
    return request<T>("PATCH", path, body);
  },
  delete<T = unknown>(path: string) {
    return request<T>("DELETE", path);
  },
};

export function getApiErrorMessage(error: unknown): string {
  if (error instanceof ApiHttpError) return error.message;
  if (error instanceof Error) return error.message;
  return "Request failed.";
}

export const courseService = {
  async fetchCourses(): Promise<Course[]> {
    const { data } = await apiClient.get<{ courses: Course[] }>("/courses");
    return data.courses;
  },

  async createCourse(course: Course): Promise<Course> {
    const { data } = await apiClient.post<{ course: Course }>("/courses", course);
    return data.course;
  },

  async updateCourse(payload: UpdateCoursePayload): Promise<Course> {
    const { data } = await apiClient.patch<{ course: Course }>(
      `/courses/${payload.courseId}`,
      payload.changes,
    );
    return data.course;
  },

  async publishCourse(courseId: string): Promise<Course> {
    const { data } = await apiClient.post<{ course: Course }>(
      `/courses/${courseId}/publish`,
    );
    return data.course;
  },

  async unpublishCourse(courseId: string): Promise<Course> {
    const { data } = await apiClient.post<{ course: Course }>(
      `/courses/${courseId}/unpublish`,
    );
    return data.course;
  },

  async deleteCourse(courseId: string): Promise<void> {
    await apiClient.delete(`/courses/${courseId}`);
  },

  async addChapter(payload: AddChapterPayload): Promise<void> {
    await apiClient.post(
      `/courses/${payload.courseId}/chapters`,
      payload.chapter,
    );
  },

  async updateChapter(payload: UpdateChapterPayload): Promise<void> {
    await apiClient.patch(
      `/courses/${payload.courseId}/chapters/${payload.chapterId}`,
      payload.changes,
    );
  },

  async deleteChapter(payload: DeleteChapterPayload): Promise<void> {
    await apiClient.delete(
      `/courses/${payload.courseId}/chapters/${payload.chapterId}`,
    );
  },

  async reorderChapters(payload: ReorderChaptersPayload): Promise<void> {
    await apiClient.put(`/courses/${payload.courseId}/chapters/reorder`, {
      fromIndex: payload.fromIndex,
      toIndex: payload.toIndex,
    });
  },

  async addSection(payload: AddSectionPayload): Promise<void> {
    await apiClient.post(
      `/courses/${payload.courseId}/chapters/${payload.chapterId}/sections`,
      payload.section,
    );
  },

  async updateSection(payload: UpdateSectionPayload): Promise<void> {
    await apiClient.patch(
      `/courses/${payload.courseId}/chapters/${payload.chapterId}/sections/${payload.sectionId}`,
      payload.changes,
    );
  },

  async deleteSection(payload: DeleteSectionPayload): Promise<void> {
    await apiClient.delete(
      `/courses/${payload.courseId}/chapters/${payload.chapterId}/sections/${payload.sectionId}`,
    );
  },

  async reorderSections(payload: ReorderSectionsPayload): Promise<void> {
    await apiClient.put(
      `/courses/${payload.courseId}/chapters/${payload.chapterId}/sections/reorder`,
      {
        fromIndex: payload.fromIndex,
        toIndex: payload.toIndex,
      },
    );
  },

  async addTopic(payload: AddTopicPayload): Promise<void> {
    await apiClient.post(
      `/courses/${payload.courseId}/chapters/${payload.chapterId}/sections/${payload.sectionId}/topics`,
      payload.topic,
    );
  },

  async updateTopic(payload: UpdateTopicPayload): Promise<void> {
    await apiClient.patch(
      `/courses/${payload.courseId}/chapters/${payload.chapterId}/sections/${payload.sectionId}/topics/${payload.topicId}`,
      payload.changes,
    );
  },

  async deleteTopic(payload: DeleteTopicPayload): Promise<void> {
    await apiClient.delete(
      `/courses/${payload.courseId}/chapters/${payload.chapterId}/sections/${payload.sectionId}/topics/${payload.topicId}`,
    );
  },

  async reorderTopics(payload: ReorderTopicsPayload): Promise<void> {
    await apiClient.put(
      `/courses/${payload.courseId}/chapters/${payload.chapterId}/sections/${payload.sectionId}/topics/reorder`,
      {
        fromIndex: payload.fromIndex,
        toIndex: payload.toIndex,
      },
    );
  },

  async attachConcept(payload: AttachConceptPayload): Promise<void> {
    if (!payload.topicId) return;
    await apiClient.post(
      `/courses/${payload.courseId}/chapters/${payload.chapterId}/sections/${payload.sectionId}/topics/${payload.topicId}/concepts`,
      { conceptIds: payload.conceptIds },
    );
  },

  async detachConcept(payload: DetachConceptPayload): Promise<void> {
    if (!payload.topicId) return;
    await apiClient.delete(
      `/courses/${payload.courseId}/chapters/${payload.chapterId}/sections/${payload.sectionId}/topics/${payload.topicId}/concepts/${payload.conceptId}`,
    );
  },

  async replaceTopicConcept(payload: ReplaceConceptPayload): Promise<void> {
    await apiClient.put(
      `/courses/${payload.courseId}/chapters/${payload.chapterId}/sections/${payload.sectionId}/topics/${payload.topicId}/concepts/replace`,
      {
        oldConceptId: payload.oldConceptId,
        newConceptId: payload.newConceptId,
      },
    );
  },

  async reorderTopicConcepts(payload: ReorderTopicConceptsPayload): Promise<void> {
    await apiClient.put(
      `/courses/${payload.courseId}/chapters/${payload.chapterId}/sections/${payload.sectionId}/topics/${payload.topicId}/concepts/reorder`,
      {
        fromIndex: payload.fromIndex,
        toIndex: payload.toIndex,
      },
    );
  },
};
