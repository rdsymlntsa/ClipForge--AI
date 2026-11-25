import { Request, Response } from "express";
import mongoose from "mongoose";
import Video from "../models/Video.js";
import { CreateVideoBody } from "../types/videoTypes.js";
import { videoQueue } from "../queues/videoQueue.js";

// Create a video-processing job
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

// Get one video, including its transcript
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
