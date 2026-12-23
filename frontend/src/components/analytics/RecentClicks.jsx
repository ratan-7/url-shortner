import {
  Monitor,
  Smartphone,
  Tablet,
  Globe,
  Bot,
  MousePointerClick,
  CircleHelp,
} from "lucide-react";
import parseUserAgent from "../../utils/parseUserAgent";

const deviceIcons = {
  Desktop: Monitor,
  Mobile: Smartphone,
  Tablet,
  Bot,
  Unknown: CircleHelp,
};

function getReferrer(referer) {
  if (!referer) return "Direct";

  try {
    return new URL(referer).hostname.replace(/^www\./, "") || "Unknown";
  } catch {
    return "Unknown";
  }
}

function formatDate(date) {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatTime(date) {
  return new Date(date).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function RecentClicks({ recentClicks }) {
  const clicks = recentClicks.map((click) => ({
    ...click,
    ...parseUserAgent(click.userAgent),
    source: getReferrer(click.referer),
  }));

  return (
    <section className="overflow-hidden rounded-xl border border-border bg-surface/85 backdrop-blur-sm">
      <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-5 sm:px-7">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-primary">
            Recent activity
          </h2>

          <p className="mt-1 text-sm text-secondary">Your latest link visits</p>
        </div>

        <span className="shrink-0 rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-secondary">
          {clicks.length} visits
        </span>
      </div>

      {clicks.length === 0 ? (
        <div className="flex min-h-[240px] flex-col items-center justify-center px-6 py-12 text-center">
          <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-border bg-background">
            <MousePointerClick
              size={25}
              strokeWidth={1.6}
              className="text-secondary"
            />
          </div>

          <h3 className="font-semibold text-primary">No activity yet</h3>

          <p className="mt-2 max-w-xs text-sm leading-6 text-secondary">
            Recent visits will appear here when someone opens your link.
          </p>
        </div>
      ) : (
        <>
          <div className="hidden lg:block">
            <table className="w-full table-fixed text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-background/60 text-xs text-secondary">
                  <th className="w-[19%] px-7 py-4 font-medium">Device</th>

                  <th className="w-[18%] px-5 py-4 font-medium">Browser</th>

                  <th className="w-[16%] px-5 py-4 font-medium">OS</th>

                  <th className="w-[24%] px-5 py-4 font-medium">Referrer</th>

                  <th className="w-[23%] px-7 py-4 text-right font-medium">
                    Date & Time
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border">
                {clicks.map((click) => {
                  const DeviceIcon = deviceIcons[click.device];

                  return (
                    <tr
                      key={click._id}
                      className="transition-colors hover:bg-blue-500/[0.035]"
                    >
                      <td className="px-7 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-background">
                            <DeviceIcon
                              size={17}
                              strokeWidth={1.7}
                              className="text-secondary"
                            />
                          </div>

                          <span className="font-medium text-primary">
                            {click.device}
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-secondary">
                        {click.browser}
                      </td>

                      <td className="px-5 py-4 text-secondary">{click.os}</td>

                      <td className="px-5 py-4">
                        <div className="flex min-w-0 items-center gap-2">
                          <Globe
                            size={15}
                            strokeWidth={1.7}
                            className="shrink-0 text-secondary"
                          />

                          <span
                            title={click.source}
                            className="truncate text-secondary"
                          >
                            {click.source}
                          </span>
                        </div>
                      </td>

                      <td className="px-7 py-4 text-right">
                        <p className="font-medium text-primary">
                          {formatDate(click.clickedAt)}
                        </p>

                        <p className="mt-1 text-xs text-secondary">
                          {formatTime(click.clickedAt)}
                        </p>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="divide-y divide-border lg:hidden">
            {clicks.map((click) => {
              const DeviceIcon = deviceIcons[click.device];

              return (
                <article key={click._id} className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-background">
                        <DeviceIcon
                          size={19}
                          strokeWidth={1.7}
                          className="text-secondary"
                        />
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-primary">
                          {click.browser}
                        </p>

                        <p className="mt-1 text-xs text-secondary">
                          {click.device} · {click.os}
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 text-right">
                      <p className="text-xs font-medium text-primary">
                        {formatTime(click.clickedAt)}
                      </p>

                      <p className="mt-1 text-xs text-secondary">
                        {formatDate(click.clickedAt)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-2 text-xs text-secondary">
                    <Globe size={14} className="shrink-0" />

                    <span className="truncate">{click.source}</span>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="border-t border-border bg-background/40 px-5 py-4 sm:px-7">
            <p className="text-xs text-secondary">
              Showing the latest {clicks.length} recorded visits
            </p>
          </div>
        </>
      )}
    </section>
  );
}

export default RecentClicks;
