"use client";

import { useState } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { createVideo } from "@/features/videos/videoSlice";

type VideoFormat = "original" | "vertical";

const CreateVideoForm = () => {
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [format, setFormat] = useState<VideoFormat>("vertical");

  const dispatch = useAppDispatch();

  const { status, error } = useAppSelector((state) => state.videos);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const result = await dispatch(
      createVideo({
        youtubeUrl,
        format,
      }),
    );

    if (createVideo.fulfilled.match(result)) {
      setYoutubeUrl("");
      setFormat("vertical");
    }
  };

  return (
    <div className="mt-8 max-w-3xl rounded-2xl bg-white p-8 shadow-sm">
      <h2 className="text-xl font-semibold text-gray-900">
        Create a new short
      </h2>

      <p className="mt-2 text-gray-500">
        Paste a YouTube video link and let ClipForge AI find the best moments.
      </p>

      <form onSubmit={handleSubmit} className="mt-6">
        <label
          htmlFor="youtubeUrl"
          className="mb-2 block text-sm font-medium text-gray-700"
        >
          YouTube video URL
        </label>

        <input
          id="youtubeUrl"
          type="url"
          required
          value={youtubeUrl}
          onChange={(e) => setYoutubeUrl(e.target.value)}
          placeholder="https://www.youtube.com/watch?v=..."
          className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-[#39C5BB] focus:ring-1 focus:ring-[#39C5BB]"
        />

        <div className="mt-6">
          <p className="mb-3 text-sm font-medium text-gray-700">
            Choose your output format
          </p>

          <div className="grid gap-4 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setFormat("original")}
              className={`rounded-xl border-2 p-4 text-left transition ${
                format === "original"
                  ? "border-[#39C5BB] bg-[#39C5BB]/5"
                  : "border-gray-200 hover:border-gray-300"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-gray-900">
                  Original format
                </span>

                <span
                  className={`h-4 w-4 rounded-full border-2 ${
                    format === "original"
                      ? "border-[#39C5BB] bg-[#39C5BB]"
                      : "border-gray-300"
                  }`}
                />
              </div>

              <p className="mt-2 text-sm text-gray-500">
                Preserve the original video's aspect ratio without cropping.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setFormat("vertical")}
              className={`rounded-xl border-2 p-4 text-left transition ${
                format === "vertical"
                  ? "border-[#39C5BB] bg-[#39C5BB]/5"
                  : "border-gray-200 hover:border-gray-300"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-gray-900">
                  Vertical (9:16)
                </span>

                <span
                  className={`h-4 w-4 rounded-full border-2 ${
                    format === "vertical"
                      ? "border-[#39C5BB] bg-[#39C5BB]"
                      : "border-gray-300"
                  }`}
                />
              </div>

              <p className="mt-2 text-sm text-gray-500">
                Centre-crop the video into a vertical format for Shorts and
                Reels.
              </p>
            </button>
          </div>
        </div>

        {error && <p className="mt-3 text-sm text-red-500">{error}</p>}

        {status === "succeeded" && (
          <p className="mt-3 text-sm text-green-600">
            Video submitted successfully!
          </p>
        )}

        <button
          type="submit"
          disabled={status === "loading"}
          className="mt-5 rounded-lg bg-[#39C5BB] px-6 py-3 font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {status === "loading" ? "Submitting..." : "Generate Shorts"}
        </button>
      </form>
    </div>
  );
};

export default CreateVideoForm;
