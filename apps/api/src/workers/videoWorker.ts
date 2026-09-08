import { Worker } from "bullmq";
import redis from "../config/redis.js";
import { connectDB } from "../config/db.js";
import Video from "../models/Video.js";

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
      await video.save();

      console.log(`Video ${videoId} is now processing`);

      // Actual video processing will come here later.

      video.status = "completed";
      await video.save();

      console.log(`Video ${videoId} completed`);
    },
    {
      connection: redis,
    },
  );

  videoWorker.on("completed", (job) => {
    console.log(`Job ${job.id} completed`);
  });

  videoWorker.on("failed", (job, error) => {
    console.error(`Job ${job?.id} failed:`, error);
  });

  console.log("Video worker started");
};

startWorker().catch((error) => {
  console.error("Worker failed to start:", error);
});
