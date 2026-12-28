import { createAction } from "@reduxjs/toolkit";
import type { AuthState } from "../types/auth";
import type { ConceptState } from "../types/concept";
import type { CourseState } from "../types/course";
import type { ProgressState } from "../types/progress";

export interface HydrateStoragePayload {
  auth?: AuthState;
  courses?: CourseState;
  concepts?: ConceptState;
  progress?: ProgressState;
}

export const hydrateFromStorage = createAction<HydrateStoragePayload>(
  "app/hydrateFromStorage",
);
