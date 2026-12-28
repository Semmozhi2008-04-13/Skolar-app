import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";
import { authService, getApiErrorMessage } from "../../services";
import { hydrateFromStorage } from "../../store/actions";
import type { AuthState, UserProfile } from "../../types/auth";
import { bootstrapFromServer } from "../sync/syncSlice";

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

export const switchUserProfileThunk = createAsyncThunk<
  AuthState,
  string,
  { rejectValue: string }
>("auth/switchUserProfileThunk", async (userId, { rejectWithValue }) => {
  try {
    return await authService.switchUserProfile(userId);
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error));
  }
});

const initialState: AuthState = {
  currentUser: DEMO_PROFILES[0],
  availableProfiles: DEMO_PROFILES,
  loading: false,
  error: null,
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
  extraReducers: (builder) => {
    builder
      .addCase(switchUserProfileThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(switchUserProfileThunk.fulfilled, (state, action) => {
        const matched = DEMO_PROFILES.find(
          (profile) => profile.id === action.payload.currentUser.id,
        );
        if (matched) {
          state.currentUser = matched;
        }
        state.availableProfiles = DEMO_PROFILES;
        state.loading = false;
        state.error = null;
      })
      .addCase(switchUserProfileThunk.rejected, (state, action) => {
        state.loading = false;
        state.error =
          action.payload ?? action.error.message ?? "Failed to switch profile.";
      })
      .addCase(bootstrapFromServer.fulfilled, (state, action) => {
        const matched = DEMO_PROFILES.find(
          (profile) => profile.id === action.payload.auth.currentUser.id,
        );
        if (matched) {
          state.currentUser = matched;
        }
        state.availableProfiles = DEMO_PROFILES;
      })
      .addCase(hydrateFromStorage, (state, action) => {
        if (action.payload.auth) {
          state.currentUser = action.payload.auth.currentUser;
          state.availableProfiles = DEMO_PROFILES;
        }
      });
  },
});

export const { switchUserProfile } = authSlice.actions;

export default authSlice.reducer;

export const selectCurrentUser = (state: { auth: AuthState }) =>
  state.auth.currentUser;

export const selectAvailableProfiles = (state: { auth: AuthState }) =>
  state.auth.availableProfiles;
