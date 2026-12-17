import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  },
});

export const queryKeys = {
  health: ["health"] as const,
  storageHealth: ["health", "storage"] as const,
  workspaceState: ["workspaceState"] as const,
  courses: ["courses"] as const,
  concepts: ["concepts"] as const,
};
