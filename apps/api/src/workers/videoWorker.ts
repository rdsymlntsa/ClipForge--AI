import { Worker } from "bullmq";
import redis from "../config/redis.js";

const videoWorker = new Worker(
  "video-processing",
  async (job) => {
    console.log("Processing video job:", job.id);
    console.log("Video ID:", job.data.videoId);

    // Actual video processing will come here later.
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