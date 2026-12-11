import type {
  ResetCourseProgressPayload,
  SetLastStudiedTopicPayload,
  ToggleTopicCompletedPayload,
} from "../types/progress";
import { apiClient } from "./courseService";

export const progressService = {
  async setLastStudiedTopic(payload: SetLastStudiedTopicPayload): Promise<void> {
    await apiClient.put("/progress/last-studied", payload);
  },

  async toggleTopicCompleted(
    payload: ToggleTopicCompletedPayload,
  ): Promise<void> {
    await apiClient.put("/progress/toggle-completed", payload);
  },

  async resetCourseProgress(payload: ResetCourseProgressPayload): Promise<void> {
    await apiClient.delete(
      `/progress/${payload.learnerId}/${payload.courseId}`,
    );
  },
};
