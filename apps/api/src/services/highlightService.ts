import groq from "../config/groq.js";
import type { Highlight } from "../types/highlightTypes.js";
import type { ITranscript } from "../models/Video.js";

export const detectHighlights = async (
  transcript: ITranscript,
): Promise<Highlight[]> => {
  if (!transcript.segments.length) {
    throw new Error("Transcript contains no segments");
  }

  const formattedTranscript = transcript.segments
    .map(
      (segment) =>
        `[${segment.start.toFixed(2)} - ${segment.end.toFixed(2)}] ${segment.text}`,
    )
    .join("\n");

  const response = await groq.chat.completions.create({
    model: "openai/gpt-oss-120b",
    messages: [
      {
        role: "system",
        content: `
You are an expert video editor who identifies engaging moments
from long-form videos for YouTube Shorts.

Your task is to identify the most interesting, engaging, and
self-contained moments from the provided transcript.

Selection guidelines:
- Find approximately 5 to 10 strong highlights.
- Prefer moments with interesting insights, surprising statements,
  humor, storytelling, useful information, or strong opinions.
- Each highlight should ideally be 30 to 60 seconds long.
- Prefer complete thoughts with natural beginning and ending points.
- Avoid moments that require too much context from outside the clip.
- Do not invent dialogue or timestamps.
- Use timestamps from the provided transcript.
- Keep highlights within the video's duration.
- Do not return overlapping highlights unless absolutely necessary.
- If the video is too short or has fewer interesting moments,
  return fewer highlights rather than inventing them.

Return valid JSON in exactly this structure:
{
  "highlights": [
    {
      "start": 10.5,
      "end": 48.2,
      "title": "A short engaging title",
      "reason": "Why this moment would make a good short"
    }
  ]
}
        `,
      },
      {
        role: "user",
        content: `
Video duration: ${transcript.duration} seconds

Transcript:
${formattedTranscript}
        `,
      },
    ],
    response_format: {
      type: "json_object",
    },
    max_completion_tokens: 4096,
  });

  const content = response.choices[0]?.message?.content;

  if (!content) {
    throw new Error("Groq returned an empty response");
  }

  const parsed = JSON.parse(content);

  if (!Array.isArray(parsed.highlights)) {
    throw new Error("Invalid response: highlights must be an array");
  }

  const highlights: Highlight[] = parsed.highlights
    .filter((item: unknown): item is Highlight => {
      if (!item || typeof item !== "object") {
        return false;
      }

      const highlight = item as Record<string, unknown>;

      return (
        typeof highlight.start === "number" &&
        Number.isFinite(highlight.start) &&
        typeof highlight.end === "number" &&
        Number.isFinite(highlight.end) &&
        typeof highlight.title === "string" &&
        typeof highlight.reason === "string"
      );
    })
    .filter(
      (highlight: Highlight) =>
        highlight.start >= 0 &&
        highlight.end > highlight.start &&
        highlight.end <= transcript.duration,
    );

  return highlights;
};
