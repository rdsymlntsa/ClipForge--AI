import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-gray-200 py-10">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-6 md:flex-row">
        <div>
          <h3 className="text-xl font-bold">
            ClipForge AI
          </h3>

          <p className="text-gray-500">
            AI-powered short video generation.
          </p>
        </div>

        <div className="flex gap-6">
          <Link href="/">Home</Link>
          <Link href="#features">Features</Link>
          <Link href="#how-it-works">How It Works</Link>
          <Link href="#">Contact</Link>
        </div>
      </div>
    </footer>
  );
}