"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { logout } from "@/features/auth/authSlice";

export default function Navbar() {
  const dispatch = useAppDispatch();
  const router = useRouter();

  const { user, isInitialized, status } = useAppSelector((state) => state.auth);

  const handleLogout = async () => {
    const result = await dispatch(logout());

    if (logout.fulfilled.match(result)) {
      router.push("/");
    }
  };

  return (
    <header className="w-full border-b border-gray-200 bg-teal-400 p-5">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <Link href="/" className="text-2xl font-bold text-gray-900">
          ClipForge AI
        </Link>

        <div className="hidden items-center gap-8 md:flex md:space-be">
          <Link
            href="#features"
            className="text-gray-600 transition hover:text-black"
          >
            Features
          </Link>

          <Link
            href="#how-it-works"
            className="text-gray-600 transition hover:text-black"
          >
            How It Works
          </Link>

          <Link
            href="#pricing"
            className="text-gray-600 transition hover:text-black"
          >
            Pricing
          </Link>
        </div>

        <div className="flex items-center gap-4">
          {!isInitialized ? (
            // Don't show auth buttons while checking the session
            <div className="h-10 w-32" />
          ) : user ? (
            <>
              <Link
                href="/dashboard"
                className="text-gray-700 transition hover:text-black"
              >
                Dashboard
              </Link>

              <button
                onClick={handleLogout}
                disabled={status === "loading"}
                className="rounded-lg bg-black px-5 py-2 text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {status === "loading" ? "Logging out..." : "Logout"}
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="text-gray-700 transition hover:text-black"
              >
                Sign In
              </Link>

              <Link
                href="/signup"
                className="rounded-lg bg-black px-5 py-2 text-white transition hover:bg-gray-800"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
