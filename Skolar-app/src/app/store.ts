import { combineReducers, configureStore } from "@reduxjs/toolkit";

import authReducer from "../features/auth/authSlice";
import conceptReducer from "../features/concepts/conceptSlice";
import courseReducer from "../features/courses/courseSlice";
import progressReducer from "../features/progress/progressSlice";
import routerReducer from "../features/router/routerSlice";
import syncReducer from "../features/sync/syncSlice";
import { apiSyncMiddleware } from "./apiSyncMiddleware";
import { loadPersistedState, savePersistedState } from "./persistence";
import { routerMiddleware } from "./routerMiddleware";

const rootReducer = combineReducers({
  auth: authReducer,
  courses: courseReducer,
  concepts: conceptReducer,
  progress: progressReducer,
  router: routerReducer,
  sync: syncReducer,
});

export type RootState = ReturnType<typeof rootReducer>;

const persistedState = loadPersistedState();

const preloadedState: Partial<RootState> = {};
if (persistedState.auth) {
  preloadedState.auth = persistedState.auth;
}
if (persistedState.courses) {
  preloadedState.courses = persistedState.courses;
}
if (persistedState.concepts) {
  preloadedState.concepts = persistedState.concepts;
}
if (persistedState.progress) {
  preloadedState.progress = persistedState.progress;
}

export const store = configureStore({
  reducer: rootReducer,
  preloadedState,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(apiSyncMiddleware, routerMiddleware),
});

savePersistedState({
  auth: store.getState().auth,
  courses: store.getState().courses,
  concepts: store.getState().concepts,
  progress: store.getState().progress,
});

store.subscribe(() => {
  const current = store.getState();
  savePersistedState({
    auth: current.auth,
    courses: current.courses,
    concepts: current.concepts,
    progress: current.progress,
  });
});

export type AppDispatch = typeof store.dispatch;
