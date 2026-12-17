import {
  createAsyncThunk,
  createSlice,
  isFulfilled,
  isPending,
  isRejected,
  type Action,
  type PayloadAction,
} from "@reduxjs/toolkit";
import { queryClient, queryKeys } from "../../queries/queryClient";
import {
  getApiErrorMessage,
  healthService,
  type ServerHealthResponse,
  type WorkspaceStateResponse,
} from "../../services";

export type BackendSyncStatus = "idle" | "connecting" | "connected" | "offline";

export interface SyncState {
  status: BackendSyncStatus;
  lastError: string | null;
  health: ServerHealthResponse | null;
}

const initialState: SyncState = {
  status: "idle",
  lastError: null,
  health: null,
};

export interface BootstrapPayload extends WorkspaceStateResponse {
  health: ServerHealthResponse;
}

export const bootstrapFromServer = createAsyncThunk<BootstrapPayload>(
  "sync/bootstrapFromServer",
  async () => {
    const [state, health] = await Promise.all([
      queryClient.fetchQuery({
        queryKey: queryKeys.workspaceState,
        queryFn: () => healthService.fetchWorkspaceState(),
        staleTime: 0,
      }),
      queryClient.fetchQuery({
        queryKey: queryKeys.health,
        queryFn: () => healthService.checkHealth(),
        staleTime: 0,
      }),
    ]);
    return { ...state, health };
  },
);

export const checkServerHealth = createAsyncThunk<ServerHealthResponse>(
  "sync/checkServerHealth",
  async () => {
    return await queryClient.fetchQuery({
      queryKey: queryKeys.health,
      queryFn: () => healthService.checkHealth(),
      staleTime: 0,
    });
  },
);

const isMutationThunkAction = (action: { type: string }) =>
  action.type.startsWith("auth/") ||
  action.type.startsWith("courses/") ||
  action.type.startsWith("concepts/") ||
  action.type.startsWith("progress/");

const syncSlice = createSlice({
  name: "sync",
  initialState,
  reducers: {
    setSyncStatus(
      state,
      action: PayloadAction<{ status: BackendSyncStatus; error?: string | null }>,
    ) {
      state.status = action.payload.status;
      state.lastError = action.payload.error ?? null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(bootstrapFromServer.pending, (state) => {
        state.status = "connecting";
        state.lastError = null;
      })
      .addCase(bootstrapFromServer.fulfilled, (state, action) => {
        state.status = action.payload.health.ok ? "connected" : "offline";
        state.health = action.payload.health;
        state.lastError = null;
      })
      .addCase(bootstrapFromServer.rejected, (state, action) => {
        state.status = "offline";
        state.health = null;
        state.lastError = getApiErrorMessage(action.error);
      })
      .addCase(checkServerHealth.fulfilled, (state, action) => {
        state.status = action.payload.ok ? "connected" : "offline";
        state.health = action.payload;
        state.lastError = null;
      })
      .addCase(checkServerHealth.rejected, (state, action) => {
        state.status = "offline";
        state.health = null;
        state.lastError = getApiErrorMessage(action.error);
      })
      .addMatcher(
        (action) => isPending(action) && isMutationThunkAction(action),
        (state) => {
          state.lastError = null;
        },
      )
      .addMatcher(
        (action) => isFulfilled(action) && isMutationThunkAction(action),
        (state) => {
          state.status = "connected";
          state.lastError = null;
        },
      )
      .addMatcher(
        (action): action is Action & { payload?: unknown; error?: unknown } =>
          isRejected(action) && isMutationThunkAction(action),
        (state, action) => {
          state.status = "offline";
          state.lastError =
            typeof action.payload === "string"
              ? action.payload
              : getApiErrorMessage(action.error);
        },
      );
  },
});

export const { setSyncStatus } = syncSlice.actions;

export default syncSlice.reducer;

export const selectSyncStatus = (state: { sync: SyncState }) => state.sync;
