import { Link } from "react-router-dom";
import {
  Link2,
  ArrowRight,
  MousePointerClick,
  ChartNoAxesCombined,
  Globe,
} from "lucide-react";
import InteractiveGrid from "../common/InteractiveGrid";
import GoogleAuthButton from "./GoogleAuthButton";

function AuthLayout({
  title,
  description,
  children,
  footerText,
  linkText,
  linkTo,
}) {
  return (
    <main className="mx-auto grid min-h-[calc(100svh-80px)] max-w-[1600px] grid-cols-1 px-5 py-6 lg:grid-cols-2 lg:gap-10 lg:px-10">
      <section className="relative isolate hidden overflow-hidden rounded-[28px] border border-border bg-surface lg:flex lg:flex-col lg:justify-between">
        <InteractiveGrid />

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-surface via-transparent to-transparent" />

        <div className="relative z-10 flex items-center gap-3 p-10">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600">
            <Link2 size={23} className="-rotate-45 text-white" />
          </div>

          <span className="text-lg font-bold tracking-tight text-primary">
            URLShortener
          </span>
        </div>

        <div className="relative z-10 mx-auto w-full max-w-xl px-10 py-12 xl:px-14">
          <div className="mb-12 flex items-center justify-center gap-4">
            <div className="flex h-16 w-16 -rotate-12 items-center justify-center rounded-2xl border border-border bg-background shadow-lg">
              <Link2 size={28} className="text-blue-500" />
            </div>

            <div className="relative h-px flex-1 bg-blue-500/30">
              <span className="redirect-dot absolute top-1/2 h-2 w-2 rounded-full bg-blue-500" />
            </div>

            <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-blue-600 shadow-xl shadow-blue-600/20">
              <MousePointerClick size={34} className="text-white" />
            </div>

            <div className="relative h-px flex-1 bg-blue-500/30">
              <span className="redirect-dot absolute top-1/2 h-2 w-2 rounded-full bg-blue-500" />
            </div>

            <div className="flex h-16 w-16 rotate-12 items-center justify-center rounded-2xl border border-border bg-background shadow-lg">
              <ChartNoAxesCombined size={28} className="text-emerald-500" />
            </div>
          </div>

          <h2 className="text-5xl font-extrabold leading-[1.12] tracking-[-0.06em] text-primary xl:text-6xl">
            One link.
            <br />
            <span className="text-accent">Endless</span>
            <br />
            possibilities.
          </h2>

          <p className="mt-6 max-w-sm text-base leading-7 text-secondary">
            Shorten links, understand your audience and manage everything from
            one dashboard.
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-6 p-10 text-xs text-secondary">
          <span className="flex items-center gap-2">
            <Globe size={15} />
            Share anywhere
          </span>

          <span className="flex items-center gap-2">
            <ChartNoAxesCombined size={15} />
            Track clicks
          </span>
        </div>
      </section>

      <section className="flex items-center justify-center py-10 lg:py-16">
        <div className="w-full max-w-[400px]">
          <div className="mb-8">
            <h1 className="text-3xl font-bold tracking-[-0.045em] text-primary sm:text-4xl">
              {title}
            </h1>

            <p className="mt-3 text-sm leading-6 text-secondary">
              {description}
            </p>
          </div>

          <GoogleAuthButton />

          <div className="my-7 flex items-center gap-4">
            <div className="h-px flex-1 bg-border" />

            <span className="text-xs font-medium text-secondary">
              or continue with email
            </span>

            <div className="h-px flex-1 bg-border" />
          </div>

          {children}

          <div className="mt-8 flex flex-wrap items-center justify-center gap-1.5 text-sm">
            <span className="text-secondary">{footerText}</span>

            <Link
              to={linkTo}
              className="group inline-flex items-center gap-1 font-semibold text-accent hover:underline"
            >
              {linkText}

              <ArrowRight
                size={15}
                className="transition-transform group-hover:translate-x-0.5"
              />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

export default AuthLayout;
