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
  fetchStatus: "idle" | "loading" | "succeeded" | "failed";
  fetchError: string | null;
}

const initialState: VideoState = {
  videos: [],
  status: "idle",
  error: null,
  fetchStatus: "idle",
  fetchError: null,
};

interface CreateVideoData {
  youtubeUrl: string;
}

// Create a video-processing job
export const createVideo = createAsyncThunk<
  Video,
  CreateVideoData,
  { rejectValue: string }
>("videos/createVideo", async ({ youtubeUrl }, { rejectWithValue }) => {
  try {
    const response = await api.post("/videos", { youtubeUrl });
    return response.data.video;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return rejectWithValue(
        error.response?.data?.message ?? "Failed to submit video",
      );
    }

    return rejectWithValue("Something went wrong");
  }
});

// Fetch all videos belonging to the logged-in user
export const getVideos = createAsyncThunk<
  Video[],
  void,
  { rejectValue: string }
>("videos/getVideos", async (_, { rejectWithValue }) => {
  try {
    const response = await api.get("/videos");
    return response.data.videos;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return rejectWithValue(
        error.response?.data?.message ?? "Failed to fetch videos",
      );
    }

    return rejectWithValue("Something went wrong");
  }
});

const videoSlice = createSlice({
  name: "videos",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Create video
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
      })

      // Fetch videos
      .addCase(getVideos.pending, (state) => {
        state.fetchStatus = "loading";
        state.fetchError = null;
      })
      .addCase(getVideos.fulfilled, (state, action) => {
        state.fetchStatus = "succeeded";
        state.fetchError = null;
        state.videos = action.payload;
      })
      .addCase(getVideos.rejected, (state, action) => {
        state.fetchStatus = "failed";
        state.fetchError = action.payload ?? "Failed to fetch videos";
      });
  },
});

export default videoSlice.reducer;
