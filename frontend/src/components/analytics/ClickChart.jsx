import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { ChartNoAxesCombined } from "lucide-react";

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;

  const data = payload[0].payload;

  return (
    <div className="min-w-36 rounded-xl border border-border bg-surface/95 px-4 py-3 shadow-lg backdrop-blur-xl">
      <p className="text-xs font-medium text-secondary">{data.fullDate}</p>

      <div className="mt-2 flex items-center gap-2">
        <span className="h-2 w-2 rounded-full bg-blue-500" />

        <span className="text-sm text-secondary">Clicks</span>

        <span className="ml-auto pl-4 text-sm font-semibold text-primary">
          {data.clicks.toLocaleString("en-IN")}
        </span>
      </div>
    </div>
  );
}

function ClickChart({ clicksLast7Days }) {
  const clicksMap = new Map(
    clicksLast7Days.map((item) => [item._id, item.clicks]),
  );

  const today = new Date();

  const firstDate = new Date(today);

  firstDate.setUTCDate(firstDate.getUTCDate() - 7);

  const firstDateKey = firstDate.toISOString().slice(0, 10);

  const numberOfDays = clicksMap.has(firstDateKey) ? 8 : 7;

  const chartData = Array.from({ length: numberOfDays }, (_, index) => {
    const date = new Date(today);

    date.setUTCDate(date.getUTCDate() - (numberOfDays - 1 - index));

    const dateKey = date.toISOString().slice(0, 10);

    return {
      date: dateKey,
      label: date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        timeZone: "UTC",
      }),
      fullDate: date.toLocaleDateString("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      }),
      clicks: clicksMap.get(dateKey) ?? 0,
    };
  });

  const hasClicks = chartData.some((item) => item.clicks > 0);

  const peakDay = chartData.reduce((highest, current) =>
    current.clicks > highest.clicks ? current : highest,
  );

  return (
    <section className="mb-8 min-w-0 overflow-hidden rounded-xl border border-border bg-surface/85 backdrop-blur-sm">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border px-5 py-5 sm:px-7">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-primary">
            Click activity
          </h2>

          <p className="mt-1 text-sm text-secondary">
            Daily clicks over the last 7 days
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-border bg-background/70 px-3 py-2 text-xs font-medium text-secondary">
          <span className="h-2 w-2 rounded-full bg-blue-500" />
          Last 7 days
        </div>
      </div>

      {hasClicks ? (
        <>
          <div className="px-2 pb-3 pt-7 sm:px-6">
            <div className="h-[250px] w-full sm:h-[320px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={chartData}
                  margin={{
                    top: 12,
                    right: 20,
                    left: 0,
                    bottom: 5,
                  }}
                >
                  <defs>
                    <linearGradient
                      id="analyticsClickGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="#3B82F6"
                        stopOpacity={0.35}
                      />

                      <stop
                        offset="55%"
                        stopColor="#3B82F6"
                        stopOpacity={0.12}
                      />

                      <stop
                        offset="100%"
                        stopColor="#3B82F6"
                        stopOpacity={0.01}
                      />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    vertical={false}
                    stroke="#94A3B8"
                    strokeOpacity={0.18}
                    strokeDasharray="4 4"
                  />

                  <XAxis
                    dataKey="label"
                    axisLine={false}
                    tickLine={false}
                    tickMargin={14}
                    minTickGap={18}
                    interval="preserveStartEnd"
                    tick={{
                      fill: "#94A3B8",
                      fontSize: 12,
                    }}
                  />

                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    allowDecimals={false}
                    tickMargin={10}
                    width={48}
                    tick={{
                      fill: "#94A3B8",
                      fontSize: 12,
                    }}
                  />

                  <Tooltip
                    content={<CustomTooltip />}
                    cursor={{
                      stroke: "#3B82F6",
                      strokeWidth: 1,
                      strokeDasharray: "4 4",
                      strokeOpacity: 0.5,
                    }}
                  />

                  <Area
                    type="monotone"
                    dataKey="clicks"
                    stroke="#3B82F6"
                    strokeWidth={2.5}
                    fill="url(#analyticsClickGradient)"
                    animationDuration={900}
                    animationEasing="ease-out"
                    dot={{
                      r: 3,
                      fill: "#3B82F6",
                      strokeWidth: 0,
                    }}
                    activeDot={{
                      r: 6,
                      fill: "#3B82F6",
                      stroke: "#FFFFFF",
                      strokeWidth: 2,
                    }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-5 py-4 sm:px-7">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />

              <span className="text-sm text-secondary">Link clicks</span>
            </div>

            <p className="text-xs text-secondary sm:text-sm">
              Peak day{" "}
              <span className="font-medium text-primary">{peakDay.label}</span>
              {" · "}
              <span className="font-medium text-primary">
                {peakDay.clicks.toLocaleString("en-IN")} clicks
              </span>
            </p>
          </div>
        </>
      ) : (
        <div className="flex min-h-[300px] flex-col items-center justify-center px-6 py-12 text-center">
          <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-border bg-background">
            <ChartNoAxesCombined
              size={26}
              strokeWidth={1.6}
              className="text-secondary"
            />
          </div>

          <h3 className="text-base font-semibold text-primary">
            No clicks in the last 7 days
          </h3>

          <p className="mt-2 max-w-xs text-sm leading-6 text-secondary">
            Share your short link to start collecting click activity.
          </p>
        </div>
      )}
    </section>
  );
}

export default ClickChart;
