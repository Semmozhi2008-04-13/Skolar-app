import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";
import { getApiErrorMessage, progressService } from "../../services";
import { hydrateFromStorage } from "../../store/actions";
import type {
  LearningProgress,
  ProgressState,
  ResetCourseProgressPayload,
  SetLastStudiedTopicPayload,
  ToggleTopicCompletedPayload,
} from "../../types/progress";
import { deleteCourse, deleteCourseThunk } from "../courses/courseSlice";
import { bootstrapFromServer } from "../sync/syncSlice";

const initialState: ProgressState = {
  records: [],
  loading: false,
  error: null,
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

function applySetLastStudiedTopic(
  state: ProgressState,
  payload: SetLastStudiedTopicPayload,
): void {
  const { learnerId, courseId, topicId } = payload;
  const record = findOrCreateRecord(state.records, learnerId, courseId);
  record.lastStudiedTopicId = topicId;
  record.updatedAt = new Date().toISOString();
}

function applyToggleTopicCompleted(
  state: ProgressState,
  payload: ToggleTopicCompletedPayload,
): void {
  const { learnerId, courseId, topicId, completed } = payload;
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
}

export const setLastStudiedTopicThunk = createAsyncThunk<
  SetLastStudiedTopicPayload,
  SetLastStudiedTopicPayload,
  { rejectValue: string }
>("progress/setLastStudiedTopicThunk", async (payload, { rejectWithValue }) => {
  try {
    await progressService.setLastStudiedTopic(payload);
    return payload;
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error));
  }
});

export const toggleTopicCompletedThunk = createAsyncThunk<
  ToggleTopicCompletedPayload,
  ToggleTopicCompletedPayload,
  { rejectValue: string }
>("progress/toggleTopicCompletedThunk", async (payload, { rejectWithValue }) => {
  try {
    await progressService.toggleTopicCompleted(payload);
    return payload;
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error));
  }
});

export const resetCourseProgressThunk = createAsyncThunk<
  ResetCourseProgressPayload,
  ResetCourseProgressPayload,
  { rejectValue: string }
>("progress/resetCourseProgressThunk", async (payload, { rejectWithValue }) => {
  try {
    await progressService.resetCourseProgress(payload);
    return payload;
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error));
  }
});

const progressSlice = createSlice({
  name: "progress",
  initialState,
  reducers: {
    setLastStudiedTopic(
      state,
      action: PayloadAction<SetLastStudiedTopicPayload>,
    ) {
      applySetLastStudiedTopic(state, action.payload);
    },

    toggleTopicCompleted(
      state,
      action: PayloadAction<ToggleTopicCompletedPayload>,
    ) {
      applyToggleTopicCompleted(state, action.payload);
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
    builder
      .addCase(setLastStudiedTopicThunk.fulfilled, (state, action) => {
        applySetLastStudiedTopic(state, action.payload);
        state.loading = false;
        state.error = null;
      })
      .addCase(toggleTopicCompletedThunk.fulfilled, (state, action) => {
        applyToggleTopicCompleted(state, action.payload);
        state.loading = false;
        state.error = null;
      })
      .addCase(resetCourseProgressThunk.fulfilled, (state, action) => {
        const { learnerId, courseId } = action.payload;
        state.records = state.records.filter(
          (item) =>
            !(item.learnerId === learnerId && item.courseId === courseId),
        );
        state.loading = false;
        state.error = null;
      })
      .addCase(deleteCourse, (state, action) => {
        state.records = state.records.filter(
          (record) => record.courseId !== action.payload,
        );
      })
      .addCase(deleteCourseThunk.fulfilled, (state, action) => {
        state.records = state.records.filter(
          (record) => record.courseId !== action.payload,
        );
      })
      .addCase(bootstrapFromServer.fulfilled, (state, action) => {
        state.records = action.payload.progress.records;
        state.loading = false;
        state.error = null;
      })
      .addCase(hydrateFromStorage, (state, action) => {
        if (action.payload.progress) {
          state.records = action.payload.progress.records;
        }
      })
      .addMatcher(
        (action) =>
          action.type.startsWith("progress/") &&
          action.type.endsWith("/pending"),
        (state) => {
          state.loading = true;
          state.error = null;
        },
      )
      .addMatcher(
        (action): action is PayloadAction<string | undefined> =>
          action.type.startsWith("progress/") &&
          action.type.endsWith("/rejected"),
        (state, action) => {
          state.loading = false;
          state.error = action.payload ?? "Progress request failed.";
        },
      );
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
