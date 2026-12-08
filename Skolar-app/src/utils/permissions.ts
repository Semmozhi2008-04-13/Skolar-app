import type { UserProfile } from "../types/auth";
import type { Course } from "../types/course";

export function isCreator(user: UserProfile): boolean {
  return user.role === "creator";
}

export function canCreateCourse(user: UserProfile): boolean {
  return user.role === "creator";
}

export function isCourseOwner(user: UserProfile, course: Course): boolean {
  return user.role === "creator" && course.creatorId === user.id;
}

export function canEditCourse(user: UserProfile, course: Course): boolean {
  return isCourseOwner(user, course);
}

export function canPublishCourse(user: UserProfile, course: Course): boolean {
  return isCourseOwner(user, course);
}

export function canDeleteCourse(user: UserProfile, course: Course): boolean {
  return isCourseOwner(user, course);
}

export function canPreviewCourse(user: UserProfile, course: Course): boolean {
  return isCourseOwner(user, course);
}

export function canStudyCourse(user: UserProfile, course: Course): boolean {
  return course.status === "published" || isCourseOwner(user, course);
}
