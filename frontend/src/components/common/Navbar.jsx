import { useContext, useState } from "react";
import { Link2, Menu, X, ArrowUpRight } from "lucide-react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import AuthContext from "../../context/AuthContext";
import ThemeToggle from "./ThemeToggle";

function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      setIsOpen(false);
      navigate("/login", { replace: true });
    } catch (error) {
      alert(error.response?.data?.message || "Logout failed");
    }
  };

  const navLinkStyle = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive ? "text-primary" : "text-secondary hover:text-primary"
    }`;

  return (
    <header className="sticky top-0 z-50 px-4 pt-4">
      <nav className="mx-auto max-w-6xl rounded-2xl border border-border bg-surface/80 shadow-sm backdrop-blur-xl">
        <div className="flex h-16 items-center justify-between px-4 md:px-6">
          <Link
            to="/"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-2.5"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-400 to-blue-700 shadow-lg shadow-blue-500/20">
              <Link2 size={22} className="-rotate-45 text-white" />
            </div>

            <span className="text-lg font-extrabold tracking-tight text-primary">
              URL<span className="text-accent">Shortener</span>
            </span>
          </Link>

          <div className="hidden items-center gap-8 md:flex">
            <NavLink to="/" className={navLinkStyle}>
              Home
            </NavLink>

            <a
              href="/#features"
              className="text-sm font-medium text-secondary transition hover:text-primary"
            >
              Features
            </a>

            <a
              href="/#how-it-works"
              className="text-sm font-medium text-secondary transition hover:text-primary"
            >
              How it works
            </a>
          </div>

          <div className="flex items-center gap-2 md:gap-5">
            <ThemeToggle />

            <div className="hidden items-center gap-5 md:flex">
              {user ? (
                <>
                  <NavLink to="/dashboard" className={navLinkStyle}>
                    Dashboard
                  </NavLink>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="rounded-xl border border-border px-4 py-2.5 text-sm font-semibold text-primary transition hover:border-red-500 hover:text-red-500"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <NavLink to="/login" className={navLinkStyle}>
                    Login
                  </NavLink>

                  <Link
                    to="/register"
                    className="group flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-background transition hover:opacity-85"
                  >
                    Get Started
                    <ArrowUpRight
                      size={16}
                      className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                  </Link>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              aria-label={isOpen ? "Close menu" : "Open menu"}
              aria-expanded={isOpen}
              className="rounded-lg p-2 text-primary md:hidden"
            >
              {isOpen ? <X size={23} /> : <Menu size={23} />}
            </button>
          </div>
        </div>

        {isOpen && (
          <div className="flex flex-col gap-5 border-t border-border p-5 md:hidden">
            <Link
              to="/"
              onClick={() => setIsOpen(false)}
              className="text-sm font-medium text-primary"
            >
              Home
            </Link>

            <a
              href="/#features"
              onClick={() => setIsOpen(false)}
              className="text-sm font-medium text-secondary"
            >
              Features
            </a>

            <a
              href="/#how-it-works"
              onClick={() => setIsOpen(false)}
              className="text-sm font-medium text-secondary"
            >
              How it works
            </a>

            {user ? (
              <>
                <Link
                  to="/dashboard"
                  onClick={() => setIsOpen(false)}
                  className="text-sm font-medium text-primary"
                >
                  Dashboard
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="text-left text-sm font-medium text-red-500"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setIsOpen(false)}
                  className="text-sm font-medium text-primary"
                >
                  Login
                </Link>

                <Link
                  to="/register"
                  onClick={() => setIsOpen(false)}
                  className="rounded-xl bg-primary py-3 text-center text-sm font-semibold text-background"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        )}
      </nav>
    </header>
  );
}

export default Navbar;
