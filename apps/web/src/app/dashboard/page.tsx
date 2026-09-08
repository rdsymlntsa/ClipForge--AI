"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAppSelector } from "@/store/hooks";
import Sidebar from "@/components/dashboard/Sidebar";
import CreateVideoForm from "@/components/dashboard/CreateVideoForm";

const DashboardPage = () => {
  const router = useRouter();

  const { user, isInitialized } = useAppSelector((state) => state.auth);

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
      </section>
    </main>
  );
};

export default DashboardPage;
