import type { AuthState } from "../types/auth";
import type { ConceptState } from "../types/concept";
import type { CourseState } from "../types/course";
import type { ProgressState } from "../types/progress";
import { apiClient } from "./courseService";

export interface StorageHealthStatus {
  ok: boolean;
  mode?: string;
  dbPath?: string;
  sizeBytes?: number;
  readable: boolean;
  writable: boolean;
  counts?: {
    courses: number;
    concepts: number;
    progressRecords: number;
  };
  error?: string;
  checkedAt: string;
}

export interface ServerHealthResponse {
  ok: boolean;
  service: string;
  uptimeSeconds: number;
  timestamp: string;
  storage: StorageHealthStatus;
}

export interface WorkspaceStateResponse {
  auth: AuthState;
  courses: CourseState;
  concepts: ConceptState;
  progress: ProgressState;
}

export const healthService = {
  async checkHealth(): Promise<ServerHealthResponse> {
    const { data } = await apiClient.get<ServerHealthResponse>("/health");
    return data;
  },

  async checkStorageHealth(): Promise<StorageHealthStatus> {
    const { data } = await apiClient.get<StorageHealthStatus>("/health/storage");
    return data;
  },

  async fetchWorkspaceState(): Promise<WorkspaceStateResponse> {
    const { data } = await apiClient.get<WorkspaceStateResponse>("/state");
    return data;
  },
};
