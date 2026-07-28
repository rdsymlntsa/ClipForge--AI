export default function HowItWorks() {
  const steps = [
    "Upload your video",
    "AI analyzes the content",
    "Review generated clips",
    "Export and publish",
  ];

  return (
    <section
      id="how-it-works"
      className="bg-gray-50 py-24"
    >
      <div className="mx-auto max-w-6xl px-6">
        <h2 className="mb-16 text-center text-4xl font-bold">
          How It Works
        </h2>

        <div className="grid gap-8 md:grid-cols-4">
          {steps.map((step, index) => (
            <div
              key={step}
              className="rounded-xl bg-white p-6 text-center shadow"
            >
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#39C5BB] font-bold text-white">
                {index + 1}
              </div>

              <p className="font-semibold">
                {step}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}