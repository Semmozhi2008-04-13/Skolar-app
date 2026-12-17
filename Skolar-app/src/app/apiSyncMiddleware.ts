import { isFulfilled, isRejected, type Middleware } from "@reduxjs/toolkit";
import { toaster } from "../components/ui/toaster";
import { queryClient, queryKeys } from "../queries/queryClient";

const THUNK_PREFIXES = ["auth/", "courses/", "concepts/", "progress/"];

function isApiThunkAction(actionType: string): boolean {
  return THUNK_PREFIXES.some((prefix) => actionType.startsWith(prefix));
}

export const apiSyncMiddleware: Middleware = () => (next) => (action) => {
  const result = next(action);

  if (typeof window === "undefined") {
    return result;
  }

  if (isFulfilled(action) && isApiThunkAction(action.type)) {
    void queryClient.invalidateQueries({ queryKey: queryKeys.health });
    void queryClient.invalidateQueries({ queryKey: queryKeys.workspaceState });
    if (action.type.startsWith("courses/")) {
      void queryClient.invalidateQueries({ queryKey: queryKeys.courses });
    }
    if (action.type.startsWith("concepts/")) {
      void queryClient.invalidateQueries({ queryKey: queryKeys.concepts });
    }
  }

  if (isRejected(action) && isApiThunkAction(action.type)) {
    const message =
      typeof action.payload === "string"
        ? action.payload
        : action.error.message ?? "Could not sync with server.";

    toaster.create({
      title: "Backend sync failed",
      description: message,
      type: "error",
    });
  }

  return result;
};
