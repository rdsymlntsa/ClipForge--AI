"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { getVideoById, clearSelectedVideo } from "@/features/videos/videoSlice";

import Sidebar from "@/components/dashboard/Sidebar";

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
