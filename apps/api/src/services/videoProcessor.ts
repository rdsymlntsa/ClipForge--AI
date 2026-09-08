import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import youtubedlImport from "youtube-dl-exec";

const youtubedl = youtubedlImport as unknown as (
  url: string,
  options: Record<string, unknown>,
) => Promise<unknown>;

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
