import { useContext, useState } from "react";
import { Link } from "react-router-dom";
import {
  Link2,
  ArrowRight,
  Zap,
  ChartNoAxesCombined,
  Globe,
  Copy,
  Check,
  Trash2,
  ExternalLink,
  Clock3,
  LoaderCircle,
} from "lucide-react";

import api from "../services/api";
import AuthContext from "../context/AuthContext";
import InteractiveGrid from "../components/common/InteractiveGrid";
import HeroIllustrations from "../components/common/HeroIllustrations";
import HowItWorks from "../components/home/HowItWorks";
import Features from "../components/home/Features";
import DashboardPreview from "../components/home/DashboardPreview";
import FinalCTA from "../components/home/FinalCTA";
import Footer from "../components/common/Footer";
import SectionDivider from "../components/home/SectionDivider";

import {
  getGuestUrls,
  saveGuestUrl,
  removeGuestUrl,
} from "../utils/guestStorage";

function Home() {
  const [originalUrl, setOriginalUrl] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copyMessage, setCopyMessage] = useState("");
  const [customAlias, setCustomAlias] = useState("");
  const [guestUrls, setGuestUrls] = useState(getGuestUrls);
  const [deletingId, setDeletingId] = useState(null);

  const { user } = useContext(AuthContext);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!originalUrl.trim()) {
      setError("Please enter a URL");
      return;
    }

    setLoading(true);
    setError("");
    setCopyMessage("");
    setResult(null);

    try {
      const payload = {
        originalUrl: originalUrl.trim(),
      };

      if (user && customAlias.trim()) {
        payload.customAlias = customAlias.trim();
      }

      const response = await api.post("/urls", payload);

      const createdUrl = response.data.data;

      setResult(createdUrl);
      setOriginalUrl("");
      setCustomAlias("");

      if (createdUrl.ownerType === "guest") {
        try {
          setGuestUrls(saveGuestUrl(createdUrl));
        } catch {
          setError("URL created, but could not save it in this browser.");
        }
      }
    } catch (error) {
      setError(error.response?.data?.message || "Failed to shorten URL");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(result.shortUrl);
      setCopyMessage("Copied!");
    } catch {
      setCopyMessage("Copy failed");
    }
  };

  const handleGuestDelete = async (url) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${url.shortCode}?`,
    );

    if (!confirmed) return;

    try {
      setDeletingId(url.id);

      await api.delete(`/urls/guest/${url.id}`, {
        headers: {
          "X-Management-Token": url.managementToken,
        },
      });

      setGuestUrls(removeGuestUrl(url.id));

      setResult((current) => (current?.id === url.id ? null : current));
    } catch (error) {
      alert(error.response?.data?.message || "Failed to delete URL");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <main>
      <section
        id="hero"
        className="relative isolate -mt-[82px] flex min-h-[100svh] scroll-mt-24 items-center justify-center overflow-hidden bg-background px-5 pb-20 pt-[162px]"
      >
        <InteractiveGrid />
        <HeroIllustrations />
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-[450px] w-[450px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-500/10 blur-[120px]" />

        <div className="relative z-10 mx-auto w-full max-w-3xl text-center">
          <div className="mx-auto mb-9 flex h-16 w-16 -rotate-6 items-center justify-center rounded-2xl border border-blue-400/30 bg-gradient-to-br from-blue-400 to-blue-700 shadow-2xl shadow-blue-500/30 ring-8 ring-blue-500/10 transition-transform duration-500 hover:rotate-0 sm:h-20 sm:w-20 sm:rounded-3xl">
            <Link2
              size={42}
              strokeWidth={2.5}
              className="-rotate-45 text-white"
            />
          </div>

          <h1 className="text-5xl font-extrabold leading-[1.08] tracking-[-0.065em] text-primary sm:text-7xl lg:text-[88px]">
            Short links.
            <br />
            <span className="bg-gradient-to-r from-blue-400 via-blue-500 to-violet-400 bg-clip-text text-transparent">
              Big impact.
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-lg text-base leading-7 text-secondary sm:text-lg">
            Turn long URLs into memorable links.
            <br />
            Share them anywhere and track every click.
          </p>

          <form
            onSubmit={handleSubmit}
            className="mx-auto mt-10 w-full max-w-xl"
          >
            <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface/90 p-2.5 shadow-xl shadow-blue-500/5 backdrop-blur-xl transition-all duration-300 focus-within:border-blue-500/60 focus-within:ring-4 focus-within:ring-blue-500/10 sm:flex-row sm:items-center">
              <div className="flex min-w-0 flex-1 items-center gap-3 px-3">
                <Link2 size={21} className="shrink-0 text-secondary" />

                <input
                  id="shorten-input"
                  type="url"
                  placeholder="Paste a long URL here"
                  aria-label="Original URL"
                  value={originalUrl}
                  onChange={(e) => setOriginalUrl(e.target.value)}
                  className="w-full min-w-0 bg-transparent py-3 text-base text-primary outline-none placeholder:text-secondary"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="group flex shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white transition-all duration-300 hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <LoaderCircle size={18} className="animate-spin" />
                    Shortening...
                  </>
                ) : (
                  <>
                    Shorten link
                    <ArrowRight
                      size={18}
                      className="transition-transform duration-300 group-hover:translate-x-1"
                    />
                  </>
                )}
              </button>
            </div>

            {user && (
              <div className="mt-4">
                <input
                  type="text"
                  placeholder="Custom alias (optional)"
                  aria-label="Custom alias"
                  value={customAlias}
                  onChange={(e) => setCustomAlias(e.target.value)}
                  maxLength={30}
                  className="w-full rounded-xl border border-border bg-surface/80 px-5 py-3.5 text-sm text-primary outline-none transition placeholder:text-secondary focus:border-blue-500"
                />

                <p className="mt-2 text-xs text-secondary">
                  3–30 characters. Letters, numbers, hyphens and underscores
                  only.
                </p>
              </div>
            )}
          </form>

          {error && (
            <div
              role="alert"
              className="mx-auto mt-5 max-w-xl rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400"
            >
              {error}
            </div>
          )}

          {result && (
            <div className="mx-auto mt-6 max-w-xl rounded-2xl border border-border bg-surface/90 p-5 text-left shadow-lg backdrop-blur-xl">
              <div className="mb-4 flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500/10">
                  <Check
                    size={16}
                    className="text-emerald-600 dark:text-emerald-400"
                  />
                </div>

                <p className="text-sm font-semibold text-primary">
                  Your short link is ready
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <a
                  href={result.shortUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-w-0 items-center gap-2 break-all font-semibold text-accent hover:underline"
                >
                  {result.shortUrl}

                  <ExternalLink size={16} className="shrink-0" />
                </a>

                <button
                  type="button"
                  onClick={handleCopy}
                  className="flex shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
                >
                  {copyMessage === "Copied!" ? (
                    <>
                      <Check size={16} />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy size={16} />
                      Copy
                    </>
                  )}
                </button>
              </div>

              {copyMessage && (
                <p
                  role="status"
                  className={
                    copyMessage === "Copied!"
                      ? "sr-only"
                      : "mt-3 text-sm text-red-500"
                  }
                >
                  {copyMessage}
                </p>
              )}

              {result.expiresAt && (
                <div className="mt-4 flex items-center gap-2 border-t border-border pt-4 text-xs text-secondary">
                  <Clock3 size={15} />

                  <span>
                    Expires on{" "}
                    {new Date(result.expiresAt).toLocaleString("en-IN")}
                  </span>
                </div>
              )}
            </div>
          )}

          <div className="mt-7 flex flex-wrap items-center justify-center gap-5 text-xs text-secondary sm:gap-7 sm:text-sm">
            <span className="flex items-center gap-1.5">
              <Zap size={15} />
              Fast redirects
            </span>

            <span className="flex items-center gap-1.5">
              <ChartNoAxesCombined size={15} />
              Click analytics
            </span>

            <span className="flex items-center gap-1.5">
              <Globe size={15} />
              {user ? "Custom aliases" : "No signup required"}
            </span>
          </div>
        </div>
      </section>

      {!user && guestUrls.length > 0 && (
        <section className="mx-auto max-w-4xl px-5 py-20">
          <div className="mb-8">
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-bold tracking-tight text-primary sm:text-3xl">
                Your recent links
              </h2>

              <span className="rounded-full bg-blue-500/10 px-3 py-1 text-sm font-semibold text-accent">
                {guestUrls.length}
              </span>
            </div>

            <p className="mt-2 text-sm text-secondary">
              Guest links are saved for this browser session and expire after 7
              days.
            </p>
          </div>

          <div className="space-y-4">
            {guestUrls.map((url) => (
              <div
                key={url.id}
                className="rounded-2xl border border-border bg-surface p-5 transition-all duration-300 hover:border-blue-500/40 hover:shadow-lg hover:shadow-blue-500/5 sm:p-6"
              >
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-start gap-4">
                    <div className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-accent sm:flex">
                      <Link2 size={22} />
                    </div>

                    <div className="min-w-0">
                      <a
                        href={url.shortUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex max-w-full items-center gap-2 break-all font-semibold text-accent hover:underline"
                      >
                        {url.shortUrl}

                        <ExternalLink size={15} className="shrink-0" />
                      </a>

                      <p
                        className="mt-2 truncate text-sm text-secondary"
                        title={url.originalUrl}
                      >
                        {url.originalUrl}
                      </p>

                      <div className="mt-3 flex items-center gap-1.5 text-xs text-secondary">
                        <Clock3 size={14} />

                        <span>
                          Expires on{" "}
                          {new Date(url.expiresAt).toLocaleString("en-IN")}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <Link
                      to={`/analytics/${url.id}`}
                      className="flex items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-medium text-primary transition hover:border-blue-500/40 hover:bg-blue-500/10 hover:text-accent"
                    >
                      <ChartNoAxesCombined size={17} />
                      Analytics
                    </Link>

                    <button
                      type="button"
                      onClick={() => handleGuestDelete(url)}
                      disabled={deletingId !== null}
                      aria-label={`Delete ${url.shortCode}`}
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-border text-secondary transition hover:border-red-500/30 hover:bg-red-500/10 hover:text-red-500 disabled:opacity-50"
                    >
                      {deletingId === url.id ? (
                        <LoaderCircle size={18} className="animate-spin" />
                      ) : (
                        <Trash2 size={18} />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="home-section-frame">
        <HowItWorks />

        <SectionDivider />

        <Features />

        <SectionDivider />

        <DashboardPreview />

        <SectionDivider />
      </div>

      <FinalCTA />

      <Footer />
    </main>
  );
}

export default Home;
