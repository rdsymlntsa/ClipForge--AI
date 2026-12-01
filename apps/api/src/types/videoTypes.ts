export type VideoFormat = "original" | "vertical";

export interface CreateVideoBody {
  youtubeUrl: string;
  format: VideoFormat;
}
