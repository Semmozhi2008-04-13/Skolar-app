import type { Middleware } from "@reduxjs/toolkit";
import type { NavigateFunction } from "react-router-dom";
import {
  switchUserProfile,
  switchUserProfileThunk,
} from "../features/auth/authSlice";
import { deleteCourse, deleteCourseThunk } from "../features/courses/courseSlice";
import {
  navigateBack,
  navigateTo,
  type RouterState,
} from "../features/router/routerSlice";
import type { AuthState } from "../types/auth";

let navigateHandler: NavigateFunction | null = null;

export function setRouterNavigate(navigate: NavigateFunction | null): void {
  navigateHandler = navigate;
}

export const routerMiddleware: Middleware = (storeApi) => (next) => (action) => {
  const result = next(action);

  if (!navigateHandler) {
    return result;
  }

  if (navigateTo.match(action)) {
    if (typeof action.payload === "string") {
      void navigateHandler(action.payload);
    } else {
      void navigateHandler(action.payload.to, {
        replace: action.payload.replace,
      });
    }
    return result;
  }

  if (navigateBack.match(action)) {
    void navigateHandler(-1);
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
      void navigateHandler("/dashboard", { replace: true });
    }
  }

  if (
    deleteCourse.match(action) ||
    deleteCourseThunk.fulfilled.match(action)
  ) {
    const deletedCourseId = action.payload;
    if (currentPath.startsWith(`/courses/${deletedCourseId}`)) {
      void navigateHandler("/dashboard", { replace: true });
    }
  }

  return result;
};
