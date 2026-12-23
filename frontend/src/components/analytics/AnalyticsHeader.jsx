import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  Check,
  Copy,
  Link2,
} from "lucide-react";

function AnalyticsHeader({ url, isGuest }) {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);

  const shortUrl = `${import.meta.env.VITE_BASE_URL}/${url.shortCode}`;

  const handleCopy = async () => {
    try {
      setCopyError(false);

      await navigator.clipboard.writeText(shortUrl);

      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      setCopyError(true);
    }
  };

  const createdDate = new Date(url.createdAt).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <header className="mb-8">
      <Link
        to={isGuest ? "/" : "/dashboard"}
        className="group inline-flex items-center gap-2 text-sm font-medium text-secondary transition hover:text-primary"
      >
        <ArrowLeft
          size={16}
          className="transition-transform group-hover:-translate-x-1"
        />

        {isGuest ? "Back to Home" : "Back to Dashboard"}
      </Link>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-bold tracking-[-0.045em] text-primary sm:text-4xl">
          Link analytics
        </h1>

        {isGuest && (
          <span className="rounded-full border border-blue-500/20 bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-600 dark:text-blue-400">
            Guest link
          </span>
        )}
      </div>

      <p className="mt-2 text-sm text-secondary">
        Track clicks and understand how your link performs.
      </p>

      <div className="mt-7 rounded-xl border border-border bg-surface/80 p-5 backdrop-blur-sm sm:p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-start gap-4">
            <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-border bg-background sm:flex">
              <Link2
                size={22}
                strokeWidth={1.8}
                className="-rotate-45 text-accent"
              />
            </div>

            <div className="min-w-0">
              <a
                href={shortUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex max-w-full items-center gap-1.5 text-base font-semibold tracking-tight text-primary transition hover:text-accent sm:text-lg"
              >
                <span className="truncate">
                  {shortUrl.replace(/^https?:\/\//, "")}
                </span>

                <ArrowUpRight
                  size={16}
                  className="shrink-0 text-secondary transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </a>

              <p
                title={url.originalUrl}
                className="mt-1 truncate text-sm text-secondary"
              >
                {url.originalUrl}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg border border-border bg-background px-4 text-sm font-medium text-primary transition hover:border-blue-500/40 hover:text-accent active:scale-95"
          >
            {copied ? (
              <>
                <Check size={16} className="text-emerald-500" />
                Copied
              </>
            ) : (
              <>
                <Copy size={16} />
                Copy link
              </>
            )}
          </button>
        </div>

        {copyError && (
          <p role="alert" className="mt-3 text-sm text-red-500">
            Failed to copy link.
          </p>
        )}

        <div className="mt-5 flex items-center gap-2 border-t border-border pt-4 text-xs text-secondary sm:text-sm">
          <CalendarDays size={15} strokeWidth={1.7} />

          <span>Created on {createdDate}</span>
        </div>
      </div>
    </header>
  );
}

export default AnalyticsHeader;
