import { useContext } from "react";
import { Link } from "react-router-dom";
import {
  Link2,
  MousePointerClick,
  Activity,
  ArrowRight,
  Check,
  TrendingUp,
  LayoutDashboard,
  MoreHorizontal,
} from "lucide-react";

import AuthContext from "../../context/AuthContext";

const stats = [
  {
    title: "Total links",
    value: "128",
    icon: Link2,
    color: "text-blue-500",
  },
  {
    title: "Total clicks",
    value: "12.8K",
    icon: MousePointerClick,
    color: "text-violet-500",
  },
  {
    title: "Active links",
    value: "116",
    icon: Activity,
    color: "text-emerald-500",
  },
];

const links = [
  {
    alias: "portfolio",
    clicks: "2,846",
    active: true,
  },
  {
    alias: "github",
    clicks: "1,264",
    active: true,
  },
  {
    alias: "resume",
    clicks: "856",
    active: false,
  },
];

const benefits = [
  "Manage all your short links in one place",
  "Track daily clicks and recent activity",
  "Activate or deactivate links instantly",
  "Create memorable custom aliases",
];

function DashboardMockup() {
  return (
    <div className="relative">
      <div className="absolute inset-0 rounded-full bg-blue-500/10 blur-[100px]" />

      <div className="dashboard-preview relative overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl shadow-blue-500/10">
        <div className="flex items-center gap-3 border-b border-border bg-background/60 px-4 py-3">
          <div className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
          </div>

          <div className="mx-auto flex items-center gap-2 rounded-lg border border-border bg-surface px-5 py-1.5 text-[10px] text-secondary">
            <Link2 size={12} />
            urlshortener / dashboard
          </div>
        </div>

        <div className="p-4 sm:p-6">
          <div className="mb-5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <LayoutDashboard size={18} className="text-accent" />

              <span className="text-sm font-bold text-primary">Dashboard</span>
            </div>

            <span className="rounded-lg bg-blue-600 px-3 py-2 text-[10px] font-semibold text-white">
              + New link
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            {stats.map(({ title, value, icon: Icon, color }) => (
              <div
                key={title}
                className="rounded-xl border border-border bg-background p-3"
              >
                <Icon size={16} className={color} />

                <p className="mt-3 text-[10px] text-secondary sm:text-xs">
                  {title}
                </p>

                <p className="mt-1 text-lg font-bold tracking-tight text-primary sm:text-2xl">
                  {value}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-4 rounded-xl border border-border bg-background p-4">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-xs font-semibold text-primary">
                Click overview
              </span>

              <span className="text-[10px] text-secondary">Last 7 days</span>
            </div>

            <div className="flex h-24 items-end justify-between gap-3 sm:gap-5">
              {[35, 58, 45, 75, 62, 90, 100].map((height, index) => (
                <div
                  key={index}
                  className="dashboard-bar flex-1 rounded-t-md bg-gradient-to-t from-blue-600/40 to-blue-400"
                  style={{
                    height: `${height}%`,
                    animationDelay: `${index * 120}ms`,
                  }}
                />
              ))}
            </div>

            <div className="mt-3 flex justify-between text-[10px] text-secondary">
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
                <span key={day}>{day}</span>
              ))}
            </div>
          </div>

          <div className="mt-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-semibold text-primary">
                Recent links
              </span>

              <MoreHorizontal size={16} className="text-secondary" />
            </div>

            <div className="space-y-2">
              {links.map((link) => (
                <div
                  key={link.alias}
                  className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background px-3 py-3"
                >
                  <div className="flex items-center gap-2">
                    <Link2 size={14} className="text-accent" />

                    <span className="text-xs font-medium text-primary">
                      /{link.alias}
                    </span>
                  </div>

                  <span className="text-[11px] text-secondary">
                    {link.clicks} clicks
                  </span>

                  <span
                    className={`rounded-full px-2 py-1 text-[10px] font-medium ${
                      link.active
                        ? "bg-emerald-500/10 text-emerald-800 dark:text-emerald-400"
                        : "bg-red-500/10 text-red-700 dark:text-red-400"
                    }`}
                  >
                    {link.active ? "Active" : "Inactive"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="dashboard-floating-card absolute -right-5 top-32 hidden items-center gap-3 rounded-2xl border border-border bg-surface/95 p-4 shadow-xl backdrop-blur-xl sm:flex">
        <div className="rounded-xl bg-emerald-500/10 p-3">
          <TrendingUp size={22} className="text-emerald-500" />
        </div>

        <div>
          <p className="text-xs text-secondary">Click growth</p>

          <p className="text-lg font-bold text-emerald-800 dark:text-emerald-400">+32.6%</p>
        </div>
      </div>
    </div>
  );
}

function DashboardPreview() {
  const { user } = useContext(AuthContext);

  return (
    <section className="overflow-hidden py-24 sm:py-32">
      <div className="mx-auto grid max-w-6xl items-center gap-16 px-5 lg:grid-cols-2 lg:gap-24">
        <div className="order-2 lg:order-1" aria-hidden="true">
          <DashboardMockup />
        </div>

        <div className="order-1 lg:order-2">
          <p className="mb-5 text-xs font-semibold uppercase tracking-[0.25em] text-accent">
            Your dashboard
          </p>

          <h2 className="text-4xl font-extrabold leading-[1.15] tracking-[-0.05em] text-primary sm:text-5xl">
            Every link.
            <br />
            <span className="bg-gradient-to-r from-blue-400 via-blue-500 to-violet-400 bg-clip-text text-transparent">
              One dashboard.
            </span>
          </h2>

          <p className="mt-6 max-w-md text-base leading-7 text-secondary">
            Organize your links, monitor performance and stay in control from
            one simple dashboard.
          </p>

          <ul className="mt-8 space-y-5">
            {benefits.map((benefit) => (
              <li key={benefit} className="flex items-center gap-3">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-blue-500/20 bg-blue-500/10">
                  <Check size={14} className="text-accent" />
                </div>

                <span className="text-sm font-medium text-secondary">
                  {benefit}
                </span>
              </li>
            ))}
          </ul>

          <Link
            to={user ? "/dashboard" : "/register"}
            className="group mt-10 inline-flex items-center gap-3 rounded-xl bg-primary px-6 py-3.5 text-sm font-semibold text-background transition hover:opacity-85"
          >
            {user ? "Open Dashboard" : "Get Started Free"}

            <ArrowRight
              size={18}
              className="transition-transform duration-300 group-hover:translate-x-1"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}

export default DashboardPreview;
