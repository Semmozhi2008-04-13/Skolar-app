import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type {
  LearningProgress,
  ProgressState,
  ResetCourseProgressPayload,
  SetLastStudiedTopicPayload,
  ToggleTopicCompletedPayload,
} from "../../types/progress";
import { deleteCourse } from "../courses/courseSlice";

const initialState: ProgressState = {
  records: [],
};

function findOrCreateRecord(
  records: LearningProgress[],
  learnerId: string,
  courseId: string,
): LearningProgress {
  let record = records.find(
    (item) => item.learnerId === learnerId && item.courseId === courseId,
  );
  if (!record) {
    record = {
      learnerId,
      courseId,
      completedTopicIds: [],
      lastStudiedTopicId: null,
      updatedAt: new Date().toISOString(),
    };
    records.push(record);
  }
  return record;
}

const progressSlice = createSlice({
  name: "progress",
  initialState,
  reducers: {
    setLastStudiedTopic(
      state,
      action: PayloadAction<SetLastStudiedTopicPayload>,
    ) {
      const { learnerId, courseId, topicId } = action.payload;
      const record = findOrCreateRecord(state.records, learnerId, courseId);
      record.lastStudiedTopicId = topicId;
      record.updatedAt = new Date().toISOString();
    },

    toggleTopicCompleted(
      state,
      action: PayloadAction<ToggleTopicCompletedPayload>,
    ) {
      const { learnerId, courseId, topicId, completed } = action.payload;
      const record = findOrCreateRecord(state.records, learnerId, courseId);
      const set = new Set(record.completedTopicIds);
      const shouldComplete = completed ?? !set.has(topicId);

      if (shouldComplete) {
        set.add(topicId);
      } else {
        set.delete(topicId);
      }

      record.completedTopicIds = Array.from(set);
      record.lastStudiedTopicId = topicId;
      record.updatedAt = new Date().toISOString();
    },

    resetCourseProgress(
      state,
      action: PayloadAction<ResetCourseProgressPayload>,
    ) {
      const { learnerId, courseId } = action.payload;
      state.records = state.records.filter(
        (item) =>
          !(item.learnerId === learnerId && item.courseId === courseId),
      );
    },
  },
  extraReducers: (builder) => {
    builder.addCase(deleteCourse, (state, action) => {
      state.records = state.records.filter(
        (record) => record.courseId !== action.payload,
      );
    });
  },
});

export const {
  setLastStudiedTopic,
  toggleTopicCompleted,
  resetCourseProgress,
} = progressSlice.actions;

export default progressSlice.reducer;

export const selectProgressRecords = (state: { progress: ProgressState }) =>
  state.progress.records;

export const selectCourseProgress = (
  state: { progress: ProgressState },
  learnerId: string,
  courseId: string,
) =>
  state.progress.records.find(
    (record) =>
      record.learnerId === learnerId && record.courseId === courseId,
  );
