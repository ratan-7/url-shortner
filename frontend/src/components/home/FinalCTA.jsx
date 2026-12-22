import { useContext } from "react";
import { Link } from "react-router-dom";
import { Link2, ArrowRight, ArrowUpRight } from "lucide-react";
import AuthContext from "../../context/AuthContext";
import InteractiveGrid from "../common/InteractiveGrid";

function FinalCTA() {
  const { user } = useContext(AuthContext);

  const handleShorten = () => {
    const input = document.getElementById("shorten-input");

    if (input) {
      input.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });

      input.focus({ preventScroll: true });
    }
  };

  return (
    <section className="border-t border-border px-5 py-24 sm:py-32">
      <div className="relative isolate mx-auto max-w-6xl overflow-hidden rounded-[32px] border border-border bg-surface">
        <InteractiveGrid />

        <div className="pointer-events-none absolute -bottom-48 left-1/2 h-96 w-[600px] -translate-x-1/2 rounded-full bg-blue-500/15 blur-[100px]" />

        <div className="relative z-10 flex flex-col items-center px-6 py-20 text-center sm:py-28">
          <div className="mb-8 flex h-16 w-16 -rotate-6 items-center justify-center rounded-2xl border border-blue-400/30 bg-gradient-to-br from-blue-400 to-blue-700 shadow-xl shadow-blue-500/20 ring-8 ring-blue-500/10 transition-transform duration-500 hover:rotate-0">
            <Link2
              size={34}
              strokeWidth={2.5}
              className="-rotate-45 text-white"
            />
          </div>

          <h2 className="max-w-3xl text-4xl font-extrabold leading-[1.15] tracking-[-0.055em] text-primary sm:text-5xl lg:text-6xl">
            Your next link
            <br className="sm:hidden" />
            <span className="bg-gradient-to-r from-blue-400 via-blue-500 to-violet-400 bg-clip-text text-transparent">
              {" "}
              starts here.
            </span>
          </h2>

          <p className="mt-5 max-w-md text-base leading-7 text-secondary sm:text-lg">
            Create shorter links, share them anywhere and follow every click.
          </p>

          <div className="mt-9 flex w-full flex-col items-center justify-center gap-4 sm:w-auto sm:flex-row">
            <button
              type="button"
              onClick={handleShorten}
              className="group flex w-full items-center justify-center gap-3 rounded-xl bg-blue-600 px-6 py-4 text-sm font-semibold text-white shadow-lg shadow-blue-500/15 transition-all duration-300 hover:bg-blue-700 sm:w-auto"
            >
              Shorten a link
              <ArrowRight
                size={18}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </button>

            <Link
              to={user ? "/dashboard" : "/register"}
              className="group flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-surface/80 px-6 py-4 text-sm font-semibold text-primary backdrop-blur-md transition-all duration-300 hover:border-blue-500/40 sm:w-auto"
            >
              {user ? "Open Dashboard" : "Create free account"}

              <ArrowUpRight
                size={17}
                className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </Link>
          </div>

          {!user && (
            <p className="mt-6 text-xs text-secondary">
              No account required to shorten a link.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

export default FinalCTA;
