import type { Course } from "../types/course";
import { courses as initialCourses } from "../data/courses";

const STORAGE_KEY = "course-curriculum-builder-v1";

export const courseService = {
  loadCourses(): Course[] {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return initialCourses;
      const parsed: unknown = JSON.parse(saved);
      return Array.isArray(parsed) ? (parsed as Course[]) : initialCourses;
    } catch {
      return initialCourses;
    }
  },

  saveCourses(courses: Course[]): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(courses));
    } catch (error) {
      console.error("Could not save courses to localStorage:", error);
    }
  },

  resetCourses(): void {
    localStorage.removeItem(STORAGE_KEY);
  },
};
