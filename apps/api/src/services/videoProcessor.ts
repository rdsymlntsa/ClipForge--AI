import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import youtubedlImport from "youtube-dl-exec";
import { execFile } from "child_process";
import { promisify } from "util";

const youtubedl = youtubedlImport as unknown as (
  url: string,
  options: Record<string, unknown>,
) => Promise<unknown>;

const execFileAsync = promisify(execFile);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const tempDirectory = path.join(__dirname, "../../temp");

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
