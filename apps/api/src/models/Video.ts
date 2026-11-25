import mongoose, { Document, Schema } from "mongoose";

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

export interface IVideo extends Document {
  user: mongoose.Types.ObjectId;
  youtubeUrl: string;
  status: "pending" | "processing" | "completed" | "failed";
  transcript?: ITranscript;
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
