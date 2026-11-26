"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { getVideoById, clearSelectedVideo } from "@/features/videos/videoSlice";

import Sidebar from "@/components/dashboard/Sidebar";

const API_BASE_URL = "http://localhost:5000/api";

const formatTime = (seconds: number) => {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);

  return `${String(minutes).padStart(2, "0")}:${String(
    remainingSeconds,
  ).padStart(2, "0")}`;
};

const VideoDetailsPage = () => {
  const params = useParams();
  const router = useRouter();
  const dispatch = useAppDispatch();

  const videoId = params.id as string;

  const { user, isInitialized } = useAppSelector((state) => state.auth);

  const { selectedVideo, detailsStatus, detailsError } = useAppSelector(
    (state) => state.videos,
  );

  useEffect(() => {
    if (isInitialized && !user) {
      router.replace("/login");
    }
  }, [isInitialized, user, router]);

  useEffect(() => {
    if (isInitialized && user && videoId) {
      dispatch(getVideoById(videoId));
    }

    return () => {
      dispatch(clearSelectedVideo());
    };
  }, [isInitialized, user, videoId, dispatch]);

  if (!isInitialized || !user) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p>Loading...</p>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen bg-gray-50">
      <Sidebar />

      <section className="flex-1 p-8">
        <Link
          href="/dashboard"
          className="text-sm font-medium text-teal-600 hover:text-teal-700"
        >
          ← Back to Dashboard
        </Link>

        <h1 className="mt-5 text-3xl font-bold text-gray-900">Video Details</h1>

        {detailsStatus === "loading" && (
          <p className="mt-6 text-gray-500">Loading video details...</p>
        )}

        {detailsStatus === "failed" && (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-5">
            <p className="font-medium text-red-700">{detailsError}</p>
          </div>
        )}

        {detailsStatus === "succeeded" && selectedVideo && (
          <div className="mt-6 space-y-6">
            {/* Video information */}
            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-gray-900">
                Original Video
              </h2>

              <p className="mt-3 break-all text-sm text-gray-600">
                {selectedVideo.youtubeUrl}
              </p>

              <div className="mt-4 flex flex-wrap gap-4 text-sm text-gray-500">
                <span>
                  Status:{" "}
                  <span className="font-semibold capitalize text-gray-900">
                    {selectedVideo.status}
                  </span>
                </span>

                <span>
                  Submitted:{" "}
                  {new Date(selectedVideo.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>

            {/* AI-generated highlights */}
            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">
                    AI-Generated Highlights
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    Interesting moments identified by AI for YouTube Shorts.
                  </p>
                </div>

                {selectedVideo.highlights &&
                  selectedVideo.highlights.length > 0 && (
                    <span className="rounded-full bg-teal-50 px-3 py-1 text-sm font-semibold text-teal-700">
                      {selectedVideo.highlights.length} Highlights
                    </span>
                  )}
              </div>

              {!selectedVideo.highlights?.length && (
                <p className="mt-5 rounded-lg bg-gray-50 p-4 text-sm text-gray-500">
                  {selectedVideo.status === "processing" ||
                  selectedVideo.status === "pending"
                    ? "Highlights will appear here once video processing is complete."
                    : selectedVideo.status === "failed"
                      ? "Highlights could not be generated because video processing failed."
                      : "No highlights were detected for this video."}
                </p>
              )}

              {selectedVideo.highlights &&
                selectedVideo.highlights.length > 0 && (
                  <div className="mt-6 grid gap-4 md:grid-cols-2">
                    {selectedVideo.highlights.map((highlight, index) => (
                      <div
                        key={index}
                        className="rounded-xl border border-gray-200 p-5 transition hover:border-teal-300 hover:shadow-sm"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-sm font-bold text-teal-700">
                            {index + 1}
                          </span>

                          <span className="rounded-md bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-600">
                            {formatTime(highlight.start)} -{" "}
                            {formatTime(highlight.end)}
                          </span>
                        </div>

                        <h3 className="mt-4 font-semibold text-gray-900">
                          {highlight.title}
                        </h3>

                        <p className="mt-2 text-sm leading-6 text-gray-600">
                          {highlight.reason}
                        </p>

                        <p className="mt-4 text-xs font-medium text-gray-400">
                          Duration:{" "}
                          {formatTime(highlight.end - highlight.start)}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
            </div>

            {/* Generated clips */}
            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">
                    Generated Clips
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    Preview and download your AI-generated video clips.
                  </p>
                </div>

                {selectedVideo.clips && selectedVideo.clips.length > 0 && (
                  <span className="rounded-full bg-teal-50 px-3 py-1 text-sm font-semibold text-teal-700">
                    {selectedVideo.clips.length} Clips
                  </span>
                )}
              </div>

              {!selectedVideo.clips?.length && (
                <p className="mt-5 rounded-lg bg-gray-50 p-4 text-sm text-gray-500">
                  {selectedVideo.status === "processing" ||
                  selectedVideo.status === "pending"
                    ? "Your clips will appear here once processing is complete."
                    : selectedVideo.status === "failed"
                      ? "Clips could not be generated because processing failed."
                      : "No clips are available for this video."}
                </p>
              )}

              {selectedVideo.clips && selectedVideo.clips.length > 0 && (
                <div className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                  {selectedVideo.clips.map((clip, index) => {
                    const clipUrl = `${API_BASE_URL}/videos/${selectedVideo._id}/clips/${index}`;

                    return (
                      <div
                        key={`${clip.highlightIndex}-${index}`}
                        className="overflow-hidden rounded-xl border border-gray-200"
                      >
                        <div className="bg-black">
                          <video
                            controls
                            preload="metadata"
                            className="aspect-video w-full"
                            src={clipUrl}
                          >
                            Your browser does not support video playback.
                          </video>
                        </div>

                        <div className="p-4">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-teal-700">
                              CLIP {index + 1}
                            </span>

                            <span className="text-xs text-gray-500">
                              {formatTime(clip.duration)}
                            </span>
                          </div>

                          <h3 className="mt-2 font-semibold text-gray-900">
                            {clip.title}
                          </h3>

                          <p className="mt-2 text-sm leading-6 text-gray-600">
                            {clip.reason}
                          </p>

                          <a
                            href={`${clipUrl}?download=true`}
                            className="mt-4 inline-flex w-full items-center justify-center rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700"
                          >
                            Download Clip
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Transcript */}
            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
              <h2 className="text-xl font-semibold text-gray-900">
                Transcript
              </h2>

              {!selectedVideo.transcript && (
                <p className="mt-4 text-gray-500">
                  Transcript is not available yet.
                </p>
              )}

              {selectedVideo.transcript && (
                <>
                  <div className="mt-3 flex flex-wrap gap-5 text-sm text-gray-500">
                    <span>
                      Language:{" "}
                      <strong className="uppercase text-gray-900">
                        {selectedVideo.transcript.language}
                      </strong>
                    </span>

                    <span>
                      Duration:{" "}
                      <strong className="text-gray-900">
                        {formatTime(selectedVideo.transcript.duration)}
                      </strong>
                    </span>

                    <span>
                      Segments:{" "}
                      <strong className="text-gray-900">
                        {selectedVideo.transcript.segments.length}
                      </strong>
                    </span>
                  </div>

                  <div className="mt-6 max-h-[600px] space-y-3 overflow-y-auto pr-2">
                    {selectedVideo.transcript.segments.map((segment, index) => (
                      <div
                        key={index}
                        className="flex gap-4 rounded-lg p-3 transition hover:bg-gray-50"
                      >
                        <span className="shrink-0 pt-0.5 text-sm font-semibold text-teal-600">
                          {formatTime(segment.start)}
                        </span>

                        <p className="text-sm leading-6 text-gray-700">
                          {segment.text}
                        </p>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </section>
    </main>
  );
};

export default VideoDetailsPage;
