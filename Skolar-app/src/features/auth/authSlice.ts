import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { AuthState, UserProfile } from "../../types/auth";

export const DEMO_PROFILES: UserProfile[] = [
  {
    id: "user-creator-1",
    name: "Alex Morgan",
    role: "creator",
    title: "Course Creator",
  },
  {
    id: "user-creator-2",
    name: "Jordan Lee",
    role: "creator",
    title: "Course Creator",
  },
  {
    id: "user-learner-1",
    name: "Sam Rivera",
    role: "learner",
    title: "Learner",
  },
  {
    id: "user-learner-2",
    name: "Taylor Brooks",
    role: "learner",
    title: "Learner",
  },
];

const initialState: AuthState = {
  currentUser: DEMO_PROFILES[0],
  availableProfiles: DEMO_PROFILES,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    switchUserProfile(state, action: PayloadAction<string>) {
      const next = state.availableProfiles.find(
        (profile) => profile.id === action.payload,
      );
      if (next) {
        state.currentUser = next;
      }
    },
  },
});

export const { switchUserProfile } = authSlice.actions;

export default authSlice.reducer;

export const selectCurrentUser = (state: { auth: AuthState }) =>
  state.auth.currentUser;

export const selectAvailableProfiles = (state: { auth: AuthState }) =>
  state.auth.availableProfiles;
