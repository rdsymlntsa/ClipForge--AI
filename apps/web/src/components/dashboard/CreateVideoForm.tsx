"use client";

import { useState } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { createVideo } from "@/features/videos/videoSlice";

const CreateVideoForm = () => {
  const [youtubeUrl, setYoutubeUrl] = useState("");

  const dispatch = useAppDispatch();

  const { status, error } = useAppSelector((state) => state.videos);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const result = await dispatch(
      createVideo({
        youtubeUrl,
      }),
    );

    if (createVideo.fulfilled.match(result)) {
      setYoutubeUrl("");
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

        {error && <p className="mt-2 text-sm text-red-500">{error}</p>}

        {status === "succeeded" && (
          <p className="mt-2 text-sm text-green-600">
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
