import {
  Search,
  X,
  SlidersHorizontal,
  ArrowUpDown,
  ChevronDown,
} from "lucide-react";

function DashboardToolbar({
  search,
  setSearch,
  filter,
  setFilter,
  sort,
  setSort,
  resultCount,
}) {
  return (
    <section className="mb-6">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h2 className="text-xl font-bold tracking-tight text-primary">
            My links
          </h2>

          <span className="rounded-full border border-border bg-surface px-3 py-1 text-xs font-semibold text-secondary">
            {resultCount}
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex h-11 w-full items-center gap-3 rounded-xl border border-border bg-surface px-4 transition-all focus-within:border-blue-500/60 focus-within:ring-2 focus-within:ring-blue-500/10 lg:max-w-md">
          <Search size={18} className="shrink-0 text-secondary" />

          <input
            type="text"
            placeholder="Search links or aliases..."
            aria-label="Search links"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="min-w-0 flex-1 bg-transparent text-sm text-primary outline-none placeholder:text-secondary/70"
          />

          {search && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setSearch("")}
              className="flex shrink-0 items-center justify-center rounded-md p-1 text-secondary transition hover:bg-background hover:text-primary"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 sm:flex sm:items-center">
          <div className="relative">
            <SlidersHorizontal
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-secondary"
            />

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              aria-label="Filter links by status"
              className="h-11 w-full cursor-pointer appearance-none rounded-xl border border-border bg-surface pl-10 pr-9 text-sm font-medium text-primary outline-none transition focus:border-blue-500/60 focus:ring-2 focus:ring-blue-500/10 sm:w-40"
            >
              <option value="all">All links</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>

            <ChevronDown
              size={16}
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-secondary"
            />
          </div>

          <div className="relative">
            <ArrowUpDown
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-secondary"
            />

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sort links"
              className="h-11 w-full cursor-pointer appearance-none rounded-xl border border-border bg-surface pl-10 pr-9 text-sm font-medium text-primary outline-none transition focus:border-blue-500/60 focus:ring-2 focus:ring-blue-500/10 sm:w-44"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="most-clicked">Most clicked</option>
              <option value="least-clicked">Least clicked</option>
            </select>

            <ChevronDown
              size={16}
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-secondary"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

export default DashboardToolbar;
