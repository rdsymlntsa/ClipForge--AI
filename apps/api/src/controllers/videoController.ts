import { Request, Response } from "express";
import mongoose from "mongoose";
import { access } from "node:fs/promises";
import path from "node:path";

import Video from "../models/Video.js";
import { CreateVideoBody } from "../types/videoTypes.js";
import { videoQueue } from "../queues/videoQueue.js";

// Create a video-processing job

export const createVideo = async (
  req: Request<{}, {}, CreateVideoBody>,
  res: Response,
) => {
  try {
    const { youtubeUrl, format } = req.body;

    if (!youtubeUrl || typeof youtubeUrl !== "string" || !youtubeUrl.trim()) {
      return res.status(400).json({
        success: false,
        message: "A valid YouTube URL is required",
      });
    }

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    if (format !== "original" && format !== "vertical") {
      return res.status(400).json({
        success: false,
        message: "Format must be either original or vertical",
      });
    }

    const video = await Video.create({
      user: req.user._id,
      youtubeUrl: youtubeUrl.trim(),
      format,
      status: "pending",
    });

    await videoQueue.add("process-video", {
      videoId: video._id.toString(),
      format,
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

// Get all videos belonging to the logged-in user
export const getVideos = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const videos = await Video.find({
      user: req.user._id,
    })
      .select("-transcript")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: videos.length,
      videos,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Internal Server Error",
    });
  }
};

// Get one video, including its transcript and clip metadata
export const getVideoById = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid video ID",
      });
    }

    const video = await Video.findOne({
      _id: id,
      user: req.user._id,
    });

    if (!video) {
      return res.status(404).json({
        success: false,
        message: "Video not found",
      });
    }

    return res.status(200).json({
      success: true,
      video,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Internal Server Error",
    });
  }
};

// Stream or download a generated clip
export const getVideoClip = async (
  req: Request<{ id: string; clipIndex: string }>,
  res: Response,
) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const { id, clipIndex: clipIndexParam } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid video ID",
      });
    }

    const clipIndex = Number(clipIndexParam);

    if (!Number.isInteger(clipIndex) || clipIndex < 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid clip index",
      });
    }

    // Only allow access to videos owned by the logged-in user.
    const video = await Video.findOne({
      _id: id,
      user: req.user._id,
    });

    if (!video) {
      return res.status(404).json({
        success: false,
        message: "Video not found",
      });
    }

    const clip = video.clips?.[clipIndex];

    if (!clip) {
      return res.status(404).json({
        success: false,
        message: "Clip not found",
      });
    }

    // Only serve files from this video's generated clips directory.
    const clipsDirectory = path.resolve(process.cwd(), "temp", "clips", id);

    const clipPath = path.resolve(clip.path);
    const relativePath = path.relative(clipsDirectory, clipPath);

    if (relativePath.startsWith("..") || path.isAbsolute(relativePath)) {
      return res.status(403).json({
        success: false,
        message: "Invalid clip file path",
      });
    }

    // Make sure the generated file still exists.
    try {
      await access(clipPath);
    } catch {
      return res.status(404).json({
        success: false,
        message: "Clip file not found",
      });
    }

    const filename = `clip-${clipIndex + 1}.mp4`;

    if (req.query.download === "true") {
      return res.download(clipPath, filename);
    }

    return res.sendFile(clipPath, {
      headers: {
        "Content-Type": "video/mp4",
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Internal Server Error",
    });
  }
};
