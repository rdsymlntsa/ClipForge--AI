"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { logout } from "@/features/auth/authSlice";

const DashboardPage = () => {
  const dispatch = useAppDispatch();
  const router = useRouter();

  const { user, isInitialized, status } = useAppSelector(
    (state) => state.auth,
  );

  useEffect(() => {
    if (isInitialized && !user) {
      router.replace("/login");
    }
  }, [isInitialized, user, router]);

  if (!isInitialized || !user) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p>Loading...</p>
      </main>
    );
  }

  const handleLogout = async () => {
    const result = await dispatch(logout());

    if (logout.fulfilled.match(result)) {
      router.replace("/login");
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4">
      <h1 className="text-3xl font-bold">Dashboard</h1>

      <div className="text-center">
        <p>Welcome, {user.name}!</p>
        <p className="text-gray-500">{user.email}</p>
      </div>

      <button
        onClick={handleLogout}
        disabled={status === "loading"}
        className="rounded-lg bg-red-500 px-6 py-3 font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {status === "loading" ? "Logging out..." : "Logout"}
      </button>
    </main>
  );
};

export default DashboardPage;