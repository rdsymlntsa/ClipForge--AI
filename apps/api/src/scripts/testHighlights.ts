import "dotenv/config";

import mongoose from "mongoose";
import Video from "../models/Video.js";
import { detectHighlights } from "../services/highlightService.js";

const testHighlights = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI!);
    console.log("MongoDB connected");

    // Find a video that already has a transcript.
    const video = await Video.findOne({
      transcript: { $exists: true },
      "transcript.segments.0": { $exists: true },
    });

    if (!video?.transcript) {
      throw new Error("No video with a transcript found in MongoDB");
    }

    console.log("Video found:", video._id);
    console.log("Transcript segments:", video.transcript.segments.length);

    console.log("\nSending transcript to Groq...");

    const highlights = await detectHighlights(video.transcript);

    console.log("\nDetected highlights:");
    console.log(JSON.stringify(highlights, null, 2));

    console.log("\nTotal highlights:", highlights.length);
  } catch (error) {
    console.error("Highlight detection test failed:", error);
  } finally {
    await mongoose.disconnect();
  }
};

testHighlights();
