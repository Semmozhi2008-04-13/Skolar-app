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
import { Check, Save } from "lucide-react";

import { useAppDispatch } from "../../app/hooks";
import { updateCourse } from "../../features/courses/courseSlice";
import type { Course } from "../../types/course";
import { COURSE_CATEGORIES, COURSE_PALETTE } from "../../utils/courseHelpers";
import { validateCourseFields } from "../../utils/validation";
import { toaster } from "../ui/toaster";

interface CourseDetailsEditorProps {
  course: Course | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CourseDetailsEditor({
  course,
  open,
  onOpenChange,
}: CourseDetailsEditorProps) {
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(details) => onOpenChange(details.open)}
      placement="center"
      motionPreset="scale"
      size="md"
    >
      <Portal>
        <Dialog.Backdrop bg="blackAlpha.600" backdropFilter="blur(2px)" />
        <Dialog.Positioner>
          <Dialog.Content rounded="2xl" p="2" mx="4" shadow="2xl">
            {open && course && (
              <CourseDetailsForm
                key={course.id}
                course={course}
                onClose={() => onOpenChange(false)}
              />
            )}
            <Dialog.CloseTrigger />
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}

function CourseDetailsForm({
  course,
  onClose,
}: {
  course: Course;
  onClose: () => void;
}) {
  const dispatch = useAppDispatch();

  const [title, setTitle] = useState(course.title);
  const [description, setDescription] = useState(course.description);
  const [category, setCategory] = useState(course.category || "General");
  const [coverImage, setCoverImage] = useState(course.coverImage ?? "");
  const [color, setColor] = useState<string>(
    course.color || COURSE_PALETTE[0].value,
  );
  const [errors, setErrors] = useState<Record<string, string>>({});

  const categoryItems = useMemo(() => {
    const base = [...COURSE_CATEGORIES];
    if (
      category &&
      !base.includes(category as (typeof COURSE_CATEGORIES)[number])
    ) {
      base.push(category as (typeof COURSE_CATEGORIES)[number]);
    }
    return createListCollection({
      items: base.map((item) => ({ label: item, value: item })),
    });
  }, [category]);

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

    dispatch(
      updateCourse({
        courseId: course.id,
        changes: {
          title: title.trim(),
          description: description.trim(),
          category: category.trim(),
          level: "Beginner",
          coverImage: coverImage.trim(),
          color,
          updatedAt: new Date().toISOString(),
        },
      }),
    );

    toaster.create({
      title: "Course details updated",
      description: `"${title.trim()}" has been saved.`,
      type: "success",
    });

    onClose();
  }

  return (
    <form onSubmit={handleSubmit}>
      <Dialog.Header>
        <VStack align="start" gap="0.5">
          <HStack gap="2">
            <Dialog.Title fontSize="lg" fontWeight="bold">
              Edit course details
            </Dialog.Title>
            <Badge colorPalette="green" variant="subtle" size="sm">
              Beginner
            </Badge>
          </HStack>
          <Text fontSize="xs" color="fg.muted">
            Update course title, description, category, cover image, and theme color.
          </Text>
        </VStack>
      </Dialog.Header>

      <Dialog.Body>
        <VStack align="stretch" gap="4">
          <Field.Root invalid={Boolean(errors.title)} required>
            <Field.Label>Course title</Field.Label>
            <Input
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) {
                  setErrors((prev) => ({ ...prev, title: "" }));
                }
              }}
              placeholder="Course title"
            />
            {errors.title && <Field.ErrorText>{errors.title}</Field.ErrorText>}
          </Field.Root>

          <Field.Root invalid={Boolean(errors.description)}>
            <Field.Label>Description</Field.Label>
            <Textarea
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (errors.description) {
                  setErrors((prev) => ({ ...prev, description: "" }));
                }
              }}
              placeholder="Short course overview"
              rows={3}
            />
            {errors.description && (
              <Field.ErrorText>{errors.description}</Field.ErrorText>
            )}
          </Field.Root>

          <Field.Root invalid={Boolean(errors.category)} required>
            <Field.Label>Category</Field.Label>
            <Select.Root
              collection={categoryItems}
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
                  {categoryItems.items.map((item) => (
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

          <Field.Root invalid={Boolean(errors.coverImage)}>
            <Field.Label>Cover image URL (optional)</Field.Label>
            <Input
              value={coverImage}
              onChange={(e) => {
                setCoverImage(e.target.value);
                if (errors.coverImage) {
                  setErrors((prev) => ({ ...prev, coverImage: "" }));
                }
              }}
              placeholder="https://example.com/course-cover.jpg"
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
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" colorPalette="blue">
          <Save size={15} />
          Save changes
        </Button>
      </Dialog.Footer>
    </form>
  );
}
