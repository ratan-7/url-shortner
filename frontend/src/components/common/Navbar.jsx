import { useContext } from "react";
import { Link2, ArrowUpRight, UserRound } from "lucide-react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import AuthContext from "../../context/AuthContext";
import ThemeToggle from "./ThemeToggle";

function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      alert(error.response?.data?.message || "Logout failed");
    }
  };

  const handleHomeClick = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const navLinkStyle = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive ? "text-primary" : "text-secondary hover:text-primary"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-surface pt-[env(safe-area-inset-top)] md:border-0 md:bg-transparent md:px-4 md:pt-4">
      <nav
        aria-label="Quick access"
        className="grid h-14 grid-cols-[44px_1fr_44px] items-center px-2 md:hidden"
      >
        <Link
          to={user ? "/dashboard" : "/login"}
          aria-label={user ? "Dashboard" : "Sign in"}
          className="grid h-11 w-11 place-items-center rounded-full text-primary"
        >
          <span className="grid h-8 w-8 place-items-center rounded-full bg-blue-500/10 text-sm font-bold text-accent">
            {user?.name?.trim()?.[0]?.toUpperCase() || <UserRound size={19} />}
          </span>
        </Link>
        <Link
          to="/"
          onClick={handleHomeClick}
          className="flex items-center justify-self-center gap-2 text-base font-extrabold tracking-tight text-primary"
        >
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-blue-600">
            <Link2 size={18} className="-rotate-45 text-white" />
          </span>
          <span>URL<span className="text-accent">Shortener</span></span>
        </Link>
        <div className="grid h-11 w-11 place-items-center">
          <ThemeToggle />
        </div>
      </nav>
      <nav className="liquid-glass mx-auto hidden max-w-6xl rounded-2xl md:block">
        <div className="flex h-16 items-center justify-between px-4 md:px-6">
          <Link
            to="/"
            onClick={handleHomeClick}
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
            <NavLink to="/" onClick={handleHomeClick} className={navLinkStyle}>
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

          <div className="flex items-center gap-5">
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
          </div>
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
