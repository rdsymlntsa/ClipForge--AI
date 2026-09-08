import { Request, Response } from "express";
import Video from "../models/Video.js";
import { CreateVideoBody } from "../types/videoTypes.js";
import { videoQueue } from "../queues/videoQueue.js";

export const createVideo = async (
  req: Request<{}, {}, CreateVideoBody>,
  res: Response,
) => {
  try {
    const { youtubeUrl } = req.body;

    if (!youtubeUrl) {
      return res.status(400).json({
        success: false,
        message: "YouTube URL is required",
      });
    }

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const video = await Video.create({
      user: req.user._id,
      youtubeUrl,
      status: "pending",
    });

    await videoQueue.add("process-video", {
      videoId: video._id.toString(),
    });

    return res.status(201).json({
      success: true,
      message: "Video submitted successfully",
      video,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Internal Server Error",
    });
  }
};
