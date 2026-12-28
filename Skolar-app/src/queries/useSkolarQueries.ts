import { useMutation, useQuery } from "@tanstack/react-query";
import { useAppDispatch } from "../store/hooks";
import {
  createConceptThunk,
  deleteConceptThunk,
  updateConceptThunk,
} from "../features/concepts/conceptSlice";
import {
  createCourseThunk,
  deleteCourseThunk,
  publishCourseThunk,
  unpublishCourseThunk,
  updateCourseThunk,
} from "../features/courses/courseSlice";
import { conceptService, courseService, healthService } from "../services";
import type { CreateConceptPayload, UpdateConceptPayload } from "../types/concept";
import type { Course, UpdateCoursePayload } from "../types/course";
import { queryClient, queryKeys } from "./queryClient";

export function useServerHealthQuery() {
  return useQuery({
    queryKey: queryKeys.health,
    queryFn: () => healthService.checkHealth(),
  });
}

export function useWorkspaceStateQuery() {
  return useQuery({
    queryKey: queryKeys.workspaceState,
    queryFn: () => healthService.fetchWorkspaceState(),
  });
}

export function useCoursesQuery() {
  return useQuery({
    queryKey: queryKeys.courses,
    queryFn: () => courseService.fetchCourses(),
  });
}

export function useConceptsQuery() {
  return useQuery({
    queryKey: queryKeys.concepts,
    queryFn: () => conceptService.fetchConcepts(),
  });
}

export function useCreateCourseMutation() {
  const dispatch = useAppDispatch();
  return useMutation({
    mutationFn: (course: Course) => dispatch(createCourseThunk(course)).unwrap(),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.courses });
      void queryClient.invalidateQueries({ queryKey: queryKeys.health });
    },
  });
}

export function useUpdateCourseMutation() {
  const dispatch = useAppDispatch();
  return useMutation({
    mutationFn: (payload: UpdateCoursePayload) =>
      dispatch(updateCourseThunk(payload)).unwrap(),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.courses });
    },
  });
}

export function usePublishCourseMutation() {
  const dispatch = useAppDispatch();
  return useMutation({
    mutationFn: (courseId: string) =>
      dispatch(publishCourseThunk({ courseId })).unwrap(),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.courses });
    },
  });
}

export function useUnpublishCourseMutation() {
  const dispatch = useAppDispatch();
  return useMutation({
    mutationFn: (courseId: string) =>
      dispatch(unpublishCourseThunk({ courseId })).unwrap(),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.courses });
    },
  });
}

export function useDeleteCourseMutation() {
  const dispatch = useAppDispatch();
  return useMutation({
    mutationFn: (courseId: string) =>
      dispatch(deleteCourseThunk(courseId)).unwrap(),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.courses });
      void queryClient.invalidateQueries({ queryKey: queryKeys.health });
    },
  });
}

export function useCreateConceptMutation() {
  const dispatch = useAppDispatch();
  return useMutation({
    mutationFn: (payload: CreateConceptPayload & { id?: string }) =>
      dispatch(createConceptThunk(payload)).unwrap(),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.concepts });
      void queryClient.invalidateQueries({ queryKey: queryKeys.health });
    },
  });
}

export function useUpdateConceptMutation() {
  const dispatch = useAppDispatch();
  return useMutation({
    mutationFn: (payload: UpdateConceptPayload) =>
      dispatch(updateConceptThunk(payload)).unwrap(),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.concepts });
    },
  });
}

export function useDeleteConceptMutation() {
  const dispatch = useAppDispatch();
  return useMutation({
    mutationFn: (conceptId: string) =>
      dispatch(deleteConceptThunk(conceptId)).unwrap(),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.concepts });
      void queryClient.invalidateQueries({ queryKey: queryKeys.courses });
      void queryClient.invalidateQueries({ queryKey: queryKeys.health });
    },
  });
}
