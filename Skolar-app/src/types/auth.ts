export type UserRole = "creator" | "learner";

export interface UserProfile {
  id: string;
  name: string;
  role: UserRole;
  title: string;
}

export interface AuthState {
  currentUser: UserProfile;
  availableProfiles: UserProfile[];
  loading?: boolean;
  error?: string | null;
}
