import { PieChart, Pie, Tooltip, ResponsiveContainer } from "recharts";

function ClickDistribution({ urls }) {
  const totalClicks = urls.reduce(
    (total, url) => total + (url.clickCount ?? 0),
    0,
  );

  const sortedUrls = [...urls]
    .filter((url) => (url.clickCount ?? 0) > 0)
    .sort((a, b) => b.clickCount - a.clickCount);

  const colors = ["#2563EB", "#06B6D4", "#64748B"];

  const chartData = sortedUrls.slice(0, 2).map((url, index) => ({
    name: url.shortCode,
    value: url.clickCount,
    fill: colors[index],
  }));

  const otherClicks = sortedUrls
    .slice(2)
    .reduce((total, url) => total + url.clickCount, 0);

  if (otherClicks > 0) {
    chartData.push({
      name: `${urls.length - 2} other links`,
      value: otherClicks,
      fill: colors[2],
    });
  }

  const emptyData = [
    {
      name: "No clicks",
      value: 1,
      fill: "#94A3B833",
    },
  ];

  return (
    <section className="flex min-w-0 flex-col rounded-xl border border-border bg-surface p-5 sm:p-7">
      <h2 className="text-base font-semibold tracking-tight text-primary">
        Where clicks come from
      </h2>

      <div className="mt-4 flex flex-1 flex-col items-center justify-center gap-5 sm:flex-row">
        <div className="relative h-40 w-40 shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={totalClicks > 0 ? chartData : emptyData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={56}
                outerRadius={76}
                startAngle={90}
                endAngle={-270}
                stroke="none"
                paddingAngle={chartData.length > 1 ? 2 : 0}
                animationDuration={800}
              />

              {totalClicks > 0 && (
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#111827",
                    border: "1px solid #334155",
                    borderRadius: "10px",
                    fontSize: "13px",
                  }}
                  itemStyle={{ color: "#F8FAFC" }}
                />
              )}
            </PieChart>
          </ResponsiveContainer>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-bold tracking-tight text-primary">
              {totalClicks.toLocaleString("en-IN")}
            </span>

            <span className="mt-0.5 text-xs text-secondary">Clicks</span>
          </div>
        </div>

        <div className="min-w-0 flex-1 space-y-4">
          {totalClicks > 0 ? (
            chartData.map((item, index) => (
              <div key={index} className="flex items-center gap-2.5">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-sm"
                  style={{ backgroundColor: item.fill }}
                />

                <span
                  title={item.name}
                  className="truncate text-sm text-secondary"
                >
                  {item.name}
                </span>

                <span className="ml-auto text-sm font-semibold text-primary">
                  {item.value.toLocaleString("en-IN")}
                </span>
              </div>
            ))
          ) : (
            <div>
              <p className="text-sm font-medium text-primary">No clicks yet</p>

              <p className="mt-1 text-xs leading-5 text-secondary">
                Share your links to start tracking clicks.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default ClickDistribution;
