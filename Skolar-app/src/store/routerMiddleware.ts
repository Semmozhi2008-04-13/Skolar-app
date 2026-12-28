import type { Middleware } from "@reduxjs/toolkit";
import {
  switchUserProfile,
  switchUserProfileThunk,
} from "../features/auth/authSlice";
import {
  deleteCourse,
  deleteCourseThunk,
} from "../features/courses/courseSlice";
import {
  navigateBack,
  navigateTo,
  type RouterState,
} from "../features/router/routerSlice";
import type { AuthState } from "../types/auth";

export interface RouterNavigateAdapter {
  push: (path: string) => void;
  replace: (path: string) => void;
  back: () => void;
}

let navigateHandler: RouterNavigateAdapter | null = null;

export function setRouterNavigate(handler: RouterNavigateAdapter | null): void {
  navigateHandler = handler;
}

export const routerMiddleware: Middleware = (storeApi) => (next) => (action) => {
  const result = next(action);

  if (!navigateHandler) {
    return result;
  }

  if (navigateTo.match(action)) {
    if (typeof action.payload === "string") {
      navigateHandler.push(action.payload);
    } else if (action.payload.replace) {
      navigateHandler.replace(action.payload.to);
    } else {
      navigateHandler.push(action.payload.to);
    }
    return result;
  }

  if (navigateBack.match(action)) {
    navigateHandler.back();
    return result;
  }

  const state = storeApi.getState() as {
    auth: AuthState;
    router: RouterState;
  };
  const currentPath = state.router?.currentPath ?? "";

  if (
    (switchUserProfile.match(action) ||
      switchUserProfileThunk.fulfilled.match(action)) &&
    state.auth.currentUser.role === "learner"
  ) {
    const isCreatorOnlyRoute =
      currentPath === "/courses/create" ||
      currentPath === "/my-courses" ||
      currentPath === "/concepts" ||
      currentPath.endsWith("/builder") ||
      currentPath.endsWith("/preview");

    if (isCreatorOnlyRoute) {
      navigateHandler.replace("/dashboard");
    }
  }

  if (
    deleteCourse.match(action) ||
    deleteCourseThunk.fulfilled.match(action)
  ) {
    const deletedCourseId = action.payload;
    if (currentPath.startsWith(`/courses/${deletedCourseId}`)) {
      navigateHandler.replace("/dashboard");
    }
  }

  return result;
};
