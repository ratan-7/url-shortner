import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../services/api";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { getGuestUrls } from "../utils/guestStorage";

function Analytics() {
  const { urlId } = useParams();
  const isGuest = getGuestUrls().some((url) => url.id === urlId);

  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchAnalytics = async () => {
      setLoading(true);
      setError("");

      try {
        const guestUrl = getGuestUrls().find((url) => url.id === urlId);

        const response = await api.get(`/analytics/${urlId}`, {
          signal: controller.signal,
          headers: guestUrl
            ? {
                "X-Management-Token": guestUrl.managementToken,
                Authorization: null,
              }
            : {},
        });

        setAnalytics(response.data.data);
      } catch (error) {
        if (controller.signal.aborted) return;

        setError(error.response?.data?.message || "Failed to fetch analytics");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchAnalytics();

    return () => controller.abort();
  }, [urlId]);

  if (loading) {
    return <p className="p-10 text-center">Loading analytics...</p>;
  }

  if (error) {
    return <p className="p-10 text-center text-red-500">{error}</p>;
  }

  const { url, clicksLast7Days, recentClicks } = analytics;

  return (
    <main className="mx-auto max-w-6xl px-5 py-10">
      <Link to={isGuest ? "/" : "/dashboard"} className="text-blue-600">
        {isGuest ? "← Back to Home" : "← Back to Dashboard"}
      </Link>

      <h1 className="mt-5 text-3xl font-bold">URL Analytics</h1>

      <div className="mt-6 rounded-xl border p-5">
        <h2 className="text-xl font-semibold text-blue-600">{url.shortCode}</h2>

        <p className="mt-2 break-all text-slate-500">{url.originalUrl}</p>

        <p className="mt-3 text-sm text-slate-500">
          Created: {new Date(url.createdAt).toLocaleDateString("en-IN")}
        </p>
      </div>

      <div className="mt-6 rounded-xl border p-5">
        <p className="text-slate-500">Total Clicks</p>

        <h2 className="mt-2 text-4xl font-bold">{url.totalClicks}</h2>
      </div>

      <div className="mt-6 rounded-xl border p-5">
        <h2 className="mb-6 text-xl font-semibold">Clicks in Last 7 Days</h2>

        {clicksLast7Days.length === 0 ? (
          <p className="text-slate-500">No clicks recorded yet.</p>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={clicksLast7Days}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="_id" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="clicks" fill="#2563eb" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="mt-6 rounded-xl border p-5">
        <h2 className="mb-5 text-xl font-semibold">Recent Clicks</h2>

        {recentClicks.length === 0 ? (
          <p className="text-slate-500">No recent clicks.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b bg-slate-50">
                  <th className="p-3">Date & Time</th>
                  <th className="p-3">Referrer</th>
                  <th className="p-3">User Agent</th>
                </tr>
              </thead>

              <tbody>
                {recentClicks.map((click) => (
                  <tr key={click._id} className="border-b">
                    <td className="whitespace-nowrap p-3">
                      {new Date(click.clickedAt).toLocaleString("en-IN")}
                    </td>

                    <td className="p-3">{click.referer || "Direct"}</td>

                    <td className="max-w-xs truncate p-3">
                      {click.userAgent || "Unknown"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}

export default Analytics;
