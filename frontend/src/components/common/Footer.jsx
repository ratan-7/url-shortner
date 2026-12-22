import { useContext } from "react";
import { Link } from "react-router-dom";
import { Link2, ArrowUp, ArrowUpRight, Heart } from "lucide-react";
import AuthContext from "../../context/AuthContext";

function Footer() {
  const { user } = useContext(AuthContext);

  const currentYear = new Date().getFullYear();

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const linkStyle =
    "text-sm text-secondary transition-colors duration-200 hover:text-accent";

  return (
    <footer className="border-t border-border">
      <div className="mx-auto max-w-6xl px-5">
        <div className="grid grid-cols-2 gap-10 py-16 sm:grid-cols-3 lg:grid-cols-5">
          <div className="col-span-2 sm:col-span-3 lg:col-span-2">
            <Link
              to="/"
              onClick={scrollToTop}
              className="inline-flex items-center gap-2.5"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-400 to-blue-700 shadow-lg shadow-blue-500/20">
                <Link2 size={22} className="-rotate-45 text-white" />
              </div>

              <span className="text-lg font-extrabold tracking-tight text-primary">
                URL<span className="text-accent">Shortener</span>
              </span>
            </Link>

            <p className="mt-5 max-w-xs text-sm leading-7 text-secondary">
              Create memorable short links, manage destinations and understand
              how your links perform.
            </p>
          </div>

          <div>
            <h3 className="mb-5 text-sm font-semibold text-primary">Product</h3>

            <div className="flex flex-col items-start gap-4">
              <a href="#hero" className={linkStyle}>
                Shorten URL
              </a>

              <a href="#features" className={linkStyle}>
                Features
              </a>

              <a href="#how-it-works" className={linkStyle}>
                How it works
              </a>
            </div>
          </div>

          <div>
            <h3 className="mb-5 text-sm font-semibold text-primary">Account</h3>

            <div className="flex flex-col items-start gap-4">
              {user ? (
                <Link to="/dashboard" className={linkStyle}>
                  Dashboard
                </Link>
              ) : (
                <>
                  <Link to="/login" className={linkStyle}>
                    Login
                  </Link>

                  <Link to="/register" className={linkStyle}>
                    Register
                  </Link>
                </>
              )}
            </div>
          </div>

          <div>
            <h3 className="mb-5 text-sm font-semibold text-primary">
              Developer
            </h3>

            <div className="flex flex-col items-start gap-4">
              <a
                href="https://github.com/ratan-7"
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center gap-1 ${linkStyle}`}
              >
                GitHub
                <ArrowUpRight size={14} />
              </a>

              <a
                href="https://ratanmahata.in/"
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center gap-1 ${linkStyle}`}
              >
                Portfolio
                <ArrowUpRight size={14} />
              </a>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-5 border-t border-border py-7 sm:flex-row">
          <p className="text-xs text-secondary sm:text-sm">
            © {currentYear} URL Shortener. All rights reserved.
          </p>

          <p className="flex items-center gap-1.5 text-xs text-secondary sm:text-sm">
            Built with
            <Heart size={15} className="fill-red-500 text-red-500" />
            by
            <a
              href="https://ratanmahata.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-primary transition hover:text-accent"
            >
              Ratan Mahata
            </a>
          </p>

          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Back to top"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface text-secondary transition-all duration-300 hover:-translate-y-1 hover:border-blue-500/40 hover:text-accent"
          >
            <ArrowUp size={18} />
          </button>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
