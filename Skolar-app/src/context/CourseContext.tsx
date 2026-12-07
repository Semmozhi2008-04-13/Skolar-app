import { createContext, useContext, useEffect, useMemo, useReducer, type ReactNode } from "react";
import { courseReducer } from "./courseReducer";
import { courseService } from "../services/courseService";
import type { CourseAction, CourseState } from "../types/course";

interface CourseContextValue extends CourseState {
  dispatch: React.Dispatch<CourseAction>;
}

const CourseContext = createContext<CourseContextValue | undefined>(undefined);

export function CourseProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(courseReducer, undefined, () => ({
    courses: courseService.loadCourses(),
    selectedSectionId: null,
  }));

  useEffect(() => {
    courseService.saveCourses(state.courses);
  }, [state.courses]);

  const value = useMemo(() => ({ ...state, dispatch }), [state]);
  return <CourseContext.Provider value={value}>{children}</CourseContext.Provider>;
}

export function useCourses() {
  const context = useContext(CourseContext);
  if (!context) throw new Error("useCourses must be used inside CourseProvider");
  return context;
}
