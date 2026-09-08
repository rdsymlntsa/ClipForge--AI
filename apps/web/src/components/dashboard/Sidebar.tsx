"use client";

import Link from "next/link";

const Sidebar = () => {
  return (
    <aside className="hidden w-64 shrink-0 border-r border-gray-200 bg-white md:block">
      <div className="flex h-full flex-col p-6">
        <div className="mb-8">
          <h2 className="text-xl font-bold text-gray-900">ClipForge AI</h2>
        </div>

        <nav className="space-y-2">
          <Link
            href="/dashboard"
            className="block rounded-lg bg-[#39C5BB] px-4 py-3 font-medium text-white"
          >
            Dashboard
          </Link>

          <Link
            href="/dashboard/videos"
            className="block rounded-lg px-4 py-3 font-medium text-gray-600 transition hover:bg-gray-100 hover:text-black"
          >
            My Videos
          </Link>

          <Link
            href="/dashboard/settings"
            className="block rounded-lg px-4 py-3 font-medium text-gray-600 transition hover:bg-gray-100 hover:text-black"
          >
            Settings
          </Link>
        </nav>
      </div>
    </aside>
  );
};

export default Sidebar;
