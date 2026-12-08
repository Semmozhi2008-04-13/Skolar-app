import { Link as RouterLink } from "react-router-dom";
import {
  Badge,
  Box,
  Breadcrumb,
  Button,
  Flex,
  Heading,
  HStack,
  Text,
  VStack,
} from "@chakra-ui/react";
import {
  ArrowLeft,
  BookOpenCheck,
  Eye,
  Globe,
  GlobeLock,
  Library,
  PencilLine,
} from "lucide-react";
import type { Course } from "../../types/course";
import { COURSE_LEVEL_COLORS } from "../../utils/courseHelpers";

interface CourseHeaderProps {
  course: Course;
  onEditDetails: () => void;
  onTogglePublish: () => void;
  onOpenConceptLibrary?: () => void;
}

export function CourseHeader({
  course,
  onEditDetails,
  onTogglePublish,
  onOpenConceptLibrary,
}: CourseHeaderProps) {
  const isPublished = course.status === "published";

  return (
    <VStack align="stretch" gap="4">
      <Breadcrumb.Root>
        <Breadcrumb.List>
          <Breadcrumb.Item>
            <Breadcrumb.Link asChild>
              <RouterLink to="/my-courses">
                <HStack gap="1.5">
                  <ArrowLeft size={14} />
                  <Text fontSize="sm">My Courses</Text>
                </HStack>
              </RouterLink>
            </Breadcrumb.Link>
          </Breadcrumb.Item>

          <Breadcrumb.Separator />

          <Breadcrumb.Item>
            <Breadcrumb.CurrentLink fontSize="sm">
              {course.title}
            </Breadcrumb.CurrentLink>
          </Breadcrumb.Item>
        </Breadcrumb.List>
      </Breadcrumb.Root>

      <Box
        bg="panelBg"
        borderWidth="1px"
        borderColor="panelBorder"
        rounded="2xl"
        overflow="hidden"
      >
        <Box h="5px" bg={course.color || "#4263eb"} />

        <Flex
          p={{ base: "4", md: "6" }}
          justify="space-between"
          align={{ base: "stretch", md: "center" }}
          direction={{ base: "column", md: "row" }}
          gap="4"
        >
          <VStack align="start" gap="2" minW="0">
            <HStack gap="2" wrap="wrap">
              <Badge
                colorPalette={isPublished ? "green" : "orange"}
                variant={isPublished ? "subtle" : "solid"}
                size="md"
              >
                {isPublished ? "Published" : "Draft"}
              </Badge>
              <Badge colorPalette="blue" variant="subtle" size="md">
                {course.category || "General"}
              </Badge>
              <Badge
                colorPalette={COURSE_LEVEL_COLORS[course.level ?? "Beginner"]}
                variant="outline"
                size="md"
              >
                {course.level ?? "Beginner"}
              </Badge>
              {course.updatedAt && (
                <Text fontSize="xs" color="mutedText">
                  Saved {new Date(course.updatedAt).toLocaleTimeString()}
                </Text>
              )}
            </HStack>

            <Heading size={{ base: "xl", md: "2xl" }} letterSpacing="-0.03em">
              {course.title}
            </Heading>

            <Text color="mutedText" fontSize="sm" maxW="2xl">
              {course.description ||
                "Add a description and structure your curriculum below."}
            </Text>
          </VStack>

          <HStack gap="2" wrap="wrap" alignSelf={{ base: "start", md: "center" }}>
            <Button asChild variant="outline" size="sm">
              <RouterLink to={`/courses/${course.id}/preview`}>
                <Eye size={15} />
                Preview
              </RouterLink>
            </Button>

            {isPublished && (
              <Button asChild variant="subtle" colorPalette="blue" size="sm">
                <RouterLink to={`/courses/${course.id}/study`}>
                  <BookOpenCheck size={15} />
                  Study View
                </RouterLink>
              </Button>
            )}

            {onOpenConceptLibrary && (
              <Button
                variant="outline"
                size="sm"
                onClick={onOpenConceptLibrary}
              >
                <Library size={15} />
                Concepts
              </Button>
            )}

            <Button
              variant="outline"
              size="sm"
              onClick={onEditDetails}
            >
              <PencilLine size={15} />
              Edit details
            </Button>

            <Button
              size="sm"
              colorPalette={isPublished ? "orange" : "green"}
              variant={isPublished ? "outline" : "solid"}
              onClick={onTogglePublish}
            >
              {isPublished ? (
                <>
                  <GlobeLock size={15} />
                  Unpublish
                </>
              ) : (
                <>
                  <Globe size={15} />
                  Publish Course
                </>
              )}
            </Button>
          </HStack>
        </Flex>
      </Box>
    </VStack>
  );
}
