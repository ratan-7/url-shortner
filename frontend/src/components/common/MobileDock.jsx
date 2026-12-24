import { useContext, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  House,
  LayoutGrid,
  Plus,
  ChartNoAxesCombined,
  UserRound,
  LogOut,
  LogIn,
  UserPlus,
  CircleHelp,
} from "lucide-react";
import AuthContext from "../../context/AuthContext";

function DockButton({
  label,
  onClick,
  active = false,
  primary = false,
  expanded,
  children,
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-expanded={expanded}
      aria-current={active && expanded === undefined ? "location" : undefined}
      onClick={onClick}
      className={`flex h-16 min-w-0 select-none flex-col items-center justify-center gap-1 rounded-lg transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent active:text-accent ${
        active || primary ? "text-accent" : "text-secondary"
      }`}
    >
      <span
        aria-hidden="true"
        className={`grid h-6 w-6 place-items-center ${
          primary ? "rounded-lg bg-blue-600 text-white" : ""
        }`}
      >
        {children}
      </span>
      <span className={`text-[clamp(10px,3vw,12px)] leading-4 ${
        active || primary ? "font-bold" : "font-medium"
      }`}>
        {primary ? "Shorten" : label}
      </span>
    </button>
  );
}

function MobileDock() {
  const { user, logout } = useContext(AuthContext);

  const navigate = useNavigate();
  const location = useLocation();

  const [profileOpen, setProfileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [loggingOut, setLoggingOut] = useState(false);

  const dockRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (!dockRef.current?.contains(event.target)) {
        setProfileOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setProfileOpen(false);
      }
    };

    document.addEventListener("pointerdown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  useEffect(() => {
    if (location.pathname !== "/") return;

    const handleSection = () => {
      const features = document.getElementById("features");
      const howItWorks = document.getElementById("how-it-works");

      const sections = [features, howItWorks].filter(Boolean);

      const isInsideSection = sections.some((section) => {
        const rect = section.getBoundingClientRect();

        return (
          rect.top <= window.innerHeight * 0.5 &&
          rect.bottom >= window.innerHeight * 0.5
        );
      });

      setActiveSection(isInsideSection ? "features" : "home");
    };

    handleSection();

    window.addEventListener("scroll", handleSection, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", handleSection);
    };
  }, [location.pathname]);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setProfileOpen(false);

      if (location.pathname !== "/") return;

      const id = location.hash.slice(1);

      if (!id) return;

      const element = document.getElementById(id);

      if (!element) return;

      element.scrollIntoView({
        behavior: "smooth",
        block: id === "shorten-input" ? "center" : "start",
      });

      if (id === "shorten-input") {
        element.focus({ preventScroll: true });
      }
    });

    return () => cancelAnimationFrame(frame);
  }, [location.key, location.hash, location.pathname]);

  const handleHome = () => {
    setProfileOpen(false);

    navigate("/");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleSectionClick = (id) => {
    setProfileOpen(false);
    navigate(`/#${id}`);
  };

  const handleShorten = () => {
    setProfileOpen(false);

    const input = document.getElementById(
      location.pathname === "/dashboard"
        ? "dashboard-url-input"
        : "shorten-input",
    );

    if (input) {
      input.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });

      input.focus({ preventScroll: true });
      return;
    }

    navigate("/#shorten-input");
  };

  const handleDashboard = () => {
    setProfileOpen(false);

    navigate(user ? "/dashboard" : "/login");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleLogout = async () => {
    try {
      setLoggingOut(true);

      await logout();

      setProfileOpen(false);

      navigate("/login", { replace: true });
    } catch (error) {
      alert(error.response?.data?.message || "Logout failed");
    } finally {
      setLoggingOut(false);
    }
  };

  const isHome = location.pathname === "/" && activeSection === "home";

  const isFeatures = location.pathname === "/" && activeSection === "features";

  const isDashboard =
    location.pathname === "/dashboard" ||
    location.pathname.startsWith("/analytics/");

  return (
    <div
      ref={dockRef}
      className="fixed inset-x-0 bottom-0 z-[60] border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <div className="relative mx-auto w-full max-w-lg">
        {profileOpen && (
          <div className="absolute bottom-full right-3 mb-2 max-h-[65dvh] w-60 overflow-y-auto rounded-2xl border border-border bg-surface p-2 shadow-lg">
            {user ? (
              <>
                <div className="border-b border-border px-3 py-3">
                  <p className="truncate text-sm font-semibold text-primary">
                    {user.name}
                  </p>

                  <p className="mt-1 truncate text-xs text-secondary">
                    {user.email}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleDashboard}
                  className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-primary transition hover:bg-blue-500/10"
                >
                  <ChartNoAxesCombined size={18} />
                  Dashboard
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    navigate("/login");
                  }}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-primary transition hover:bg-blue-500/10"
                >
                  <LogIn size={18} />
                  Login
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    navigate("/register");
                  }}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-primary transition hover:bg-blue-500/10"
                >
                  <UserPlus size={18} />
                  Create account
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => handleSectionClick("how-it-works")}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-primary transition hover:bg-blue-500/10"
            >
              <CircleHelp size={18} />
              How it works
            </button>

            {user && (
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-red-500 transition hover:bg-red-500/10 disabled:opacity-50"
              >
                <LogOut size={18} />
                {loggingOut ? "Logging out..." : "Logout"}
              </button>
            )}
          </div>
        )}

        <nav
          aria-label="Mobile navigation"
          className="grid grid-cols-5 items-center"
        >
          <DockButton
            label="Home"
            onClick={handleHome}
            active={isHome && !profileOpen}
          >
            <House size={23} strokeWidth={1.9} />
          </DockButton>

          <DockButton
            label="Features"
            onClick={() => handleSectionClick("features")}
            active={isFeatures && !profileOpen}
          >
            <LayoutGrid size={22} strokeWidth={1.9} />
          </DockButton>

          <DockButton label="Shorten link" onClick={handleShorten} primary>
            <Plus size={19} strokeWidth={2} />
          </DockButton>

          <DockButton
            label="Dashboard"
            onClick={handleDashboard}
            active={isDashboard && !profileOpen}
          >
            <ChartNoAxesCombined size={23} strokeWidth={1.9} />
          </DockButton>

          <DockButton
            label="Profile"
            onClick={() => setProfileOpen((prev) => !prev)}
            active={profileOpen || ["/login", "/register"].includes(location.pathname)}
            expanded={profileOpen}
          >
            <UserRound size={23} strokeWidth={1.9} />
          </DockButton>
        </nav>
      </div>
    </div>
  );
}

export default MobileDock;
