"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpenCheck,
  FolderGit2,
  GraduationCap,
  LayoutDashboard,
  Library,
  PlusCircle,
} from "lucide-react";
import {
  Badge,
  Box,
  Flex,
  HStack,
  Separator,
  Text,
  VStack,
} from "@chakra-ui/react";

import { useAppSelector } from "../../store/hooks";
import { selectCurrentUser } from "../../features/auth/authSlice";
import { selectConcepts } from "../../features/concepts/conceptSlice";
import { selectCourses } from "../../features/courses/courseSlice";
import { canCreateCourse } from "../../utils/permissions";

interface SidebarProps {
  onNavigate?: () => void;
}

export function Sidebar({ onNavigate }: SidebarProps) {
  const pathname = usePathname() ?? "/dashboard";
  const currentUser = useAppSelector(selectCurrentUser);
  const courses = useAppSelector(selectCourses);
  const concepts = useAppSelector(selectConcepts);

  const creatorAccess = canCreateCourse(currentUser);
  const publishedCourses = courses.filter((c) => c.status === "published");
  const myCourses = courses.filter((c) => c.creatorId === currentUser.id);

  const isDashboardActive =
    pathname === "/" ||
    pathname === "/dashboard" ||
    pathname === "/courses";

  return (
    <Flex direction="column" h="100%" px="4" py="6">
      <HStack gap="3" mb="7" px="1">
        <Flex
          bg="blue.solid"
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
            SkolarX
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
        <Link href="/dashboard" onClick={onNavigate}>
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
        </Link>

        {creatorAccess && (
          <>
            <Link href="/my-courses" onClick={onNavigate}>
              <HStack
                px="3"
                py="2.5"
                rounded="lg"
                bg={
                  pathname === "/my-courses"
                    ? "blue.subtle"
                    : "transparent"
                }
                color={pathname === "/my-courses" ? "blue.fg" : "fg"}
                fontWeight={
                  pathname === "/my-courses" ? "700" : "500"
                }
                _hover={{
                  bg:
                    pathname === "/my-courses"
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
            </Link>

            <Link href="/courses/create" onClick={onNavigate}>
              <HStack
                px="3"
                py="2.5"
                rounded="lg"
                bg={
                  pathname === "/courses/create"
                    ? "blue.subtle"
                    : "transparent"
                }
                color={
                  pathname === "/courses/create" ? "blue.fg" : "fg"
                }
                fontWeight={
                  pathname === "/courses/create" ? "700" : "500"
                }
                _hover={{
                  bg:
                    pathname === "/courses/create"
                      ? "blue.subtle"
                      : "bg.subtle",
                }}
                gap="2.5"
              >
                <PlusCircle size={17} />
                <Text fontSize="sm">Create Course</Text>
              </HStack>
            </Link>

            <Link href="/concepts" onClick={onNavigate}>
              <HStack
                px="3"
                py="2.5"
                rounded="lg"
                bg={
                  pathname === "/concepts"
                    ? "blue.subtle"
                    : "transparent"
                }
                color={pathname === "/concepts" ? "blue.fg" : "fg"}
                fontWeight={pathname === "/concepts" ? "700" : "500"}
                _hover={{
                  bg:
                    pathname === "/concepts"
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
            </Link>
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
        {creatorAccess ? "MY COURSES" : "COURSES"}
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
            const active = pathname.startsWith(`/courses/${course.id}`);

            return (
              <Link key={course.id} href={targetRoute} onClick={onNavigate}>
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
              </Link>
            );
          })
        )}
      </VStack>
    </Flex>
  );
}
