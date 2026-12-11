export interface LearningProgress {
  learnerId: string;
  courseId: string;
  completedTopicIds: string[];
  lastStudiedTopicId: string | null;
  updatedAt: string;
}

export interface ProgressState {
  records: LearningProgress[];
  loading?: boolean;
  error?: string | null;
}

export interface SetLastStudiedTopicPayload {
  learnerId: string;
  courseId: string;
  topicId: string;
}

export interface ToggleTopicCompletedPayload {
  learnerId: string;
  courseId: string;
  topicId: string;
  completed?: boolean;
}

export interface ResetCourseProgressPayload {
  learnerId: string;
  courseId: string;
}
