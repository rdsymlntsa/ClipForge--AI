import axios from "axios";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "@/lib/axios";

interface Video {
  _id: string;
  user: string;
  youtubeUrl: string;
  status: "pending" | "processing" | "completed" | "failed";
  createdAt: string;
  updatedAt: string;
}

interface VideoState {
  videos: Video[];
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

const initialState: VideoState = {
  videos: [],
  status: "idle",
  error: null,
};

interface CreateVideoData {
  youtubeUrl: string;
}

export const createVideo = createAsyncThunk<
  Video,
  CreateVideoData,
  { rejectValue: string }
>(
  "videos/createVideo",
  async ({ youtubeUrl }, { rejectWithValue }) => {
    try {
      const response = await api.post("/videos", {
        youtubeUrl,
      });

      return response.data.video;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        return rejectWithValue(
          error.response?.data?.message ?? "Failed to submit video",
        );
      }

      return rejectWithValue("Something went wrong");
    }
  },
);

const videoSlice = createSlice({
  name: "videos",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(createVideo.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })

      .addCase(createVideo.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.error = null;

        state.videos.unshift(action.payload);
      })

      .addCase(createVideo.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload ?? "Failed to submit video";
      });
  },
});

export default videoSlice.reducer;