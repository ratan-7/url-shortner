import { Link, useNavigate } from "react-router-dom";
import { House, ArrowLeft, Unlink, Sparkles } from "lucide-react";
import InteractiveGrid from "../components/common/InteractiveGrid";

function NotFound() {
  const navigate = useNavigate();

  const handleGoBack = () => {
    if (window.history.state?.idx > 0) {
      navigate(-1);
    } else {
      navigate("/", { replace: true });
    }
  };

  return (
    <main className="relative isolate -mt-[82px] flex min-h-[100svh] items-center justify-center overflow-hidden bg-background px-5 pb-32 pt-32 md:pb-20">
      <InteractiveGrid />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[400px] w-[400px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-500/10 blur-[110px]"
      />

      <div className="relative z-10 mx-auto w-full max-w-2xl text-center">
        <div
          aria-hidden="true"
          className="relative mx-auto mb-10 flex w-fit items-center justify-center gap-3 sm:gap-5"
        >
          <span className="bg-gradient-to-br from-blue-400 via-blue-600 to-indigo-600 bg-clip-text text-[100px] font-extrabold leading-none tracking-tighter text-transparent sm:text-[150px] md:text-[180px]">
            4
          </span>

          <div className="hero-float relative">
            <div className="relative flex h-20 w-20 -rotate-6 items-center justify-center rounded-[24px] border border-blue-400/30 bg-gradient-to-br from-blue-400 via-blue-600 to-blue-700 shadow-2xl shadow-blue-500/30 ring-8 ring-blue-500/10 transition-transform duration-500 hover:rotate-0 motion-reduce:transition-none sm:h-28 sm:w-28 sm:rounded-[32px] md:h-32 md:w-32">
              <Unlink
                strokeWidth={1.8}
                className="h-10 w-10 text-white sm:h-14 sm:w-14 md:h-16 md:w-16"
              />

              <Sparkles
                size={22}
                className="absolute -right-5 -top-6 text-blue-500 motion-safe:animate-pulse dark:text-blue-400"
              />
            </div>
          </div>

          <span className="bg-gradient-to-br from-blue-500 via-indigo-500 to-violet-500 bg-clip-text text-[100px] font-extrabold leading-none tracking-tighter text-transparent sm:text-[150px] md:text-[180px]">
            4
          </span>
        </div>

        <h1 className="text-3xl font-extrabold leading-tight tracking-[-0.045em] text-primary sm:text-5xl">
          <span className="sr-only">404 — </span>
          Page not found.
        </h1>

        <p className="mx-auto mt-5 max-w-md text-sm leading-7 text-secondary sm:text-base">
          The page you're looking for may have moved or no longer exists. Check
          the URL or head back home.
        </p>

        <div className="mx-auto mt-9 flex max-w-xs flex-col items-stretch justify-center gap-3 sm:max-w-none sm:flex-row">
          <Link
            to="/"
            replace
            className="group flex min-h-12 items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 transition-all hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent motion-safe:hover:-translate-y-0.5"
          >
            <House size={18} aria-hidden="true" />
            Back to Home
          </Link>

          <button
            type="button"
            onClick={handleGoBack}
            className="group flex min-h-12 items-center justify-center gap-2 rounded-xl border border-border bg-surface px-6 py-3.5 text-sm font-semibold text-primary transition-all hover:border-blue-500/40 hover:bg-blue-500/5 hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          >
            <ArrowLeft
              size={18}
              aria-hidden="true"
              className="transition-transform motion-safe:group-hover:-translate-x-1"
            />
            Go Back
          </button>
        </div>
      </div>
    </main>
  );
}

export default NotFound;
