import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import youtubedlImport from "youtube-dl-exec";
import { execFile } from "child_process";
import { promisify } from "util";

import { VideoFormat } from "../types/videoTypes.js";

const youtubedl = youtubedlImport as unknown as (
  url: string,
  options: Record<string, unknown>,
) => Promise<unknown>;

const execFileAsync = promisify(execFile);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const tempDirectory = path.join(__dirname, "../../temp");

// Download YouTube video
export const downloadYouTubeVideo = async (
  youtubeUrl: string,
  videoId: string,
) => {
  await fs.mkdir(tempDirectory, { recursive: true });

  const outputPath = path.join(tempDirectory, `${videoId}.mp4`);

  await youtubedl(youtubeUrl, {
    output: outputPath,
    format: "bestvideo+bestaudio/best",
    mergeOutputFormat: "mp4",
    noPlaylist: true,
  });

  return outputPath;
};

// Extract audio from video for Whisper transcription
export const extractAudio = async (videoPath: string, videoId: string) => {
  const audioPath = path.join(tempDirectory, `${videoId}.wav`);

  await execFileAsync("ffmpeg", [
    "-i",
    videoPath,
    "-vn",
    "-ac",
    "1",
    "-ar",
    "16000",
    "-c:a",
    "pcm_s16le",
    "-y",
    audioPath,
  ]);

  return audioPath;
};

// Generate a clip in the user-selected format
export const generateClip = async (
  videoPath: string,
  videoId: string,
  start: number,
  end: number,
  highlightIndex: number,
  format: VideoFormat,
) => {
  // Validate timestamps
  if (
    !Number.isFinite(start) ||
    !Number.isFinite(end) ||
    start < 0 ||
    end <= start
  ) {
    throw new Error("Invalid clip timestamps");
  }

  if (format !== "original" && format !== "vertical") {
    throw new Error("Invalid clip format");
  }

  // Create a directory for this video's generated clips
  const clipsDirectory = path.join(tempDirectory, "clips", videoId);

  await fs.mkdir(clipsDirectory, { recursive: true });

  // Generate output filename
  const outputPath = path.join(
    clipsDirectory,
    `highlight-${highlightIndex + 1}.mp4`,
  );

  const duration = end - start;

  console.log(
    `Generating ${format} clip ${highlightIndex + 1}: ${start}s - ${end}s (${duration}s)`,
  );

  const ffmpegArgs = [
    // Seek to the starting timestamp
    "-ss",
    start.toString(),

    // Input video
    "-i",
    videoPath,

    // Clip duration
    "-t",
    duration.toString(),
  ];

  // Apply centre crop and vertical scaling only for vertical format
  if (format === "vertical") {
    ffmpegArgs.push(
      "-vf",
      "crop='min(iw,ih*9/16)':'min(ih,iw*16/9)',scale=1080:1920",
    );
  }

  // Common encoding options for both formats
  ffmpegArgs.push(
    // Encode video
    "-c:v",
    "libx264",

    // Encode audio
    "-c:a",
    "aac",

    // Faster encoding
    "-preset",
    "fast",

    // Reasonable quality
    "-crf",
    "23",

    // Ensure compatibility
    "-pix_fmt",
    "yuv420p",

    // Ensure compatibility with browser playback
    "-movflags",
    "+faststart",

    // Overwrite existing clip
    "-y",

    // Output file
    outputPath,
  );

  await execFileAsync("ffmpeg", ffmpegArgs);

  console.log(`${format} clip generated: ${outputPath}`);

  return outputPath;
};
