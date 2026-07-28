export default function Hero() {
  return (
    <section className="mx-auto flex min-h-[85vh] max-w-7xl items-center justify-between px-6 py-20">
      <div className="max-w-2xl">
        <h1 className="mb-6 text-6xl font-extrabold leading-tight text-gray-900">
          Turn Long Videos into
          <span className="block text-[#39C5BB]">Viral Short Clips</span>
          with AI
        </h1>

        <p className="mb-8 text-lg text-gray-600">
          Upload podcasts, interviews, webinars, or paste a YouTube link.
          ClipForge AI automatically finds engaging moments, generates
          subtitles, and creates ready-to-publish short videos.
        </p>

        <div className="flex gap-4">
          <button className="rounded-lg bg-[#39C5BB] px-6 py-3 font-semibold text-white hover:opacity-90">
            Get Started
          </button>

          <button className="rounded-lg border border-gray-300 px-6 py-3 font-semibold hover:bg-gray-100">
            Watch Demo
          </button>
        </div>
      </div>

      <div className="hidden h-112.5 w-112.5 items-center justify-center rounded-3xl bg-gray-100 lg:flex">
        <p className="text-xl text-gray-500">App Preview</p>
      </div>
    </section>
  );
}
