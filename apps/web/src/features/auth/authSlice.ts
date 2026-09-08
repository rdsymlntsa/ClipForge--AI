import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import api from "@/lib/axios";

interface User {
  id: string;
  name: string;
  email: string;
}

interface AuthState {
  user: User | null;
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
  isInitialized: boolean;
}

const initialState: AuthState = {
  user: null,
  status: "idle",
  error: null,
  isInitialized: false,
};

interface SignupData {
  name: string;
  email: string;
  password: string;
}

export const signup = createAsyncThunk(
  "auth/signup",
  async ({ name, email, password }: SignupData) => {
    const response = await api.post("/auth/signup", {
      name,
      email,
      password,
    });

    return response.data.user;
  },
);

export const getMe = createAsyncThunk("auth/getMe", async () => {
  const response = await api.get("/auth/me");

  return response.data.user;
});

interface LoginData {
  email: string;
  password: string;
}

export const login = createAsyncThunk(
  "auth/login",
  async ({ email, password }: LoginData) => {
    const response = await api.post("/auth/login", {
      email,
      password,
    });

    return response.data.user;
  },
);

export const logout = createAsyncThunk("auth/logout", async () => {
  await api.post("/auth/logout");
});

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<User>) => {
      state.user = action.payload;
    },

    clearUser: (state) => {
      state.user = null;
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(signup.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })

      .addCase(signup.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.user = action.payload;
        state.error = null;
      })

      .addCase(signup.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message ?? "Signup failed";
      })

      .addCase(getMe.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })

      .addCase(getMe.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.user = action.payload;
        state.error = null;
        state.isInitialized = true;
      })

      .addCase(getMe.rejected, (state) => {
        state.status = "failed";
        state.user = null;
        state.isInitialized = true;
      })

      .addCase(login.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })

      .addCase(login.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.user = action.payload;
        state.error = null;
      })

      .addCase(login.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message ?? "Login failed";
      })

      .addCase(logout.fulfilled, (state) => {
        state.user = null;
        state.status = "idle";
        state.error = null;
      });
  },
});

export const { setUser, clearUser } = authSlice.actions;

export default authSlice.reducer;
