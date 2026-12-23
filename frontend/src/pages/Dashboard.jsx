import { useEffect, useState } from "react";
import { CircleAlert, RefreshCw } from "lucide-react";
import api from "../services/api";

import DashboardHeader from "../components/dashboard/DashboardHeader";
import DashboardStats from "../components/dashboard/DashboardStats";
import DashboardToolbar from "../components/dashboard/DashboardToolbar";
import UrlList from "../components/dashboard/UrlList";
import DeleteModal from "../components/dashboard/DeleteModal";
import DashboardSkeleton from "../components/dashboard/DashboardSkeleton";
import DashboardShortener from "../components/dashboard/DashboardShortener";
import ClickDistribution from "../components/dashboard/ClickDistribution";

function Dashboard() {
  const [urls, setUrls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copiedId, setCopiedId] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [selectedUrl, setSelectedUrl] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [actionError, setActionError] = useState("");

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("newest");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const fetchUrls = async () => {
      try {
        const response = await api.get("/urls/my-urls", {
          signal: controller.signal,
        });

        if (!controller.signal.aborted) {
          setUrls(response.data.data);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setError(error.response?.data?.message || "Failed to fetch URLs");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchUrls();

    return () => {
      controller.abort();
    };
  }, [retryCount]);

  const handleRetry = () => {
    setError("");
    setLoading(true);
    setRetryCount((prev) => prev + 1);
  };

  const handleCopy = async (url) => {
    try {
      setActionError("");

      const shortUrl = `${import.meta.env.VITE_BASE_URL}/${url.shortCode}`;

      await navigator.clipboard.writeText(shortUrl);

      setCopiedId(url._id);

      setTimeout(() => {
        setCopiedId((current) => (current === url._id ? null : current));
      }, 2000);
    } catch {
      setActionError("Failed to copy URL");
    }
  };

  const handleStatusChange = async (url) => {
    if (updatingId || deletingId) return;

    try {
      setUpdatingId(url._id);
      setActionError("");

      const response = await api.patch(`/urls/${url._id}/status`, {
        isActive: !url.isActive,
      });

      const updatedUrl = response.data.data;

      setUrls((prevUrls) =>
        prevUrls.map((item) =>
          item._id === updatedUrl._id ? updatedUrl : item,
        ),
      );
    } catch (error) {
      setActionError(
        error.response?.data?.message || "Failed to update status",
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleOpenDeleteModal = (url) => {
    setDeleteError("");
    setSelectedUrl(url);
  };

  const handleCloseDeleteModal = () => {
    if (deletingId) return;

    setSelectedUrl(null);
    setDeleteError("");
  };

  const handleDelete = async (url) => {
    if (deletingId || updatingId) return;

    try {
      setDeletingId(url._id);
      setDeleteError("");

      await api.delete(`/urls/${url._id}`);

      setUrls((prevUrls) => prevUrls.filter((item) => item._id !== url._id));

      setSelectedUrl(null);
    } catch (error) {
      setDeleteError(error.response?.data?.message || "Failed to delete URL");
    } finally {
      setDeletingId(null);
    }
  };

  const handleResetFilters = () => {
    setSearch("");
    setFilter("all");
    setSort("newest");
  };

  const normalizedSearch = search.trim().toLowerCase();

  const filteredUrls = urls.filter((url) => {
    const matchesSearch =
      url.originalUrl.toLowerCase().includes(normalizedSearch) ||
      url.shortCode.toLowerCase().includes(normalizedSearch);

    const matchesFilter =
      filter === "all" ||
      (filter === "active" && url.isActive) ||
      (filter === "inactive" && !url.isActive);

    return matchesSearch && matchesFilter;
  });

  const sortedUrls = [...filteredUrls].sort((a, b) => {
    switch (sort) {
      case "oldest":
        return new Date(a.createdAt) - new Date(b.createdAt);

      case "most-clicked":
        return (b.clickCount ?? 0) - (a.clickCount ?? 0);

      case "least-clicked":
        return (a.clickCount ?? 0) - (b.clickCount ?? 0);

      default:
        return new Date(b.createdAt) - new Date(a.createdAt);
    }
  });

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (error) {
    return (
      <main className="relative isolate mx-auto flex min-h-[80vh] max-w-6xl items-center justify-center px-5 py-10">

        <div
          role="alert"
          className="flex w-full max-w-md flex-col items-center rounded-2xl border border-border bg-surface/80 px-6 py-12 text-center backdrop-blur-xl"
        >
          <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/10">
            <CircleAlert size={28} className="text-red-500" />
          </div>

          <h1 className="text-xl font-bold text-primary">
            Unable to load dashboard
          </h1>

          <p className="mt-3 text-sm leading-6 text-secondary">{error}</p>

          <button
            type="button"
            onClick={handleRetry}
            className="mt-6 flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            <RefreshCw size={16} />
            Try again
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="relative isolate mx-auto min-h-[90vh] max-w-6xl px-5 py-10 sm:py-14">
      <DashboardHeader />

      <DashboardStats urls={urls} />

      <div className="mb-8 grid gap-4 lg:grid-cols-[1.35fr_1fr]">
        <DashboardShortener
          onCreated={(newUrl) => {
            setUrls((prev) => [newUrl, ...prev]);
            handleResetFilters();
          }}
        />

        <ClickDistribution urls={urls} />
      </div>

      <DashboardToolbar
        search={search}
        setSearch={setSearch}
        filter={filter}
        setFilter={setFilter}
        sort={sort}
        setSort={setSort}
        resultCount={sortedUrls.length}
      />

      {actionError && (
        <div
          role="alert"
          className="mb-5 flex items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm text-red-600 dark:text-red-400"
        >
          <CircleAlert size={18} className="shrink-0" />

          <span className="flex-1">{actionError}</span>

          <button
            type="button"
            onClick={() => setActionError("")}
            className="text-xs font-semibold hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      <UrlList
        urls={sortedUrls}
        totalUrls={urls.length}
        copiedId={copiedId}
        updatingId={updatingId}
        deletingId={deletingId}
        handleCopy={handleCopy}
        handleStatusChange={handleStatusChange}
        onDelete={handleOpenDeleteModal}
        onResetFilters={handleResetFilters}
      />

      <DeleteModal
        url={selectedUrl}
        onClose={handleCloseDeleteModal}
        onConfirm={handleDelete}
        deleting={deletingId !== null}
        error={deleteError}
      />
    </main>
  );
}

export default Dashboard;
