import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

function Dashboard() {
  const [urls, setUrls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copiedId, setCopiedId] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    const fetchUrls = async () => {
      try {
        const response = await api.get("/urls/my-urls");

        setUrls(response.data.data);
      } catch (error) {
        setError(error.response?.data?.message || "Failed to fetch URLs");
      } finally {
        setLoading(false);
      }
    };

    fetchUrls();
  }, []);

  const handleCopy = async (url) => {
    try {
      const shortUrl = `${import.meta.env.VITE_BASE_URL}/${url.shortCode}`;

      await navigator.clipboard.writeText(shortUrl);

      setCopiedId(url._id);

      setTimeout(() => {
        setCopiedId((current) => (current === url._id ? null : current));
      }, 2000);
    } catch {
      alert("Failed to copy URL");
    }
  };

  const handleStatusChange = async (url) => {
    try {
      setUpdatingId(url._id);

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
      alert(error.response?.data?.message || "Failed to update status");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (url) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${url.shortCode}?`,
    );

    if (!confirmed) return;

    try {
      setDeletingId(url._id);

      await api.delete(`/urls/${url._id}`);

      setUrls((prevUrls) => prevUrls.filter((item) => item._id !== url._id));
    } catch (error) {
      alert(error.response?.data?.message || "Failed to delete URL");
    } finally {
      setDeletingId(null);
    }
  };

  const totalClicks = urls.reduce((total, url) => total + url.clickCount, 0);

  const activeUrls = urls.filter((url) => url.isActive).length;

  if (loading) {
    return <p className="p-10 text-center">Loading...</p>;
  }

  if (error) {
    return <p className="p-10 text-center text-red-500">{error}</p>;
  }

  return (
    <main className="mx-auto max-w-6xl px-5 py-10">
      <h1 className="mb-6 text-3xl font-bold">Dashboard</h1>

      <div className="mb-8 grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border p-5">
          <p className="text-slate-500">Total URLs</p>
          <h2 className="text-3xl font-bold">{urls.length}</h2>
        </div>

        <div className="rounded-xl border p-5">
          <p className="text-slate-500">Total Clicks</p>
          <h2 className="text-3xl font-bold">{totalClicks}</h2>
        </div>

        <div className="rounded-xl border p-5">
          <p className="text-slate-500">Active URLs</p>
          <h2 className="text-3xl font-bold">{activeUrls}</h2>
        </div>
      </div>

      <h2 className="mb-4 text-xl font-semibold">My URLs</h2>

      {urls.length === 0 ? (
        <div className="rounded-xl border p-8 text-center">
          <p>No URLs created yet.</p>

          <Link to="/" className="mt-3 inline-block text-blue-600">
            Create your first URL
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {urls.map((url) => (
            <div key={url._id} className="rounded-xl border p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <a
                  href={`${import.meta.env.VITE_BASE_URL}/${url.shortCode}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="break-all font-semibold text-blue-600"
                >
                  {`${import.meta.env.VITE_BASE_URL}/${url.shortCode}`}
                </a>

                <button
                  type="button"
                  onClick={() => handleCopy(url)}
                  className="rounded-lg border px-4 py-2 text-sm hover:bg-slate-100"
                >
                  {copiedId === url._id ? "Copied!" : "Copy"}
                </button>

                <button
                  type="button"
                  onClick={() => handleStatusChange(url)}
                  disabled={updatingId !== null || deletingId !== null}
                  className={`rounded-lg px-4 py-2 text-sm text-white disabled:opacity-50 ${
                    url.isActive
                      ? "bg-orange-500 hover:bg-orange-600"
                      : "bg-green-600 hover:bg-green-700"
                  }`}
                >
                  {updatingId === url._id
                    ? "Updating..."
                    : url.isActive
                      ? "Deactivate"
                      : "Activate"}
                </button>

                <button
                  type="button"
                  onClick={() => handleDelete(url)}
                  disabled={deletingId !== null || updatingId !== null}
                  className="rounded-lg bg-red-500 px-4 py-2 text-sm text-white hover:bg-red-600 disabled:opacity-50"
                >
                  {deletingId === url._id ? "Deleting..." : "Delete"}
                </button>

                <Link
                  to={`/analytics/${url._id}`}
                  className="rounded-lg bg-purple-600 px-4 py-2 text-sm text-white hover:bg-purple-700"
                >
                  Analytics
                </Link>
              </div>

              <p className="mt-2 break-all text-slate-600">{url.originalUrl}</p>

              <div className="mt-3 flex gap-5 text-sm">
                <span>Clicks: {url.clickCount}</span>

                <span
                  className={url.isActive ? "text-green-600" : "text-red-500"}
                >
                  {url.isActive ? "Active" : "Inactive"}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}

export default Dashboard;
