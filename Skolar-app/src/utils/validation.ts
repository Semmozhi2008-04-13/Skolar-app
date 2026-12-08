import type { Course } from "../types/course";

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export function validateRequiredText(
  value: string,
  fieldLabel: string,
  maxLength = 120,
): string | null {
  const trimmed = value.trim();
  if (!trimmed) {
    return `${fieldLabel} is required.`;
  }
  if (trimmed.length > maxLength) {
    return `${fieldLabel} must be ${maxLength} characters or fewer.`;
  }
  return null;
}

export function validateCourseFields(input: {
  title: string;
  description: string;
  category: string;
  coverImage?: string;
}): ValidationResult {
  const errors: Record<string, string> = {};

  const titleError = validateRequiredText(input.title, "Course title", 120);
  if (titleError) errors.title = titleError;

  const categoryError = validateRequiredText(input.category, "Category", 60);
  if (categoryError) errors.category = categoryError;

  if (input.description.trim().length > 500) {
    errors.description = "Description must be 500 characters or fewer.";
  }

  const cover = input.coverImage?.trim();
  if (cover && !/^https?:\/\/.+/i.test(cover)) {
    errors.coverImage =
      "Cover image URL must start with http:// or https://.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateConceptFields(input: {
  title: string;
  description: string;
  explanation: string;
}): ValidationResult {
  const errors: Record<string, string> = {};

  const titleError = validateRequiredText(input.title, "Concept title", 120);
  if (titleError) errors.title = titleError;

  if (input.description.trim().length > 300) {
    errors.description = "Short description must be 300 characters or fewer.";
  }

  if (!input.explanation.trim()) {
    errors.explanation = "Concept explanation is required.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export interface PublishValidationResult {
  valid: boolean;
  issues: string[];
}

export function validateCourseForPublish(
  course: Course,
): PublishValidationResult {
  const issues: string[] = [];

  if (!course.title.trim()) {
    issues.push("Add a course title.");
  }
  if (!course.description.trim()) {
    issues.push("Add a course description so learners know what they will study.");
  }
  if (!course.category.trim()) {
    issues.push("Select a course category.");
  }
  if (course.chapters.length === 0) {
    issues.push("Add at least one chapter.");
  }

  const sections = course.chapters.flatMap((ch) => ch.sections);
  if (sections.length === 0) {
    issues.push("Add at least one section inside a chapter.");
  }

  const topics = sections.flatMap((sec) => sec.topics);
  if (topics.length === 0) {
    issues.push("Add at least one topic to publish.");
  } else {
    const hasAuthoredTopic = topics.some(
      (topic) =>
        topic.content.trim().length > 0 || (topic.conceptIds?.length ?? 0) > 0,
    );
    if (!hasAuthoredTopic) {
      issues.push(
        "Add learning content or attach a concept to at least one topic before publishing.",
      );
    }
  }

  return {
    valid: issues.length === 0,
    issues,
  };
}
