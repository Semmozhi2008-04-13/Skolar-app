"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Badge,
  Box,
  Button,
  Field,
  HStack,
  Input,
  Select,
  Text,
  Textarea,
  VStack,
  createListCollection,
} from "@chakra-ui/react";
import { ArrowLeft, Check, Plus, ShieldAlert } from "lucide-react";

import { useAppSelector } from "../store/hooks";
import { selectCurrentUser } from "../features/auth/authSlice";
import { useCreateCourseMutation } from "../queries/useSkolarQueries";
import type { Course, CourseLevel } from "../types/course";
import {
  COURSE_CATEGORIES,
  COURSE_LEVELS,
  COURSE_PALETTE,
} from "../utils/courseHelpers";
import { canCreateCourse } from "../utils/permissions";
import { validateCourseFields } from "../utils/validation";
import { EmptyState } from "../components/common/EmptyState";
import { SectionHeading } from "../components/common/SectionHeading";
import { toaster } from "../components/ui/toaster";

export function CreateCoursePage() {
  const router = useRouter();
  const currentUser = useAppSelector(selectCurrentUser);
  const createCourseMutation = useCreateCourseMutation();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<string>("Frontend Development");
  const [level, setLevel] = useState<CourseLevel>("Beginner");
  const [coverImage, setCoverImage] = useState("");
  const [color, setColor] = useState<string>(COURSE_PALETTE[0].value);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const categoryCollection = useMemo(
    () =>
      createListCollection({
        items: COURSE_CATEGORIES.map((item) => ({ label: item, value: item })),
      }),
    [],
  );

  const levelCollection = useMemo(
    () =>
      createListCollection({
        items: COURSE_LEVELS.map((item) => ({ label: item, value: item })),
      }),
    [],
  );

  if (!canCreateCourse(currentUser)) {
    return (
      <EmptyState
        icon={ShieldAlert}
        title="Creator role required"
        description="Switch to a Course Creator profile to create and publish courses."
        actionLabel="Back to dashboard"
        onAction={() => router.push("/dashboard")}
      />
    );
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const validation = validateCourseFields({
      title,
      description,
      category,
      coverImage,
    });
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    const now = new Date().toISOString();
    const newCourse: Course = {
      id: crypto.randomUUID(),
      title: title.trim(),
      description: description.trim(),
      category: category.trim(),
      level,
      color,
      coverImage: coverImage.trim() || undefined,
      creatorId: currentUser.id,
      creatorName: currentUser.name,
      status: "draft",
      createdAt: now,
      updatedAt: now,
      chapters: [],
    };

    createCourseMutation.mutate(newCourse);
    toaster.create({
      title: "Draft course created",
      description: `"${newCourse.title}" (${newCourse.level}) is ready in Course Builder.`,
      type: "success",
    });
    router.push(`/courses/${newCourse.id}/builder`);
  }

  return (
    <VStack align="stretch" gap="6" maxW="720px" mx="auto">
      <HStack>
        <Button
          size="xs"
          variant="ghost"
          onClick={() => router.push("/dashboard")}
        >
          <ArrowLeft size={14} />
          Back to Dashboard
        </Button>
      </HStack>

      <SectionHeading
        title="Create a new course"
        description="Start by defining the course overview. Courses are saved as drafts until you publish them."
      />

      <Box
        as="form"
        onSubmit={handleSubmit}
        bg="panelBg"
        borderWidth="1px"
        borderColor="panelBorder"
        rounded="2xl"
        p={{ base: "5", md: "6" }}
      >
        <VStack align="stretch" gap="4">
          <HStack gap="2">
            <Badge colorPalette="orange" variant="outline">
              Starts as Draft
            </Badge>
            <Text fontSize="xs" color="mutedText">
              Owner: {currentUser.name}
            </Text>
          </HStack>

          <Field.Root invalid={Boolean(errors.title)} required>
            <Field.Label>Course title</Field.Label>
            <Input
              placeholder="e.g. TypeScript for React Developers"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors((prev) => ({ ...prev, title: "" }));
              }}
              autoFocus
            />
            {errors.title && <Field.ErrorText>{errors.title}</Field.ErrorText>}
          </Field.Root>

          <Field.Root invalid={Boolean(errors.description)}>
            <Field.Label>Description</Field.Label>
            <Textarea
              placeholder="Describe what learners will achieve in this course..."
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (errors.description) {
                  setErrors((prev) => ({ ...prev, description: "" }));
                }
              }}
              rows={3}
            />
            {errors.description && (
              <Field.ErrorText>{errors.description}</Field.ErrorText>
            )}
          </Field.Root>

          <HStack
            gap="4"
            align="start"
            direction={{ base: "column", sm: "row" }}
          >
            <Field.Root invalid={Boolean(errors.category)} required flex="1">
              <Field.Label>Category</Field.Label>
              <Select.Root
                collection={categoryCollection}
                value={[category]}
                onValueChange={(details) => {
                  if (details.value[0]) {
                    setCategory(details.value[0]);
                    setErrors((prev) => ({ ...prev, category: "" }));
                  }
                }}
              >
                <Select.HiddenSelect />
                <Select.Control>
                  <Select.Trigger>
                    <Select.ValueText placeholder="Select category" />
                  </Select.Trigger>
                  <Select.IndicatorGroup>
                    <Select.Indicator />
                  </Select.IndicatorGroup>
                </Select.Control>
                <Select.Positioner>
                  <Select.Content>
                    {categoryCollection.items.map((item) => (
                      <Select.Item key={item.value} item={item}>
                        {item.label}
                        <Select.ItemIndicator />
                      </Select.Item>
                    ))}
                  </Select.Content>
                </Select.Positioner>
              </Select.Root>
              {errors.category && (
                <Field.ErrorText>{errors.category}</Field.ErrorText>
              )}
            </Field.Root>

            <Field.Root required flex="1">
              <Field.Label>Course level</Field.Label>
              <Select.Root
                collection={levelCollection}
                value={[level]}
                onValueChange={(details) => {
                  if (details.value[0]) {
                    setLevel(details.value[0] as CourseLevel);
                  }
                }}
              >
                <Select.HiddenSelect />
                <Select.Control>
                  <Select.Trigger>
                    <Select.ValueText placeholder="Select level" />
                  </Select.Trigger>
                  <Select.IndicatorGroup>
                    <Select.Indicator />
                  </Select.IndicatorGroup>
                </Select.Control>
                <Select.Positioner>
                  <Select.Content>
                    {levelCollection.items.map((item) => (
                      <Select.Item key={item.value} item={item}>
                        {item.label}
                        <Select.ItemIndicator />
                      </Select.Item>
                    ))}
                  </Select.Content>
                </Select.Positioner>
              </Select.Root>
            </Field.Root>
          </HStack>

          <Field.Root invalid={Boolean(errors.coverImage)}>
            <Field.Label>Cover image URL (optional)</Field.Label>
            <Input
              placeholder="https://example.com/cover.jpg"
              value={coverImage}
              onChange={(e) => {
                setCoverImage(e.target.value);
                if (errors.coverImage) {
                  setErrors((prev) => ({ ...prev, coverImage: "" }));
                }
              }}
            />
            {errors.coverImage && (
              <Field.ErrorText>{errors.coverImage}</Field.ErrorText>
            )}
          </Field.Root>

          <Field.Root>
            <Field.Label>Theme color</Field.Label>
            <HStack gap="2.5" wrap="wrap">
              {COURSE_PALETTE.map((swatch) => {
                const selected = color === swatch.value;
                return (
                  <Box
                    asChild
                    key={swatch.value}
                    w="8"
                    h="8"
                    rounded="full"
                    bg={swatch.value}
                    color="white"
                    display="flex"
                    alignItems="center"
                    justifyContent="center"
                    cursor="pointer"
                    outline={selected ? "2px solid" : "none"}
                    outlineColor="fg"
                    outlineOffset="2px"
                  >
                    <button
                      type="button"
                      aria-label={`Select ${swatch.label}`}
                      title={swatch.label}
                      onClick={() => setColor(swatch.value)}
                    >
                      {selected && <Check size={14} />}
                    </button>
                  </Box>
                );
              })}
            </HStack>
          </Field.Root>

          <HStack justify="end" pt="2">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push("/dashboard")}
            >
              Cancel
            </Button>
            <Button type="submit" colorPalette="blue">
              <Plus size={16} />
              Create Draft & Open Builder
            </Button>
          </HStack>
        </VStack>
      </Box>
    </VStack>
  );
}
