import { Worker } from "bullmq";
import redis from "../config/redis.js";
import { connectDB } from "../config/db.js";
import Video from "../models/Video.js";
import {
  downloadYouTubeVideo,
  extractAudio,
} from "../services/videoProcessor.js";

const startWorker = async () => {
  await connectDB();

  const videoWorker = new Worker(
    "video-processing",
    async (job) => {
      const { videoId } = job.data;

      console.log("Processing video job:", job.id);
      console.log("Video ID:", videoId);

      const video = await Video.findById(videoId);

      if (!video) {
        throw new Error(`Video not found: ${videoId}`);
      }

      video.status = "processing";
      video.error = undefined;
      await video.save();

      try {
        console.log(`Video ${videoId} is now processing`);

        // Download video and extract audio.
        const videoPath = await downloadYouTubeVideo(video.youtubeUrl, videoId);

        console.log("Video downloaded:", videoPath);

        const audioPath = await extractAudio(videoPath, videoId);

        console.log("Audio extracted:", audioPath);

        video.status = "completed";
        await video.save();

        console.log(`Video ${videoId} completed`);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Video processing failed";

        const maxAttempts = job.opts.attempts ?? 1;

        // Mark the video as failed only after
        // the final BullMQ attempt.
        if (job.attemptsMade + 1 >= maxAttempts) {
          video.status = "failed";
          video.error = message;

          await video.save();

          console.log(`Video ${videoId} failed permanently: ${message}`);
        }

        // Important:
        // Throwing the error tells BullMQ that
        // this attempt failed and should be retried.
        throw error;
      }
    },
    {
      connection: redis,
    },
  );

  videoWorker.on("completed", (job) => {
    console.log(`Job ${job.id} completed`);
  });

  videoWorker.on("failed", (job, error) => {
    console.error(`Job ${job?.id} failed:`, error.message);
  });

  console.log("Video worker started");
};

startWorker().catch((error) => {
  console.error("Worker failed to start:", error);
});
