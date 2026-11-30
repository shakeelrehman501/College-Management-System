import { createAsyncThunk } from "@reduxjs/toolkit";
import authService from "./authService";

const normalizeError = (error) => ({
  message:
    error.response?.data?.message || error.message || "Something went wrong",
  status: error.response?.status ?? null,
  fieldErrors: error.response?.data?.errors ?? null, // validation errors
});

const createAuthThunk = (name, serviceFn) =>
  createAsyncThunk(`auth/${name}`, async (payload, { rejectWithValue }) => {
    try {
      return await serviceFn(payload);
    } catch (err) {
      return rejectWithValue(normalizeError(err));
    }
  });

const registerUser = createAuthThunk("register", authService.register);


export { registerUser};
