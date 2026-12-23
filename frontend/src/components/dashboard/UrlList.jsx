import { Link } from "react-router-dom";
import {
  Link2,
  Copy,
  Check,
  Trash2,
  ExternalLink,
  ChartNoAxesCombined,
  LoaderCircle,
  SearchX,
  Plus,
  MousePointerClick,
  CalendarDays,
} from "lucide-react";

function UrlList({
  urls,
  totalUrls,
  copiedId,
  updatingId,
  deletingId,
  handleCopy,
  handleStatusChange,
  onDelete,
  onResetFilters,
}) {
  const baseUrl = import.meta.env.VITE_BASE_URL;

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const isBusy = updatingId !== null || deletingId !== null;

  if (totalUrls === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface px-6 py-20 text-center">
        <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-500/10 text-accent">
          <Link2 size={30} />
        </div>

        <h3 className="text-xl font-bold tracking-tight text-primary">
          No links yet
        </h3>

        <p className="mt-2 max-w-xs text-sm leading-6 text-secondary">
          Create your first short link and start tracking your clicks.
        </p>

        <Link
          to="/"
          className="mt-6 flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          <Plus size={18} />
          Create your first link
        </Link>
      </div>
    );
  }

  if (urls.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-surface px-6 py-20 text-center">
        <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-background text-secondary">
          <SearchX size={30} />
        </div>

        <h3 className="text-xl font-bold text-primary">No matching links</h3>

        <p className="mt-2 text-sm text-secondary">
          Try a different search or change your filters.
        </p>

        <button
          type="button"
          onClick={onResetFilters}
          className="mt-5 rounded-xl border border-border px-5 py-2.5 text-sm font-medium text-primary transition hover:border-blue-500/40 hover:text-accent"
        >
          Clear filters
        </button>
      </div>
    );
  }

  const renderStatus = (url) => (
    <div className="flex items-center gap-2.5">
      <button
        type="button"
        role="switch"
        aria-checked={url.isActive}
        aria-label={`Toggle status for ${url.shortCode}`}
        disabled={isBusy}
        onClick={() => handleStatusChange(url)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-300 disabled:cursor-not-allowed disabled:opacity-60 ${
          url.isActive ? "bg-blue-600" : "bg-slate-300 dark:bg-slate-600"
        }`}
      >
        <span
          className={`absolute left-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-white shadow-sm transition-transform duration-300 ${
            url.isActive ? "translate-x-5" : "translate-x-0"
          }`}
        >
          {updatingId === url._id && (
            <LoaderCircle size={12} className="animate-spin text-blue-600" />
          )}
        </span>
      </button>

      <span
        className={`text-xs font-medium ${
          url.isActive
            ? "text-emerald-600 dark:text-emerald-400"
            : "text-secondary"
        }`}
      >
        {url.isActive ? "Active" : "Inactive"}
      </span>
    </div>
  );

  const renderActions = (url) => (
    <div className="flex items-center gap-1">
      <button
        type="button"
        onClick={() => handleCopy(url)}
        title={copiedId === url._id ? "Copied!" : "Copy link"}
        aria-label={`Copy ${url.shortCode}`}
        className="flex h-10 w-10 items-center justify-center rounded-lg text-secondary transition hover:bg-blue-500/10 hover:text-accent"
      >
        {copiedId === url._id ? (
          <Check size={18} className="text-emerald-500" />
        ) : (
          <Copy size={17} />
        )}
      </button>

      <Link
        to={`/analytics/${url._id}`}
        title="View analytics"
        aria-label={`View analytics for ${url.shortCode}`}
        className="flex h-10 w-10 items-center justify-center rounded-lg text-secondary transition hover:bg-violet-500/10 hover:text-violet-500"
      >
        <ChartNoAxesCombined size={18} />
      </Link>

      <button
        type="button"
        onClick={() => onDelete(url)}
        disabled={isBusy}
        title="Delete link"
        aria-label={`Delete ${url.shortCode}`}
        className="flex h-10 w-10 items-center justify-center rounded-lg text-secondary transition hover:bg-red-500/10 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {deletingId === url._id ? (
          <LoaderCircle size={17} className="animate-spin" />
        ) : (
          <Trash2 size={17} />
        )}
      </button>
    </div>
  );

  const renderLink = (url) => (
    <div className="flex min-w-0 items-start gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-background text-accent">
        <Link2 size={19} />
      </div>

      <div className="min-w-0">
        <a
          href={`${baseUrl}/${url.shortCode}`}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex max-w-full items-center gap-1.5 text-sm font-semibold text-accent"
        >
          <span className="truncate group-hover:underline">
            {`${baseUrl}/${url.shortCode}`}
          </span>

          <ExternalLink size={13} className="shrink-0" />
        </a>

        <p
          title={url.originalUrl}
          className="mt-1 truncate text-xs text-secondary"
        >
          {url.originalUrl}
        </p>
      </div>
    </div>
  );

  return (
    <>
      <div className="hidden overflow-hidden rounded-2xl border border-border bg-surface lg:block">
        <table className="w-full table-fixed text-left">
          <thead>
            <tr className="border-b border-border bg-background/70">
              <th className="w-[39%] px-6 py-4 text-xs font-semibold text-secondary">
                Link
              </th>

              <th className="w-[11%] px-4 py-4 text-xs font-semibold text-secondary">
                Clicks
              </th>

              <th className="w-[17%] px-4 py-4 text-xs font-semibold text-secondary">
                Created
              </th>

              <th className="w-[17%] px-4 py-4 text-xs font-semibold text-secondary">
                Status
              </th>

              <th className="w-[16%] px-4 py-4 text-center text-xs font-semibold text-secondary">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-border">
            {urls.map((url) => (
              <tr
                key={url._id}
                className="transition-colors hover:bg-background/60"
              >
                <td className="px-6 py-5">{renderLink(url)}</td>

                <td className="px-4 py-5">
                  <span className="text-sm font-semibold tabular-nums text-primary">
                    {(url.clickCount ?? 0).toLocaleString("en-IN")}
                  </span>
                </td>

                <td className="px-4 py-5">
                  <span className="text-sm text-secondary">
                    {formatDate(url.createdAt)}
                  </span>
                </td>

                <td className="px-4 py-5">{renderStatus(url)}</td>

                <td className="px-4 py-5">
                  <div className="flex justify-center">
                    {renderActions(url)}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="space-y-4 lg:hidden">
        {urls.map((url) => (
          <article
            key={url._id}
            className="rounded-2xl border border-border bg-surface p-5"
          >
            {renderLink(url)}

            <div className="mt-5 flex flex-wrap items-center gap-5 text-xs text-secondary">
              <div className="flex items-center gap-1.5">
                <MousePointerClick size={15} />

                <span>
                  {(url.clickCount ?? 0).toLocaleString("en-IN")} clicks
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <CalendarDays size={15} />

                <span>{formatDate(url.createdAt)}</span>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4">
              {renderStatus(url)}
              {renderActions(url)}
            </div>
          </article>
        ))}
      </div>
    </>
  );
}

export default UrlList;
