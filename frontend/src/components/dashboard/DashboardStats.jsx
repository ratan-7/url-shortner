function DashboardStats({ urls }) {
  const totalLinks = urls.length;

  const totalClicks = urls.reduce(
    (total, url) => total + (url.clickCount ?? 0),
    0,
  );

  const activeLinks = urls.filter((url) => url.isActive).length;

  const inactiveLinks = totalLinks - activeLinks;

  const averageClicks =
    totalLinks > 0 ? (totalClicks / totalLinks).toFixed(2) : "0.00";

  const stats = [
    {
      title: "Total links",
      value: totalLinks,
      description: totalLinks === 1 ? "link" : "links",
    },
    {
      title: "Total clicks",
      value: totalClicks,
      description: `${averageClicks} per link`,
    },
    {
      title: "Active links",
      value: activeLinks,
      description: "live",
    },
    {
      title: "Inactive links",
      value: inactiveLinks,
      description: inactiveLinks === 0 ? "none paused" : "paused",
    },
  ];

  return (
    <section
      aria-label="Link statistics"
      className="mb-8 overflow-hidden rounded-xl border border-border"
    >
      <div className="border-b border-border bg-surface px-5 py-3">
        <h2 className="text-sm font-medium text-secondary">Overview</h2>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4">
        {stats.map(({ title, value, description }) => (
          <div
            key={title}
            className="min-w-0 p-4 even:border-l even:border-border [&:nth-child(n+3)]:border-t [&:nth-child(n+3)]:border-border sm:p-5 md:border-l md:border-border md:first:border-l-0 md:[&:nth-child(n+3)]:border-t-0"
          >
            <p className="text-xs font-medium text-secondary sm:text-sm">
              {title}
            </p>

            <div className="mt-2 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
              <span className="break-all text-2xl font-semibold tracking-tight text-primary tabular-nums sm:text-3xl">
                {value.toLocaleString("en-IN")}
              </span>

              <span className="text-xs text-secondary sm:text-sm">
                {description}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default DashboardStats;
