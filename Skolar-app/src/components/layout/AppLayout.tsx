"use client";

import { useState, useSyncExternalStore, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  Cloud,
  CloudOff,
  Database,
  GraduationCap,
  Menu as MenuIcon,
  Moon,
  RefreshCw,
  Sun,
  UserCheck,
} from "lucide-react";
import { useTheme } from "../ui/provider";
import {
  Badge,
  Box,
  Button,
  Drawer,
  Flex,
  HStack,
  IconButton,
  Menu,
  Portal,
  Text,
  VStack,
} from "@chakra-ui/react";

import { useAppDispatch, useAppSelector } from "../../store/hooks";
import {
  selectAvailableProfiles,
  selectCurrentUser,
  switchUserProfileThunk,
} from "../../features/auth/authSlice";
import {
  bootstrapFromServer,
  selectSyncStatus,
} from "../../features/sync/syncSlice";
import { queryClient, queryKeys } from "../../queries/queryClient";
import { useServerHealthQuery } from "../../queries/useSkolarQueries";
import { toaster } from "../ui/toaster";
import { Sidebar } from "./Sidebar";

const subscribeNoop = () => () => {};

export function AppLayout({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch();
  const currentUser = useAppSelector(selectCurrentUser);
  const profiles = useAppSelector(selectAvailableProfiles);
  const sync = useAppSelector(selectSyncStatus);
  const healthQuery = useServerHealthQuery();
  const liveHealth = healthQuery.data ?? sync.health;
  const isConnected =
    healthQuery.isSuccess || sync.status === "connected";

  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname() ?? "/dashboard";
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(subscribeNoop, () => true, () => false);
  const isDark = mounted && resolvedTheme === "dark";

  const pageLabel = pathname.endsWith("/study")
    ? "Read Mode · Study"
    : pathname.endsWith("/preview")
      ? "Course Preview"
      : pathname.endsWith("/builder")
        ? "Course Builder"
        : pathname === "/courses/create"
          ? "Create Course"
          : pathname === "/my-courses"
            ? "My Courses"
            : pathname === "/concepts"
              ? "Concept Library"
              : "Course Discovery";

  function handleSwitchProfile(profileId: string) {
    const target = profiles.find((p) => p.id === profileId);
    if (!target || target.id === currentUser.id) return;
    void dispatch(switchUserProfileThunk(profileId));
    toaster.create({
      title: `Switched to ${target.name}`,
      description: `Active role: ${target.role === "creator" ? "Course Creator" : "Learner"}`,
      type: "info",
    });
  }

  return (
    <Flex
      minH="100vh"
      bg="appBg"
      color="fg"
      direction={{ base: "column", lg: "row" }}
      className="transition-colors duration-200 dark:bg-skolar-bg dark:text-skolar-text"
    >
      {/* Desktop Sidebar */}
      <Box
        display={{ base: "none", lg: "block" }}
        w="265px"
        bg="sidebarBg"
        borderRightWidth="1px"
        borderColor="panelBorder"
        flexShrink={0}
        position="sticky"
        top="0"
        h="100vh"
        className="transition-colors duration-200 dark:bg-skolar-sidebar dark:border-skolar-border"
      >
        <Sidebar />
      </Box>

      {/* Main Content */}
      <Box flex="1" minW="0" display="flex" flexDirection="column">
        <Flex
          h="64px"
          px={{ base: "4", md: "8" }}
          bg="sidebarBg"
          borderBottomWidth="1px"
          borderColor="panelBorder"
          align="center"
          justify="space-between"
          gap="4"
          position="sticky"
          top="0"
          zIndex="10"
          className="transition-colors duration-200 dark:bg-skolar-sidebar dark:border-skolar-border"
        >
          <HStack gap="3">
            <IconButton
              aria-label="Open navigation menu"
              variant="ghost"
              size="sm"
              display={{ base: "inline-flex", lg: "none" }}
              onClick={() => setMobileOpen(true)}
            >
              <MenuIcon size={20} />
            </IconButton>

            <HStack display={{ base: "flex", lg: "none" }} gap="2">
              <Flex
                bg="blue.solid"
                color="white"
                w="7"
                h="7"
                rounded="lg"
                align="center"
                justify="center"
              >
                <GraduationCap size={16} />
              </Flex>
              <Text fontWeight="800" fontSize="md" letterSpacing="-0.03em">
                SkolarX
              </Text>
            </HStack>

            <Badge
              variant="subtle"
              colorPalette="blue"
              display={{ base: "none", sm: "inline-flex" }}
            >
              {pageLabel}
            </Badge>
          </HStack>

          <HStack gap="2.5">
            <Menu.Root>
              <Menu.Trigger asChild>
                <Button
                  size="xs"
                  variant="ghost"
                  colorPalette={
                    isConnected && liveHealth?.storage?.ok !== false
                      ? "green"
                      : "gray"
                  }
                  display={{ base: "none", md: "inline-flex" }}
                >
                  {isConnected ? (
                    <Cloud size={13} />
                  ) : (
                    <CloudOff size={13} />
                  )}
                  {isConnected
                    ? "API Synced"
                    : sync.status === "connecting" || healthQuery.isFetching
                      ? "Checking..."
                      : "Local Mode"}
                </Button>
              </Menu.Trigger>
              <Portal>
                <Menu.Positioner>
                  <Menu.Content zIndex="1500" minW="260px" p="2">
                    <VStack align="stretch" gap="2" px="2" py="1.5">
                      <HStack justify="space-between">
                        <Text fontSize="xs" fontWeight="700" color="fg.muted">
                          SERVER & STORAGE
                        </Text>
                        <Badge
                          size="xs"
                          colorPalette={isConnected ? "green" : "orange"}
                          variant="subtle"
                        >
                          {isConnected ? "Running" : "Offline"}
                        </Badge>
                      </HStack>

                      {liveHealth ? (
                        <>
                          <HStack justify="space-between" fontSize="xs">
                            <HStack gap="1.5" color="fg.muted">
                              <Database size={12} />
                              <Text>File Storage</Text>
                            </HStack>
                            <Badge
                              size="xs"
                              colorPalette={
                                liveHealth.storage.ok ? "green" : "red"
                              }
                            >
                              {liveHealth.storage.ok
                                ? "Healthy (R/W)"
                                : "Error"}
                            </Badge>
                          </HStack>

                          {liveHealth.storage.counts && (
                            <Text fontSize="xs" color="fg.muted">
                              {liveHealth.storage.counts.courses} courses ·{" "}
                              {liveHealth.storage.counts.concepts} concepts ·{" "}
                              {liveHealth.storage.counts.progressRecords}{" "}
                              progress
                            </Text>
                          )}

                          <Text fontSize="xs" color="fg.muted" suppressHydrationWarning>
                            Checked{" "}
                            {new Date(
                              liveHealth.storage.checkedAt,
                            ).toLocaleTimeString()}
                          </Text>
                        </>
                      ) : (
                        <Text fontSize="xs" color="fg.muted">
                          {sync.lastError
                            ? `Unavailable: ${sync.lastError}`
                            : "Using local browser storage fallback."}
                        </Text>
                      )}
                    </VStack>

                    <Menu.Item
                      value="check-health"
                      onClick={() => {
                        void healthQuery.refetch().then((result) => {
                          if (result.data) {
                            toaster.create({
                              title: result.data.ok
                                ? "Server & file storage healthy"
                                : "Storage check failed",
                              description: result.data.storage.counts
                                ? `${result.data.storage.counts.courses} courses, ${result.data.storage.counts.concepts} concepts in file.`
                                : result.data.storage.error,
                              type: result.data.ok ? "success" : "error",
                            });
                          } else {
                            toaster.create({
                              title: "Server offline",
                              description:
                                result.error instanceof Error
                                  ? result.error.message
                                  : "Could not reach backend.",
                              type: "error",
                            });
                          }
                        });
                      }}
                    >
                      <RefreshCw size={14} />
                      Check Health & Storage
                    </Menu.Item>

                    <Menu.Item
                      value="resync"
                      onClick={() => {
                        void queryClient.invalidateQueries({
                          queryKey: queryKeys.workspaceState,
                        });
                        void dispatch(bootstrapFromServer());
                      }}
                    >
                      <Cloud size={14} />
                      Re-sync Workspace State
                    </Menu.Item>
                  </Menu.Content>
                </Menu.Positioner>
              </Portal>
            </Menu.Root>

            <IconButton
              aria-label="Toggle color theme"
              title={
                isDark
                  ? "Switch to light mode"
                  : "Switch to dark mode"
              }
              size="xs"
              variant="outline"
              onClick={() => setTheme(isDark ? "light" : "dark")}
            >
              {isDark ? <Sun size={14} /> : <Moon size={14} />}
            </IconButton>

            {currentUser.role === "creator" && (
              <Button
                asChild
                size="xs"
                variant="outline"
                display={{ base: "none", sm: "inline-flex" }}
              >
                <Link href="/my-courses">My Courses</Link>
              </Button>
            )}

            {/* Local Role / User Switcher */}
            <Menu.Root>
              <Menu.Trigger asChild>
                <Button size="xs" variant="subtle" colorPalette={currentUser.role === "creator" ? "blue" : "teal"}>
                  <UserCheck size={14} />
                  <Text>{currentUser.name}</Text>
                  <Badge
                    size="xs"
                    variant="solid"
                    colorPalette={
                      currentUser.role === "creator" ? "blue" : "teal"
                    }
                  >
                    {currentUser.role === "creator" ? "Creator" : "Learner"}
                  </Badge>
                  <ChevronDown size={13} />
                </Button>
              </Menu.Trigger>
              <Portal>
                <Menu.Positioner>
                  <Menu.Content zIndex="1500" minW="240px">
                    <Box px="2.5" py="1.5">
                      <Text fontSize="xs" fontWeight="700" color="fg.muted">
                        DEMO WORKSPACE ROLE
                      </Text>
                    </Box>
                    {profiles.map((profile) => (
                      <Menu.Item
                        key={profile.id}
                        value={profile.id}
                        onClick={() => handleSwitchProfile(profile.id)}
                      >
                        <VStack align="start" gap="0" flex="1">
                          <HStack justify="space-between" w="full">
                            <Text fontSize="sm" fontWeight="600">
                              {profile.name}
                            </Text>
                            <Badge
                              size="xs"
                              colorPalette={
                                profile.role === "creator" ? "blue" : "teal"
                              }
                            >
                              {profile.role}
                            </Badge>
                          </HStack>
                          <Text fontSize="xs" color="fg.muted">
                            {profile.title}
                          </Text>
                        </VStack>
                      </Menu.Item>
                    ))}
                  </Menu.Content>
                </Menu.Positioner>
              </Portal>
            </Menu.Root>
          </HStack>
        </Flex>

          <Box
          flex="1"
          px={{ base: "4", md: "8" }}
          py={{ base: "6", md: "8" }}
          maxW="1440px"
          w="full"
          mx="auto"
        >
          {children}
        </Box>
      </Box>

      {/* Mobile Navigation Drawer */}
      <Drawer.Root
        open={mobileOpen}
        onOpenChange={(details) => setMobileOpen(details.open)}
        placement="start"
      >
        <Portal>
          <Drawer.Backdrop />
          <Drawer.Positioner>
            <Drawer.Content maxW="280px" bg="sidebarBg">
              <Drawer.Body p="0">
                <Sidebar onNavigate={() => setMobileOpen(false)} />
              </Drawer.Body>
              <Drawer.CloseTrigger />
            </Drawer.Content>
          </Drawer.Positioner>
        </Portal>
      </Drawer.Root>
    </Flex>
  );
}
