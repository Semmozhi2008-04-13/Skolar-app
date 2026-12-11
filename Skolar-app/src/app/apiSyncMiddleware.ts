import { isRejected, type Middleware } from "@reduxjs/toolkit";
import { toaster } from "../components/ui/toaster";

const THUNK_PREFIXES = ["auth/", "courses/", "concepts/", "progress/"];

export const apiSyncMiddleware: Middleware = () => (next) => (action) => {
  const result = next(action);

  if (
    typeof window !== "undefined" &&
    isRejected(action) &&
    THUNK_PREFIXES.some((prefix) => action.type.startsWith(prefix))
  ) {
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
