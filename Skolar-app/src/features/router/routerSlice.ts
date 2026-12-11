import { createAction, createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface NavigatePayload {
  to: string;
  replace?: boolean;
}

export interface RouterState {
  currentPath: string;
  previousPath: string | null;
}

const initialState: RouterState = {
  currentPath:
    typeof window !== "undefined" ? window.location.pathname : "/dashboard",
  previousPath: null,
};

export const navigateTo = createAction<NavigatePayload | string>(
  "router/navigateTo",
);
export const navigateBack = createAction("router/navigateBack");

const routerSlice = createSlice({
  name: "router",
  initialState,
  reducers: {
    setCurrentRoute(state, action: PayloadAction<string>) {
      if (state.currentPath !== action.payload) {
        state.previousPath = state.currentPath;
        state.currentPath = action.payload;
      }
    },
  },
});

export const { setCurrentRoute } = routerSlice.actions;

export default routerSlice.reducer;

export const selectCurrentRoute = (state: { router: RouterState }) =>
  state.router;
