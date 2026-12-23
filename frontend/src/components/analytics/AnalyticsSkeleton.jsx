function AnalyticsSkeleton() {
  return (
    <main
      aria-busy="true"
      aria-label="Loading analytics"
      className="mx-auto max-w-6xl px-5 py-10 sm:py-14"
    >
      <div className="motion-safe:animate-pulse">
        <div className="h-4 w-36 rounded-md bg-secondary/15" />

        <div className="mt-7 h-10 w-56 rounded-lg bg-secondary/15" />

        <div className="mt-3 h-4 w-full max-w-xs rounded-md bg-secondary/10" />

        <div className="mt-7 rounded-xl border border-border bg-surface/80 p-6">
          <div className="flex items-center justify-between gap-5">
            <div className="flex-1 space-y-3">
              <div className="h-5 w-2/3 rounded-md bg-secondary/15" />

              <div className="h-4 w-full rounded-md bg-secondary/10" />
            </div>

            <div className="h-10 w-28 rounded-lg bg-secondary/15" />
          </div>

          <div className="mt-5 border-t border-border pt-4">
            <div className="h-4 w-40 rounded-md bg-secondary/10" />
          </div>
        </div>

        <div className="mt-8 overflow-hidden rounded-xl border border-border bg-surface/60">
          <div className="border-b border-border px-5 py-4">
            <div className="h-4 w-24 rounded-md bg-secondary/15" />
          </div>

          <div className="grid divide-y divide-border sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="p-6">
                <div className="h-4 w-24 rounded bg-secondary/10" />

                <div className="mt-4 h-8 w-16 rounded-md bg-secondary/15" />
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 rounded-xl border border-border bg-surface/80 p-6">
          <div className="h-5 w-36 rounded-md bg-secondary/15" />

          <div className="mt-3 h-4 w-48 rounded-md bg-secondary/10" />

          <div className="mt-8 flex h-64 items-end justify-between gap-3">
            {[35, 60, 45, 80, 55, 90, 70].map((height, index) => (
              <div
                key={index}
                className="flex-1 rounded-t-lg bg-secondary/10"
                style={{ height: `${height}%` }}
              />
            ))}
          </div>
        </div>

        <div className="mt-8 overflow-hidden rounded-xl border border-border bg-surface/80">
          <div className="border-b border-border p-6">
            <div className="h-5 w-40 rounded-md bg-secondary/15" />
          </div>

          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="flex items-center justify-between gap-5 border-b border-border p-5 last:border-0"
            >
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-secondary/15" />

                <div className="space-y-2">
                  <div className="h-4 w-24 rounded bg-secondary/15" />
                  <div className="h-3 w-16 rounded bg-secondary/10" />
                </div>
              </div>

              <div className="h-4 w-24 rounded bg-secondary/10" />

              <div className="hidden h-4 w-32 rounded bg-secondary/10 sm:block" />
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

export default AnalyticsSkeleton;
