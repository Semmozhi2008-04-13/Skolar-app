"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { QueryClientProvider } from "@tanstack/react-query";
import { Provider as ReduxProvider } from "react-redux";
import { Provider as ChakraProvider } from "../ui/provider";
import { Toaster } from "../ui/toaster";
import { setCurrentRoute } from "../../features/router/routerSlice";
import { bootstrapFromServer } from "../../features/sync/syncSlice";
import { queryClient } from "../../queries/queryClient";
import { hydrateFromStorage } from "../../store/actions";
import { useAppDispatch } from "../../store/hooks";
import { loadPersistedState } from "../../store/persistence";
import { setRouterNavigate } from "../../store/routerMiddleware";
import { enableClientPersistence, store } from "../../store/store";
import { AppLayout } from "../layout/AppLayout";

function RouterAndSyncBridge({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    setRouterNavigate({
      push: (path) => router.push(path),
      replace: (path) => router.replace(path),
      back: () => router.back(),
    });
    return () => {
      setRouterNavigate(null);
    };
  }, [router]);

  useEffect(() => {
    if (pathname) {
      dispatch(setCurrentRoute(pathname));
    }
  }, [dispatch, pathname]);

  useEffect(() => {
    const persisted = loadPersistedState();
    if (
      persisted.auth ||
      persisted.courses ||
      persisted.concepts ||
      persisted.progress
    ) {
      dispatch(hydrateFromStorage(persisted));
    }
    enableClientPersistence();
    void dispatch(bootstrapFromServer());
  }, [dispatch]);

  return (
    <>
      <Toaster />
      <AppLayout>{children}</AppLayout>
    </>
  );
}

export function SkolarProviders({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <ReduxProvider store={store}>
        <ChakraProvider>
          <RouterAndSyncBridge>{children}</RouterAndSyncBridge>
        </ChakraProvider>
      </ReduxProvider>
    </QueryClientProvider>
  );
}
