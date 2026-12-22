import { useState } from "react";
import {
  Link2,
  ArrowDown,
  Copy,
  Check,
  MousePointerClick,
  TrendingUp,
} from "lucide-react";

function PastePreview() {
  return (
    <div className="flex h-full items-center justify-center px-5">
      <div className="w-full rounded-xl border border-border bg-surface p-3 shadow-sm">
        <div className="mb-2 flex items-center gap-2">
          <Link2 size={14} className="text-accent" />
          <span className="text-xs font-medium text-secondary">
            Destination URL
          </span>
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-blue-500/30 bg-background px-3 py-3">
          <div className="typing-preview text-xs text-primary">
            https://example.com/my-portfolio
          </div>

          <span className="typing-cursor h-4 w-0.5 shrink-0 bg-blue-500" />
        </div>
      </div>
    </div>
  );
}

function ShortenPreview() {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText("https://go.example/folio");
      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 px-5">
      <div className="w-full truncate rounded-lg border border-border bg-surface px-3 py-2.5 text-xs text-secondary">
        https://example.com/my-portfolio
      </div>

      <ArrowDown size={18} className="shorten-arrow text-accent" />

      <div className="flex w-full items-center justify-between gap-2 rounded-lg border border-blue-500/30 bg-blue-500/5 px-3 py-2.5">
        <span className="truncate text-sm font-semibold text-accent">
          go.example/folio
        </span>

        <button
          type="button"
          onClick={handleCopy}
          aria-label="Copy example short URL"
          className="shrink-0 rounded-md p-1 text-secondary transition hover:text-accent"
        >
          {copied ? (
            <Check size={17} className="text-emerald-500" />
          ) : (
            <Copy size={17} />
          )}
        </button>
      </div>
    </div>
  );
}

function AnalyticsPreview() {
  const bars = [25, 42, 35, 57, 46, 72, 60, 85, 68, 95, 78, 100];

  return (
    <div className="flex h-full flex-col justify-center px-6">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <div className="mb-1 flex items-center gap-1.5 text-secondary">
            <MousePointerClick size={14} />
            <span className="text-xs">Total clicks</span>
          </div>

          <p className="text-2xl font-bold text-primary">1,284</p>
        </div>

        <div className="flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
          <TrendingUp size={14} />
          24.8%
        </div>
      </div>

      <div className="flex h-16 items-end gap-1.5">
        {bars.map((height, index) => (
          <div
            key={index}
            className="preview-bar flex-1 rounded-t-sm bg-gradient-to-t from-blue-600/40 to-blue-400"
            style={{
              height: `${height}%`,
              animationDelay: `${index * 80}ms`,
            }}
          />
        ))}
      </div>
    </div>
  );
}

function HowItWorks() {
  const steps = [
    {
      number: "01",
      title: "Paste your link",
      description:
        "Enter your long URL and choose a custom alias if you're signed in.",
      preview: <PastePreview />,
    },
    {
      number: "02",
      title: "Shorten & share",
      description:
        "Create a clean, memorable short link and share it anywhere.",
      preview: <ShortenPreview />,
    },
    {
      number: "03",
      title: "Track your clicks",
      description:
        "Explore click activity and discover how your links perform.",
      preview: <AnalyticsPreview />,
    },
  ];

  return (
    <section
      id="how-it-works"
      className="scroll-mt-24 border-t border-border py-24 sm:py-32"
    >
      <div className="mx-auto max-w-6xl px-5">
        <div className="mb-14 text-center">
          <p className="mb-5 text-xs font-semibold uppercase tracking-[0.25em] text-accent">
            How it works
          </p>

          <h2 className="text-3xl font-extrabold tracking-[-0.05em] text-primary sm:text-5xl">
            From long URLs to short links.
          </h2>

          <p className="mx-auto mt-5 max-w-lg text-base leading-7 text-secondary">
            Three simple steps to shorten, share and track your links.
          </p>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          {steps.map((step) => (
            <article
              key={step.number}
              className="group rounded-3xl border border-border bg-surface p-2.5 transition-all duration-300 hover:-translate-y-1 hover:border-blue-500/40 hover:shadow-xl hover:shadow-blue-500/5"
            >
              <div className="h-48 overflow-hidden rounded-2xl border border-border/60 bg-background">
                {step.preview}
              </div>

              <div className="px-4 pb-5 pt-6">
                <div className="mb-3 flex items-center gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border text-xs font-semibold text-secondary transition-colors group-hover:border-blue-500/40 group-hover:text-accent">
                    {step.number}
                  </span>

                  <h3 className="text-lg font-bold tracking-tight text-primary">
                    {step.title}
                  </h3>
                </div>

                <p className="text-sm leading-6 text-secondary">
                  {step.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default HowItWorks;
