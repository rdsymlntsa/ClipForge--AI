import Link from "next/link";


export default function Navbar() {
  return (
    <header className="w-full p-5 border-b border-gray-200 bg-teal-400">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <Link
          href="/"
          className="text-2xl font-bold text-gray-900"
        >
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
        </div>
      </nav>
    </header>
  );
}