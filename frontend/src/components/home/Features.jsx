import { useState } from "react";
import {
  ChartNoAxesCombined,
  Link2,
  ToggleRight,
  Clock3,
  Zap,
  TrendingUp,
  ArrowRight,
  Globe,
  MousePointerClick,
} from "lucide-react";

function AnalyticsCard() {
  return (
    <article className="feature-card flex flex-col lg:col-span-2 lg:row-span-2">
      <div className="feature-icon">
        <ChartNoAxesCombined size={22} />
      </div>

      <h3 className="mt-5 text-xl font-bold tracking-tight text-primary">
        Click analytics
      </h3>

      <p className="mt-2 text-sm leading-6 text-secondary">
        Understand how your links perform with daily click trends and
        recent activity.
      </p>

      <div className="mt-8 flex items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-sm text-secondary">
            <MousePointerClick size={16} />
            Total clicks
          </div>

          <p className="mt-2 text-4xl font-extrabold tracking-tight text-primary sm:text-5xl">
            12,847
          </p>
        </div>

        <span className="flex items-center gap-1 rounded-full bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
          <TrendingUp size={15} />
          32.6%
        </span>
      </div>

      <div className="mt-auto pt-8">
        <div className="rounded-2xl border border-border bg-background p-4">
          <div className="mb-5 flex items-center justify-between">
            <span className="text-xs font-medium text-secondary">
              Click activity
            </span>

            <span className="rounded-md border border-border px-2 py-1 text-xs text-secondary">
              Last 7 days
            </span>
          </div>

          <svg
            viewBox="0 0 400 180"
            className="h-auto w-full overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <linearGradient
                id="featureChartGradient"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
              </linearGradient>
            </defs>

            {[20, 60, 100, 140, 180].map((y) => (
              <line
                key={y}
                x1="0"
                y1={y}
                x2="400"
                y2={y}
                stroke="currentColor"
                className="text-border"
                strokeDasharray="4 5"
              />
            ))}

            <path
              d="M0 145 C35 145 40 95 75 105 S120 140 150 100 S195 35 225 65 S270 115 300 70 S350 20 400 15 L400 180 L0 180 Z"
              fill="url(#featureChartGradient)"
            />

            <path
              d="M0 145 C35 145 40 95 75 105 S120 140 150 100 S195 35 225 65 S270 115 300 70 S350 20 400 15"
              fill="none"
              stroke="#3b82f6"
              strokeWidth="3"
              strokeLinecap="round"
              pathLength="1"
              className="feature-chart-line"
            />

            <circle cx="400" cy="15" r="9" fill="#3b82f6" opacity="0.2" />
            <circle cx="400" cy="15" r="4" fill="#3b82f6" />
          </svg>

          <div className="mt-4 flex justify-between text-[11px] text-secondary">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
              (day) => (
                <span key={day}>{day}</span>
              ),
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

function AliasCard() {
  const [alias, setAlias] = useState("portfolio");

  return (
    <article className="feature-card flex flex-col">
      <div className="feature-icon">
        <Link2 size={22} />
      </div>

      <h3 className="mt-5 text-lg font-bold tracking-tight text-primary">
        Custom aliases
      </h3>

      <p className="mt-2 text-sm leading-6 text-secondary">
        Create memorable links that reflect your identity.
      </p>

      <div className="mt-auto pt-6">
        <div className="flex items-center rounded-xl border border-border bg-background p-3 transition focus-within:border-blue-500/50">
          <span className="shrink-0 text-xs text-secondary">
            go.example/
          </span>

          <input
            type="text"
            value={alias}
            onChange={(e) =>
              setAlias(e.target.value.replace(/[^a-zA-Z0-9_-]/g, ""))
            }
            maxLength={20}
            aria-label="Try an example custom alias"
            placeholder="your-name"
            className="min-w-0 flex-1 bg-transparent text-xs font-semibold text-accent outline-none"
          />
        </div>

        <p className="mt-2 text-xs text-secondary">
          Try editing the alias.
        </p>
      </div>
    </article>
  );
}

function ManagementCard() {
  const [isActive, setIsActive] = useState(true);

  return (
    <article className="feature-card flex flex-col">
      <div className="feature-icon">
        <ToggleRight size={22} />
      </div>

      <h3 className="mt-5 text-lg font-bold tracking-tight text-primary">
        Link management
      </h3>

      <p className="mt-2 text-sm leading-6 text-secondary">
        Activate or deactivate your links whenever you need.
      </p>

      <div className="mt-auto pt-6">
        <div className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background p-3">
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-primary">
              go.example/folio
            </p>

            <div className="mt-1.5 flex items-center gap-1.5">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isActive ? "bg-emerald-500" : "bg-red-500"
                }`}
              />

              <span
                className={`text-xs ${
                  isActive
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-red-500"
                }`}
              >
                {isActive ? "Active" : "Inactive"}
              </span>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={isActive}
            aria-label="Toggle example link status"
            onClick={() => setIsActive((prev) => !prev)}
            className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-300 ${
              isActive ? "bg-blue-600" : "bg-slate-400"
            }`}
          >
            <span
              className={`absolute left-1 top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-300 ${
                isActive ? "translate-x-5" : "translate-x-0"
              }`}
            />
          </button>
        </div>
      </div>
    </article>
  );
}

function ExpirationCard() {
  return (
    <article className="feature-card flex flex-col">
      <div className="feature-icon">
        <Clock3 size={22} />
      </div>

      <h3 className="mt-5 text-lg font-bold tracking-tight text-primary">
        Guest links
      </h3>

      <p className="mt-2 text-sm leading-6 text-secondary">
        Shorten links without an account. Guest links expire after 7 days.
      </p>

      <div className="mt-auto pt-6">
        <div className="flex items-center justify-between">
          <span className="text-xs text-secondary">Link lifetime</span>

          <span className="text-sm font-bold text-accent">7 days</span>
        </div>

        <div className="mt-4 flex gap-1.5">
          {Array.from({ length: 7 }, (_, index) => (
            <div
              key={index}
              className="guest-day-bar h-2 flex-1 rounded-full bg-blue-500"
              style={{
                animationDelay: `${index * 150}ms`,
              }}
            />
          ))}
        </div>

        <div className="mt-2 flex justify-between text-[11px] text-secondary">
          <span>Day 1</span>
          <span>Day 7</span>
        </div>
      </div>
    </article>
  );
}

function RedirectCard() {
  return (
    <article className="feature-card flex flex-col">
      <div className="feature-icon">
        <Zap size={22} />
      </div>

      <h3 className="mt-5 text-lg font-bold tracking-tight text-primary">
        Fast redirects
      </h3>

      <p className="mt-2 text-sm leading-6 text-secondary">
        Send visitors to their destination with Redis-powered caching.
      </p>

      <div className="mt-auto pt-6">
        <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background p-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-accent">
            <Link2 size={18} />
          </div>

          <div className="relative h-px flex-1 bg-blue-500/30">
            <span className="redirect-dot absolute top-1/2 h-2 w-2 rounded-full bg-blue-500 shadow-lg shadow-blue-500/50" />

            <ArrowRight
              size={14}
              className="absolute -right-1 top-1/2 -translate-y-1/2 text-accent"
            />
          </div>

          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-500">
            <Globe size={18} />
          </div>
        </div>
      </div>
    </article>
  );
}

function Features() {
  return (
    <section
      id="features"
      className="scroll-mt-24 border-t border-border py-24 sm:py-32"
    >
      <div className="mx-auto max-w-6xl px-5">
        <div className="mb-14 text-center">
          <p className="mb-5 text-xs font-semibold uppercase tracking-[0.25em] text-accent">
            Features
          </p>

          <h2 className="text-3xl font-extrabold tracking-[-0.05em] text-primary sm:text-5xl">
            More than just short links.
          </h2>

          <p className="mx-auto mt-5 max-w-lg text-base leading-7 text-secondary">
            Everything you need to create, manage and understand your links.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <AnalyticsCard />
          <AliasCard />
          <ManagementCard />
          <ExpirationCard />
          <RedirectCard />
        </div>
      </div>
    </section>
  );
}

export default Features;