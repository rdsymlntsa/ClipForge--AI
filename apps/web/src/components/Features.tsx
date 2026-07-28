import FeatureCard from "../components/FeatureCard";

export default function Features() {
  return (
    <section id="features" className="mx-auto max-w-7xl px-6 py-24">
      <h2 className="mb-12 text-center text-4xl font-bold">Features</h2>

      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        <FeatureCard
          title="AI Clip Detection"
          description="Automatically detects the most engaging moments from your videos."
        />

        <FeatureCard
          title="Auto Captions"
          description="Generate subtitles with customizable styles."
        />

        <FeatureCard
          title="Vertical Formatting"
          description="Convert videos into perfect 9:16 Shorts format."
        />

        <FeatureCard
          title="AI Titles"
          description="Generate engaging titles for social media."
        />

        <FeatureCard
          title="Lightning Fast"
          description="Process videos in minutes instead of hours."
        />

        <FeatureCard
          title="Export Anywhere"
          description="Export for YouTube Shorts, TikTok, and Instagram Reels."
        />
      </div>
    </section>
  );
}
