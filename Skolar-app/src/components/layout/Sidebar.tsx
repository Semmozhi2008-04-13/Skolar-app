import { NavLink, useLocation } from "react-router-dom";
import {
  BookOpenCheck,
  FolderGit2,
  GraduationCap,
  LayoutDashboard,
  Library,
  Moon,
  PlusCircle,
  Sun,
} from "lucide-react";
import {
  Badge,
  Box,
  Button,
  Flex,
  HStack,
  Separator,
  Text,
  VStack,
} from "@chakra-ui/react";
import { useTheme } from "next-themes";

import { useAppSelector } from "../../app/hooks";
import { selectCurrentUser } from "../../features/auth/authSlice";
import { selectConcepts } from "../../features/concepts/conceptSlice";
import { selectCourses } from "../../features/courses/courseSlice";
import { canCreateCourse } from "../../utils/permissions";

interface SidebarProps {
  onNavigate?: () => void;
}

export function Sidebar({ onNavigate }: SidebarProps) {
  const location = useLocation();
  const currentUser = useAppSelector(selectCurrentUser);
  const courses = useAppSelector(selectCourses);
  const concepts = useAppSelector(selectConcepts);
  const { resolvedTheme, setTheme } = useTheme();

  const creatorAccess = canCreateCourse(currentUser);
  const publishedCourses = courses.filter((c) => c.status === "published");
  const myCourses = courses.filter((c) => c.creatorId === currentUser.id);

  const isDashboardActive =
    location.pathname === "/" ||
    location.pathname === "/dashboard" ||
    location.pathname === "/courses";

  return (
    <Flex direction="column" h="100%" px="4" py="6">
      <HStack gap="3" mb="7" px="1">
        <Flex
          bg="brand.500"
          color="white"
          w="10"
          h="10"
          rounded="xl"
          align="center"
          justify="center"
          flexShrink={0}
        >
          <GraduationCap size={22} />
        </Flex>
        <Box minW="0">
          <Text
            fontWeight="800"
            fontSize="xl"
            letterSpacing="-0.04em"
            lineHeight="1.1"
          >
            skolar
          </Text>
          <Text fontSize="xs" color="mutedText">
            {creatorAccess ? "Authoring & study" : "Learning portal"}
          </Text>
        </Box>
      </HStack>

      <Text
        fontSize="xs"
        fontWeight="700"
        color="mutedText"
        letterSpacing="0.1em"
        px="2"
        mb="2"
      >
        NAVIGATION
      </Text>

      <VStack align="stretch" gap="1">
        <NavLink to="/dashboard" onClick={onNavigate}>
          <HStack
            px="3"
            py="2.5"
            rounded="lg"
            bg={isDashboardActive ? "blue.subtle" : "transparent"}
            color={isDashboardActive ? "blue.fg" : "fg"}
            fontWeight={isDashboardActive ? "700" : "500"}
            _hover={{ bg: isDashboardActive ? "blue.subtle" : "bg.subtle" }}
            justify="space-between"
          >
            <HStack gap="2.5">
              <LayoutDashboard size={17} />
              <Text fontSize="sm">Dashboard</Text>
            </HStack>
            <Badge size="sm" variant="subtle">
              {publishedCourses.length}
            </Badge>
          </HStack>
        </NavLink>

        {creatorAccess && (
          <>
            <NavLink to="/my-courses" onClick={onNavigate}>
              <HStack
                px="3"
                py="2.5"
                rounded="lg"
                bg={
                  location.pathname === "/my-courses"
                    ? "blue.subtle"
                    : "transparent"
                }
                color={location.pathname === "/my-courses" ? "blue.fg" : "fg"}
                fontWeight={
                  location.pathname === "/my-courses" ? "700" : "500"
                }
                _hover={{
                  bg:
                    location.pathname === "/my-courses"
                      ? "blue.subtle"
                      : "bg.subtle",
                }}
                justify="space-between"
              >
                <HStack gap="2.5">
                  <FolderGit2 size={17} />
                  <Text fontSize="sm">My Courses</Text>
                </HStack>
                <Badge size="sm" variant="subtle">
                  {myCourses.length}
                </Badge>
              </HStack>
            </NavLink>

            <NavLink to="/courses/create" onClick={onNavigate}>
              <HStack
                px="3"
                py="2.5"
                rounded="lg"
                bg={
                  location.pathname === "/courses/create"
                    ? "blue.subtle"
                    : "transparent"
                }
                color={
                  location.pathname === "/courses/create" ? "blue.fg" : "fg"
                }
                fontWeight={
                  location.pathname === "/courses/create" ? "700" : "500"
                }
                _hover={{
                  bg:
                    location.pathname === "/courses/create"
                      ? "blue.subtle"
                      : "bg.subtle",
                }}
                gap="2.5"
              >
                <PlusCircle size={17} />
                <Text fontSize="sm">Create Course</Text>
              </HStack>
            </NavLink>

            <NavLink to="/concepts" onClick={onNavigate}>
              <HStack
                px="3"
                py="2.5"
                rounded="lg"
                bg={
                  location.pathname === "/concepts"
                    ? "blue.subtle"
                    : "transparent"
                }
                color={location.pathname === "/concepts" ? "blue.fg" : "fg"}
                fontWeight={location.pathname === "/concepts" ? "700" : "500"}
                _hover={{
                  bg:
                    location.pathname === "/concepts"
                      ? "blue.subtle"
                      : "bg.subtle",
                }}
                justify="space-between"
              >
                <HStack gap="2.5">
                  <Library size={17} />
                  <Text fontSize="sm">Concept Library</Text>
                </HStack>
                <Badge size="sm" variant="subtle">
                  {concepts.length}
                </Badge>
              </HStack>
            </NavLink>
          </>
        )}
      </VStack>

      <Separator my="5" />

      <Text
        fontSize="xs"
        fontWeight="700"
        color="mutedText"
        letterSpacing="0.1em"
        px="2"
        mb="2"
      >
        {creatorAccess ? "MY COURSES" : "PUBLISHED COURSES"}
      </Text>

      <VStack align="stretch" gap="1" flex="1" overflowY="auto" minH="0">
        {(creatorAccess ? myCourses : publishedCourses).length === 0 ? (
          <Text fontSize="xs" color="mutedText" px="3" py="2">
            {creatorAccess
              ? "No courses owned yet."
              : "No published courses available."}
          </Text>
        ) : (
          (creatorAccess ? myCourses : publishedCourses).map((course) => {
            const targetRoute = creatorAccess
              ? `/courses/${course.id}/builder`
              : `/courses/${course.id}/study`;
            const active =
              location.pathname.startsWith(`/courses/${course.id}`);

            return (
              <NavLink key={course.id} to={targetRoute} onClick={onNavigate}>
                <HStack
                  px="3"
                  py="2"
                  rounded="lg"
                  bg={active ? "blue.subtle" : "transparent"}
                  color={active ? "blue.fg" : "fg.muted"}
                  fontWeight={active ? "700" : "500"}
                  _hover={{
                    bg: active ? "blue.subtle" : "bg.subtle",
                    color: "fg",
                  }}
                  justify="space-between"
                  gap="2"
                >
                  <HStack gap="2" minW="0">
                    <Box
                      w="2.5"
                      h="2.5"
                      rounded="full"
                      bg={course.color || "#4263eb"}
                      flexShrink={0}
                    />
                    <Text fontSize="sm" truncate>
                      {course.title}
                    </Text>
                  </HStack>
                  {creatorAccess ? (
                    <Badge
                      size="xs"
                      variant="subtle"
                      colorPalette={
                        course.status === "published" ? "green" : "orange"
                      }
                    >
                      {course.status === "published" ? "Live" : "Draft"}
                    </Badge>
                  ) : (
                    <BookOpenCheck size={14} />
                  )}
                </HStack>
              </NavLink>
            );
          })
        )}
      </VStack>

      <Box pt="4" borderTopWidth="1px" borderColor="panelBorder">
        <Button
          variant="ghost"
          size="sm"
          w="full"
          justifyContent="start"
          onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
        >
          {resolvedTheme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
          {resolvedTheme === "dark" ? "Light mode" : "Dark mode"}
        </Button>
      </Box>
    </Flex>
  );
}
