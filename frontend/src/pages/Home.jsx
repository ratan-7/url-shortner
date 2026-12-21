import { useContext, useState } from "react";
import api from "../services/api";
import AuthContext from "../context/AuthContext";

function Home() {
  const [originalUrl, setOriginalUrl] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copyMessage, setCopyMessage] = useState("");
  const [customAlias, setCustomAlias] = useState("");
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

      setResult(response.data.data);
      setOriginalUrl("");
      setCustomAlias("");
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

  return (
    <main className="mx-auto max-w-2xl px-5 py-20">
      <h1 className="mb-3 text-center text-4xl font-bold">URL Shortener</h1>

      <p className="mb-8 text-center text-slate-500">
        Shorten your long URLs instantly.
      </p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <input
          type="url"
          placeholder="https://example.com"
          value={originalUrl}
          onChange={(e) => setOriginalUrl(e.target.value)}
          className="rounded-lg border border-slate-300 p-3"
          required
        />

        {user && (
          <div>
            <input
              type="text"
              placeholder="Custom alias (optional)"
              value={customAlias}
              onChange={(e) => setCustomAlias(e.target.value)}
              maxLength={30}
              className="w-full rounded-lg border border-slate-300 p-3"
            />

            <p className="mt-1 text-sm text-slate-500">
              3-30 characters. Letters, numbers, hyphens and underscores only.
            </p>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-blue-600 p-3 font-medium text-white disabled:opacity-50"
        >
          {loading ? "Shortening..." : "Shorten URL"}
        </button>
      </form>

      {error && <p className="mt-4 text-red-500">{error}</p>}

      {result && (
        <div className="mt-6 rounded-lg border bg-slate-50 p-5">
          <p className="mb-3 font-medium">Your shortened URL</p>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <a
              href={result.shortUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="break-all text-blue-600 underline"
            >
              {result.shortUrl}
            </a>

            <button
              type="button"
              onClick={handleCopy}
              className="rounded-lg bg-blue-600 px-4 py-2 text-white"
            >
              Copy
            </button>
          </div>

          {copyMessage && (
            <p className="mt-2 text-sm text-slate-600" role="status">
              {copyMessage}
            </p>
          )}

          {result.expiresAt && (
            <p className="mt-3 text-sm text-slate-500">
              Expires on: {new Date(result.expiresAt).toLocaleString("en-IN")}
            </p>
          )}
        </div>
      )}
    </main>
  );
}

export default Home;
