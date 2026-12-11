import type { AuthState } from "../types/auth";
import { apiClient } from "./courseService";

export const authService = {
  async switchUserProfile(userId: string): Promise<AuthState> {
    const { data } = await apiClient.put<AuthState>("/auth/current-user", {
      userId,
    });
    return data;
  },
};
