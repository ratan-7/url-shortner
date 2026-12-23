function AnalyticsStats({ totalClicks, clicksLast7Days }) {
  const weeklyClicks = clicksLast7Days.reduce(
    (total, item) => total + (item.clicks ?? 0),
    0,
  );

  const dailyAverage = weeklyClicks / 7;

  const stats = [
    {
      title: "Total clicks",
      value: totalClicks.toLocaleString("en-IN"),
      description: "All time",
    },
    {
      title: "Last 7 days",
      value: weeklyClicks.toLocaleString("en-IN"),
      description: "Clicks",
    },
    {
      title: "Daily average",
      value: dailyAverage.toLocaleString("en-IN", {
        maximumFractionDigits: 2,
      }),
      description: "Last 7 days",
    },
  ];

  return (
    <section
      aria-label="Click statistics"
      className="mb-8 overflow-hidden rounded-xl border border-border bg-surface/40"
    >
      <div className="border-b border-border bg-surface px-5 py-3">
        <h2 className="text-sm font-medium text-secondary">Overview</h2>
      </div>

      <div className="grid grid-cols-1 divide-y divide-border sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {stats.map((stat) => (
          <div key={stat.title} className="min-w-0 p-5 sm:p-6">
            <p className="text-sm font-medium text-secondary">{stat.title}</p>

            <div className="mt-2 flex flex-wrap items-baseline gap-2">
              <span className="break-all text-3xl font-semibold tracking-tight text-primary tabular-nums">
                {stat.value}
              </span>

              <span className="text-xs text-secondary sm:text-sm">
                {stat.description}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default AnalyticsStats;
