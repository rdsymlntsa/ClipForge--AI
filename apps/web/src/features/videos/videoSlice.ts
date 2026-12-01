import axios from "axios";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "@/lib/axios";

export type VideoFormat = "original" | "vertical";

interface TranscriptSegment {
  start: number;
  end: number;
  text: string;
}

interface Transcript {
  language: string;
  duration: number;
  segments: TranscriptSegment[];
}

interface Highlight {
  start: number;
  end: number;
  title: string;
  reason: string;
}

interface Clip {
  highlightIndex: number;
  start: number;
  end: number;
  title: string;
  reason: string;
  duration: number;
}

interface Video {
  _id: string;
  user: string;
  youtubeUrl: string;
  format: VideoFormat;
  status: "pending" | "processing" | "completed" | "failed";
  createdAt: string;
  updatedAt: string;
}

interface VideoDetails extends Video {
  transcript?: Transcript;
  highlights?: Highlight[];
  clips?: Clip[];
  error?: string;
}

interface VideoState {
  videos: Video[];
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;

  fetchStatus: "idle" | "loading" | "succeeded" | "failed";
  fetchError: string | null;

  selectedVideo: VideoDetails | null;
  detailsStatus: "idle" | "loading" | "succeeded" | "failed";
  detailsError: string | null;
}

const initialState: VideoState = {
  videos: [],
  status: "idle",
  error: null,

  fetchStatus: "idle",
  fetchError: null,

  selectedVideo: null,
  detailsStatus: "idle",
  detailsError: null,
};

interface CreateVideoData {
  youtubeUrl: string;
  format: VideoFormat;
}

// Create a video-processing job
export const createVideo = createAsyncThunk<
  Video,
  CreateVideoData,
  { rejectValue: string }
>("videos/createVideo", async ({ youtubeUrl, format }, { rejectWithValue }) => {
  try {
    const response = await api.post("/videos", {
      youtubeUrl,
      format,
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

// Fetch one video's details, including transcript, highlights and clips
export const getVideoById = createAsyncThunk<
  VideoDetails,
  string,
  { rejectValue: string }
>("videos/getVideoById", async (id, { rejectWithValue }) => {
  try {
    const response = await api.get(`/videos/${id}`);
    return response.data.video;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return rejectWithValue(
        error.response?.data?.message ?? "Failed to fetch video details",
      );
    }

    return rejectWithValue("Something went wrong");
  }
});

const videoSlice = createSlice({
  name: "videos",
  initialState,
  reducers: {
    clearSelectedVideo: (state) => {
      state.selectedVideo = null;
      state.detailsStatus = "idle";
      state.detailsError = null;
    },
  },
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
      })

      // Fetch individual video details
      .addCase(getVideoById.pending, (state) => {
        state.detailsStatus = "loading";
        state.detailsError = null;
        state.selectedVideo = null;
      })
      .addCase(getVideoById.fulfilled, (state, action) => {
        state.detailsStatus = "succeeded";
        state.detailsError = null;
        state.selectedVideo = action.payload;
      })
      .addCase(getVideoById.rejected, (state, action) => {
        state.detailsStatus = "failed";
        state.detailsError = action.payload ?? "Failed to fetch video details";
      });
  },
});

export const { clearSelectedVideo } = videoSlice.actions;

export default videoSlice.reducer;
