import { createSlice } from "@reduxjs/toolkit";
import { registerUser } from "./authThunks";
import { initialAuthState } from "./authConstants";
import { idle } from "./authConstants";

const thunkMap = {
  register: registerUser,
};

const authSlice = createSlice({
  name: "auth",
  initialState: initialAuthState,
  reducers: {
    clearAuthError: (state, { payload: name }) => {
      if (state.requests[name]?.status === "failed") {
        state.requests[name] = { ...idle };
      }
    },
    sessionExpired: (state) => {
      state.user = null;
      state.isAuthenticated = false;
    },
  },
  extraReducers: (builder) => {
    // ---- data-specific handling ----
    builder.addCase(registerUser.fulfilled, (state, { payload }) => {
      state.user = payload.user;
      state.isAuthenticated = true;
    });

    // Generic status handling
    Object.entries(thunkMap).forEach(([key, thunk]) => {
      builder
        .addMatcher(thunk.pending.match, (state) => {
          state.requests[key] = { status: "loading", error: null };
        })
        .addMatcher(thunk.fulfilled.match, (state) => {
          state.requests[key] = { status: "succeeded", error: null };
        })
        .addMatcher(thunk.rejected.match, (state, action) => {
          state.requests[key] = {
            status: "failed",
            error: action.payload ?? { message: action.error.message },
          };
          // console.log(state);
          // console.log({ ...state });
          // console.log({ ...state.requests });
          // console.log({ ...state.requests.register });
        });
    });
  },
});

export const { clearAuthError, sessionExpired } = authSlice.actions;
export default authSlice.reducer;

