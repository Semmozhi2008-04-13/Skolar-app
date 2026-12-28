"use client";

import { useMemo, useState } from "react";
import {
  Badge,
  Box,
  Button,
  Dialog,
  Field,
  HStack,
  Input,
  Portal,
  Select,
  Text,
  Textarea,
  VStack,
  createListCollection,
} from "@chakra-ui/react";
import { Check, Plus } from "lucide-react";

import { useAppSelector } from "../../store/hooks";
import { selectCurrentUser } from "../../features/auth/authSlice";
import { selectCourses } from "../../features/courses/courseSlice";
import { useCreateCourseMutation } from "../../queries/useSkolarQueries";
import type { Course, CourseLevel } from "../../types/course";
import {
  COURSE_CATEGORIES,
  COURSE_LEVELS,
  COURSE_PALETTE,
} from "../../utils/courseHelpers";
import { validateCourseFields } from "../../utils/validation";
import { toaster } from "../ui/toaster";

interface CreateCourseDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated?: (courseId: string) => void;
}

export function CreateCourseDialog({
  open,
  onOpenChange,
  onCreated,
}: CreateCourseDialogProps) {
  const courses = useAppSelector(selectCourses);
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

  function resetForm() {
    setTitle("");
    setDescription("");
    setCategory("Frontend Development");
    setLevel("Beginner");
    setCoverImage("");
    setColor(COURSE_PALETTE[courses.length % COURSE_PALETTE.length].value);
    setErrors({});
  }

  function handleClose() {
    resetForm();
    onOpenChange(false);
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
      description: `"${newCourse.title}" (${newCourse.level}) saved as a draft.`,
      type: "success",
    });

    resetForm();
    onOpenChange(false);
    onCreated?.(newCourse.id);
  }

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(details) => {
        if (!details.open) handleClose();
      }}
      placement="center"
      motionPreset="scale"
      size="md"
    >
      <Portal>
        <Dialog.Backdrop bg="blackAlpha.600" backdropFilter="blur(2px)" />
        <Dialog.Positioner>
          <Dialog.Content rounded="2xl" p="2" mx="4" shadow="2xl">
            <form onSubmit={handleSubmit}>
              <Dialog.Header>
                <VStack align="start" gap="0.5">
                  <HStack gap="2">
                    <Dialog.Title fontSize="lg" fontWeight="bold">
                      Create a new course
                    </Dialog.Title>
                    <Badge colorPalette="orange" variant="outline" size="sm">
                      Draft
                    </Badge>
                  </HStack>
                  <Text fontSize="xs" color="fg.muted">
                    Define course details, category, level, and theme color.
                  </Text>
                </VStack>
              </Dialog.Header>

              <Dialog.Body>
                <VStack align="stretch" gap="4">
                  <Field.Root invalid={Boolean(errors.title)} required>
                    <Field.Label>Course title</Field.Label>
                    <Input
                      placeholder="e.g. Modern TypeScript Foundations"
                      value={title}
                      onChange={(e) => {
                        setTitle(e.target.value);
                        if (errors.title) {
                          setErrors((prev) => ({ ...prev, title: "" }));
                        }
                      }}
                      autoFocus
                    />
                    {errors.title && (
                      <Field.ErrorText>{errors.title}</Field.ErrorText>
                    )}
                  </Field.Root>

                  <Field.Root invalid={Boolean(errors.description)}>
                    <Field.Label>Description</Field.Label>
                    <Textarea
                      placeholder="Briefly describe what learners will gain from this course..."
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
                    <Field.Root
                      invalid={Boolean(errors.category)}
                      required
                      flex="1"
                    >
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
                          <Select.Content zIndex="1600">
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
                          <Select.Content zIndex="1600">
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
                      placeholder="https://example.com/course-cover.jpg"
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
                </VStack>
              </Dialog.Body>

              <Dialog.Footer gap="2">
                <Button type="button" variant="outline" onClick={handleClose}>
                  Cancel
                </Button>
                <Button type="submit" colorPalette="blue">
                  <Plus size={16} />
                  Save as draft
                </Button>
              </Dialog.Footer>
            </form>
            <Dialog.CloseTrigger />
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
