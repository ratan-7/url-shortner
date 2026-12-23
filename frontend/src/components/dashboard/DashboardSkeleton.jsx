function DashboardSkeleton() {
  return (
    <main
      aria-busy="true"
      aria-label="Loading dashboard"
      className="mx-auto max-w-6xl px-5 py-10"
    >
      <div className="motion-safe:animate-pulse">
        <div className="mb-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-3 h-4 w-36 rounded-md bg-border" />

            <div className="h-10 w-52 rounded-lg bg-border" />
          </div>

          <div className="h-11 w-32 rounded-xl bg-border" />
        </div>

        <div className="mb-10 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <div
              key={index}
              className="rounded-2xl border border-border bg-surface p-4 sm:p-6"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="h-4 w-20 rounded-md bg-border" />

                <div className="h-9 w-9 shrink-0 rounded-xl bg-border" />
              </div>

              <div className="mt-5 h-9 w-16 rounded-lg bg-border" />
            </div>
          ))}
        </div>

        <div className="mb-6">
          <div className="mb-5 h-6 w-32 rounded-lg bg-border" />

          <div className="flex flex-col gap-3 lg:flex-row lg:justify-between">
            <div className="h-11 w-full rounded-xl bg-border lg:max-w-md" />

            <div className="flex gap-3">
              <div className="h-11 flex-1 rounded-xl bg-border lg:w-40 lg:flex-none" />

              <div className="h-11 flex-1 rounded-xl bg-border lg:w-44 lg:flex-none" />
            </div>
          </div>
        </div>

        <div className="hidden overflow-hidden rounded-2xl border border-border bg-surface lg:block">
          <div className="flex items-center justify-between border-b border-border bg-background px-6 py-5">
            <div className="h-3 w-20 rounded bg-border" />
            <div className="h-3 w-12 rounded bg-border" />
            <div className="h-3 w-16 rounded bg-border" />
            <div className="h-3 w-14 rounded bg-border" />
            <div className="h-3 w-20 rounded bg-border" />
          </div>

          <div className="divide-y divide-border">
            {Array.from({ length: 5 }, (_, index) => (
              <div
                key={index}
                className="flex items-center justify-between gap-5 px-6 py-5"
              >
                <div className="flex w-[38%] items-center gap-3">
                  <div className="h-10 w-10 shrink-0 rounded-xl bg-border" />

                  <div className="flex-1">
                    <div className="h-4 w-3/4 rounded bg-border" />

                    <div className="mt-2 h-3 w-full rounded bg-border" />
                  </div>
                </div>

                <div className="h-4 w-10 rounded bg-border" />

                <div className="h-4 w-24 rounded bg-border" />

                <div className="h-6 w-20 rounded-full bg-border" />

                <div className="flex gap-3">
                  <div className="h-7 w-7 rounded-lg bg-border" />
                  <div className="h-7 w-7 rounded-lg bg-border" />
                  <div className="h-7 w-7 rounded-lg bg-border" />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4 lg:hidden">
          {Array.from({ length: 4 }, (_, index) => (
            <div
              key={index}
              className="rounded-2xl border border-border bg-surface p-5"
            >
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 shrink-0 rounded-xl bg-border" />

                <div className="flex-1">
                  <div className="h-4 w-3/4 rounded bg-border" />

                  <div className="mt-2 h-3 w-full rounded bg-border" />
                </div>
              </div>

              <div className="mt-5 flex gap-5">
                <div className="h-3 w-20 rounded bg-border" />
                <div className="h-3 w-24 rounded bg-border" />
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
                <div className="h-6 w-20 rounded-full bg-border" />

                <div className="flex gap-3">
                  <div className="h-7 w-7 rounded-lg bg-border" />
                  <div className="h-7 w-7 rounded-lg bg-border" />
                  <div className="h-7 w-7 rounded-lg bg-border" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

export default DashboardSkeleton;
