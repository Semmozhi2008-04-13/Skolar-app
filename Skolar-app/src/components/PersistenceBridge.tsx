import { useEffect } from "react";
import { useAppSelector } from "../app/hooks";
import { STORAGE_KEY } from "../features/courses/courseSlice";

export function PersistenceBridge() {
  const courses = useAppSelector((state) => state.courses.courses);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(courses));
  }, [courses]);

  return null;
}
