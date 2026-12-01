import { Worker } from "bullmq";
import redis from "../config/redis.js";
import { connectDB } from "../config/db.js";
import Video from "../models/Video.js";

import {
  downloadYouTubeVideo,
  extractAudio,
  generateClip,
} from "../services/videoProcessor.js";

import { transcribeAudio } from "../services/transcriptionService.js";
import { detectHighlights } from "../services/highlightService.js";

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

      const format = video.format;

      if (format !== "original" && format !== "vertical") {
        throw new Error(`Invalid video format: ${format}`);
      }

      console.log("Selected video format:", format);

      video.status = "processing";
      video.error = undefined;
      video.highlights = [];
      video.clips = [];

      await video.save();

      try {
        // Step 1: Download YouTube video
        const videoPath = await downloadYouTubeVideo(video.youtubeUrl, videoId);

        console.log("Video downloaded:", videoPath);

        // Step 2: Extract audio
        const audioPath = await extractAudio(videoPath, videoId);

        console.log("Audio extracted:", audioPath);

        // Step 3: Transcribe audio using local Whisper
        const transcript = await transcribeAudio(audioPath);

        console.log(
          `Transcription completed. Language: ${transcript.language}`,
        );

        console.log(`Transcript segments: ${transcript.segments.length}`);

        // Step 4: Save transcript in MongoDB
        video.transcript = transcript;
        await video.save();

        // Step 5: Detect highlights using Groq
        console.log("Detecting video highlights...");

        const highlights = await detectHighlights(transcript);

        console.log(`Highlights detected: ${highlights.length}`);

        // Step 6: Save highlights
        video.highlights = highlights;
        await video.save();

        // Step 7: Generate clips in the selected format
        console.log(`Generating ${format} clips...`);

        for (let i = 0; i < highlights.length; i++) {
          const highlight = highlights[i];

          console.log(
            `Generating ${format} clip ${i + 1}/${highlights.length}`,
          );

          const clipPath = await generateClip(
            videoPath,
            videoId,
            highlight.start,
            highlight.end,
            i,
            format,
          );

          video.clips.push({
            highlightIndex: i,
            start: highlight.start,
            end: highlight.end,
            title: highlight.title,
            reason: highlight.reason,
            duration: highlight.end - highlight.start,
            path: clipPath,
          });

          // Persist each clip immediately
          await video.save();

          console.log(`Clip ${i + 1}/${highlights.length} generated and saved`);
        }

        // Step 8: Mark video as completed
        video.status = "completed";
        await video.save();

        console.log(`Video ${videoId} completed`);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Video processing failed";

        const maxAttempts = job.opts.attempts ?? 1;

        // Mark failed only after the final BullMQ attempt
        if (job.attemptsMade + 1 >= maxAttempts) {
          video.status = "failed";
          video.error = message;

          await video.save();

          console.log(`Video ${videoId} failed permanently: ${message}`);
        }

        // Throwing allows BullMQ to retry the job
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
