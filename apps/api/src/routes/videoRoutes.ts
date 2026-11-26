import express from "express";

import {
  createVideo,
  getVideos,
  getVideoById,
  getVideoClip,
} from "../controllers/videoController.js";

import { protect } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/", protect, createVideo);
router.get("/", protect, getVideos);

router.get("/:id/clips/:clipIndex", protect, getVideoClip);
router.get("/:id", protect, getVideoById);

export default router;
