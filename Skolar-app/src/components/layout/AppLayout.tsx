import { useState } from "react";
import { Link as RouterLink, Outlet, useLocation } from "react-router-dom";
import { ChevronDown, GraduationCap, Menu as MenuIcon, Moon, Sun, UserCheck } from "lucide-react";
import { useTheme } from "next-themes";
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

import { useAppDispatch, useAppSelector } from "../../app/hooks";
import {
  selectAvailableProfiles,
  selectCurrentUser,
  switchUserProfile,
} from "../../features/auth/authSlice";
import { toaster } from "../ui/toaster";
import { Sidebar } from "./Sidebar";

export function AppLayout() {
  const dispatch = useAppDispatch();
  const currentUser = useAppSelector(selectCurrentUser);
  const profiles = useAppSelector(selectAvailableProfiles);

  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { resolvedTheme, setTheme } = useTheme();

  const pageLabel = location.pathname.endsWith("/study")
    ? "Read Mode · Study"
    : location.pathname.endsWith("/preview")
      ? "Course Preview"
      : location.pathname.endsWith("/builder")
        ? "Course Builder"
        : location.pathname === "/courses/create"
          ? "Create Course"
          : location.pathname === "/my-courses"
            ? "My Courses"
            : location.pathname === "/concepts"
              ? "Concept Library"
              : "Course Discovery";

  function handleSwitchProfile(profileId: string) {
    const target = profiles.find((p) => p.id === profileId);
    if (!target || target.id === currentUser.id) return;
    dispatch(switchUserProfile(profileId));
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
            <IconButton
              aria-label="Toggle color theme"
              title={
                resolvedTheme === "dark"
                  ? "Switch to light mode"
                  : "Switch to dark mode"
              }
              size="xs"
              variant="outline"
              onClick={() =>
                setTheme(resolvedTheme === "dark" ? "light" : "dark")
              }
            >
              {resolvedTheme === "dark" ? (
                <Sun size={14} />
              ) : (
                <Moon size={14} />
              )}
            </IconButton>

            {currentUser.role === "creator" && (
              <Button
                asChild
                size="xs"
                variant="outline"
                display={{ base: "none", sm: "inline-flex" }}
              >
                <RouterLink to="/my-courses">My Courses</RouterLink>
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
          <Outlet />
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
