"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { getVideos } from "@/features/videos/videoSlice";

import Sidebar from "@/components/dashboard/Sidebar";
import CreateVideoForm from "@/components/dashboard/CreateVideoForm";

const DashboardPage = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const { user, isInitialized } = useAppSelector((state) => state.auth);

  const { videos, fetchStatus, fetchError } = useAppSelector(
    (state) => state.videos,
  );

  useEffect(() => {
    if (isInitialized && !user) {
      router.replace("/login");
    }
  }, [isInitialized, user, router]);

  useEffect(() => {
    if (isInitialized && user) {
      dispatch(getVideos());
    }
  }, [isInitialized, user, dispatch]);

  if (!isInitialized || !user) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p>Loading...</p>
      </main>
    );
  }

  const statusStyles = {
    pending: "bg-yellow-100 text-yellow-700",
    processing: "bg-blue-100 text-blue-700",
    completed: "bg-green-100 text-green-700",
    failed: "bg-red-100 text-red-700",
  };

  return (
    <main className="flex min-h-screen bg-gray-50">
      <Sidebar />

      <section className="flex-1 p-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome back, {user.name}
        </h1>

        <p className="mt-2 text-gray-500">
          Turn your long-form videos into engaging shorts.
        </p>

        <CreateVideoForm />

        <div className="mt-10">
          <h2 className="text-2xl font-semibold text-gray-900">Your Videos</h2>

          {fetchStatus === "loading" && (
            <p className="mt-4 text-gray-500">Loading your videos...</p>
          )}

          {fetchStatus === "failed" && (
            <p className="mt-4 text-red-600">{fetchError}</p>
          )}

          {fetchStatus === "succeeded" && videos.length === 0 && (
            <p className="mt-4 text-gray-500">
              You haven't submitted any videos yet.
            </p>
          )}

          {videos.length > 0 && (
            <div className="mt-5 space-y-4">
              {videos.map((video) => (
                <Link
                  key={video._id}
                  href={`/dashboard/videos/${video._id}`}
                  className="block rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-teal-400 hover:shadow-md"
                >
                  <p className="break-all font-medium text-gray-900">
                    {video.youtubeUrl}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                        statusStyles[video.status]
                      }`}
                    >
                      {video.status}
                    </span>

                    <span className="text-sm text-gray-500">
                      Submitted:{" "}
                      {new Date(video.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <p className="mt-3 text-sm font-medium text-teal-600">
                    View details →
                  </p>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
};

export default DashboardPage;
