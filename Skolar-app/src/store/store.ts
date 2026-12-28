import { combineReducers, configureStore } from "@reduxjs/toolkit";

import authReducer from "../features/auth/authSlice";
import conceptReducer from "../features/concepts/conceptSlice";
import courseReducer from "../features/courses/courseSlice";
import progressReducer from "../features/progress/progressSlice";
import routerReducer from "../features/router/routerSlice";
import syncReducer from "../features/sync/syncSlice";
import { apiSyncMiddleware } from "./apiSyncMiddleware";
import { savePersistedState } from "./persistence";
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

let persistenceEnabled = false;

export function enableClientPersistence(): void {
  persistenceEnabled = true;
}

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(apiSyncMiddleware, routerMiddleware),
});

store.subscribe(() => {
  if (!persistenceEnabled || typeof window === "undefined") return;
  const current = store.getState();
  savePersistedState({
    auth: current.auth,
    courses: current.courses,
    concepts: current.concepts,
    progress: current.progress,
  });
});

export type AppDispatch = typeof store.dispatch;
