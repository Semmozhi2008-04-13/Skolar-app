
import { combineReducers, configureStore } from "@reduxjs/toolkit";

import courseReducer from "../features/courses/courseSlice";
import conceptReducer from "../features/concepts/conceptsSlice";

import {
  loadPersistedState,
  savePersistedState,
} from "./persistance";

const rootReducer = combineReducers({
  courses: courseReducer,
  concepts: conceptReducer,
});

export type RootState = ReturnType<typeof rootReducer>;

const persistedState = loadPersistedState<Partial<RootState>>({});

export const store = configureStore({
  reducer: rootReducer,
  preloadedState: {
    courses: persistedState.courses,
    concepts: persistedState.concepts,
  },
});

store.subscribe(() => {
  savePersistedState(store.getState());
});

export type AppDispatch = typeof store.dispatch;
