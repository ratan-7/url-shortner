import { useState } from "react";
import { ArrowRight, Check, Copy, LoaderCircle } from "lucide-react";
import api from "../../services/api";

function DashboardShortener({ onCreated }) {
  const [originalUrl, setOriginalUrl] = useState("");
  const [customAlias, setCustomAlias] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!originalUrl.trim()) return;

    try {
      setLoading(true);
      setError("");
      setResult(null);
      setCopied(false);

      const payload = {
        originalUrl: originalUrl.trim(),
      };

      if (customAlias.trim()) {
        payload.customAlias = customAlias.trim();
      }

      const response = await api.post("/urls", payload);

      const createdUrl = response.data.data;

      setResult(createdUrl);

      onCreated({
        ...createdUrl,
        _id: createdUrl.id,
        clickCount: 0,
        isActive: true,
      });

      setOriginalUrl("");
      setCustomAlias("");
    } catch (error) {
      setError(error.response?.data?.message || "Failed to shorten URL");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(result.shortUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Failed to copy URL");
    }
  };

  return (
    <section className="relative overflow-hidden rounded-xl border border-border bg-surface">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(59,130,246,0.16),transparent_65%)]" />

      <div className="relative p-5 sm:p-7">
        <h2 className="text-xl font-semibold tracking-tight text-primary">
          Shorten a new link
        </h2>

        <p className="mt-1.5 text-sm text-secondary">
          Paste a long URL and add an alias if you like.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <input
            id="dashboard-url-input"
            type="url"
            placeholder="https://your-long-link.com/page"
            aria-label="Original URL"
            value={originalUrl}
            onChange={(e) => setOriginalUrl(e.target.value)}
            required
            className="h-12 w-full rounded-lg border border-border bg-background px-4 text-sm text-primary outline-none transition placeholder:text-secondary/70 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15"
          />

          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              placeholder="Custom alias (optional)"
              aria-label="Custom alias"
              value={customAlias}
              onChange={(e) => setCustomAlias(e.target.value)}
              maxLength={30}
              className="h-12 min-w-0 flex-none rounded-lg border border-border bg-background px-4 text-sm text-primary outline-none transition placeholder:text-secondary/70 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 sm:flex-auto"
            />

            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <LoaderCircle size={17} className="animate-spin" />
                  Shortening...
                </>
              ) : (
                <>
                  Shorten link
                  <ArrowRight size={17} />
                </>
              )}
            </button>
          </div>
        </form>

        {error && (
          <p role="alert" className="mt-4 text-sm text-red-500">
            {error}
          </p>
        )}

        {result && (
          <div className="mt-5 flex items-center justify-between gap-3 rounded-lg border border-border bg-background/70 p-3">
            <a
              href={result.shortUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="break-all text-sm font-medium text-blue-500 hover:underline"
            >
              {result.shortUrl}
            </a>

            <button
              type="button"
              onClick={handleCopy}
              aria-label={copied ? "Copied" : "Copy short URL"}
              className="shrink-0 rounded-lg p-2 text-secondary transition hover:text-primary"
            >
              {copied ? (
                <Check size={18} className="text-emerald-500" />
              ) : (
                <Copy size={18} />
              )}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

export default DashboardShortener;
