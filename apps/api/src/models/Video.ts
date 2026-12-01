import mongoose, { Document, Schema } from "mongoose";
import { Highlight } from "../types/highlightTypes.js";
import { VideoFormat } from "../types/videoTypes.js";

export interface ITranscriptSegment {
  start: number;
  end: number;
  text: string;
}

export interface ITranscript {
  language: string;
  duration: number;
  segments: ITranscriptSegment[];
}

export interface IClip {
  highlightIndex: number;
  start: number;
  end: number;
  title: string;
  reason: string;
  duration: number;
  path: string;
}

export interface IVideo extends Document {
  user: mongoose.Types.ObjectId;
  youtubeUrl: string;
  format: VideoFormat;
  status: "pending" | "processing" | "completed" | "failed";
  transcript?: ITranscript;
  highlights?: Highlight[];
  clips?: IClip[];
  error?: string;
  createdAt: Date;
  updatedAt: Date;
}

const videoSchema = new Schema<IVideo>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    youtubeUrl: {
      type: String,
      required: [true, "YouTube URL is required"],
      trim: true,
    },

    format: {
      type: String,
      enum: ["original", "vertical"],
      required: true,
    },

    status: {
      type: String,
      enum: ["pending", "processing", "completed", "failed"],
      default: "pending",
    },

    transcript: {
      language: String,
      duration: Number,
      segments: [
        {
          start: Number,
          end: Number,
          text: String,
        },
      ],
    },

    highlights: {
      type: [
        {
          start: {
            type: Number,
            required: true,
          },
          end: {
            type: Number,
            required: true,
          },
          title: {
            type: String,
            required: true,
          },
          reason: {
            type: String,
            required: true,
          },
        },
      ],
      default: [],
    },

    clips: {
      type: [
        {
          highlightIndex: {
            type: Number,
            required: true,
          },
          start: {
            type: Number,
            required: true,
          },
          end: {
            type: Number,
            required: true,
          },
          title: {
            type: String,
            required: true,
          },
          reason: {
            type: String,
            required: true,
          },
          duration: {
            type: Number,
            required: true,
          },
          path: {
            type: String,
            required: true,
          },
        },
      ],
      default: [],
    },

    error: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

const Video = mongoose.model<IVideo>("Video", videoSchema);

export default Video;
