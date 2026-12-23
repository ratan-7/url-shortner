import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, CircleAlert, RefreshCw } from "lucide-react";

import api from "../services/api";
import { getGuestUrls } from "../utils/guestStorage";

import AnalyticsHeader from "../components/analytics/AnalyticsHeader";
import AnalyticsStats from "../components/analytics/AnalyticsStats";
import ClickChart from "../components/analytics/ClickChart";
import RecentClicks from "../components/analytics/RecentClicks";
import AnalyticsSkeleton from "../components/analytics/AnalyticsSkeleton";

function Analytics() {
  const { urlId } = useParams();

  const isGuest = getGuestUrls().some((url) => url.id === urlId);

  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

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

        if (!controller.signal.aborted) {
          setAnalytics(response.data.data);
        }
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
  }, [urlId, retryCount]);

  const handleRetry = () => {
    setError("");
    setLoading(true);
    setRetryCount((prev) => prev + 1);
  };

  if (loading) {
    return <AnalyticsSkeleton />;
  }

  if (error || !analytics) {
    return (
      <main className="mx-auto flex min-h-[75vh] max-w-6xl items-center justify-center px-5 py-10">
        <div
          role="alert"
          className="flex w-full max-w-md flex-col items-center rounded-2xl border border-border bg-surface/80 px-6 py-12 text-center backdrop-blur-xl"
        >
          <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/10">
            <CircleAlert size={28} className="text-red-500" />
          </div>

          <h1 className="text-xl font-bold tracking-tight text-primary">
            Unable to load analytics
          </h1>

          <p className="mt-3 text-sm leading-6 text-secondary">
            {error || "Analytics data is unavailable."}
          </p>

          <button
            type="button"
            onClick={handleRetry}
            className="mt-6 flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            <RefreshCw size={16} />
            Try again
          </button>

          <Link
            to={isGuest ? "/" : "/dashboard"}
            className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-secondary transition hover:text-primary"
          >
            <ArrowLeft size={16} />
            {isGuest ? "Back to Home" : "Back to Dashboard"}
          </Link>
        </div>
      </main>
    );
  }

  const { url, clicksLast7Days, recentClicks } = analytics;

  return (
    <main className="mx-auto min-h-[90vh] max-w-6xl px-5 py-10 sm:py-14">
      <AnalyticsHeader url={url} isGuest={isGuest} />

      <AnalyticsStats
        totalClicks={url.totalClicks}
        clicksLast7Days={clicksLast7Days}
      />

      <ClickChart clicksLast7Days={clicksLast7Days} />

      <RecentClicks recentClicks={recentClicks} />
    </main>
  );
}

export default Analytics;
