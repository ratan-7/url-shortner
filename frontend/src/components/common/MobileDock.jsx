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
  const [showTooltip, setShowTooltip] = useState(false);

  const timer = useRef(null);
  const longPress = useRef(false);

  useEffect(() => {
    return () => clearTimeout(timer.current);
  }, []);

  const handlePointerDown = (event) => {
    longPress.current = false;

    if (event.pointerType !== "touch") return;

    clearTimeout(timer.current);

    timer.current = setTimeout(() => {
      longPress.current = true;
      setShowTooltip(true);
    }, 450);
  };

  const handlePointerEnd = () => {
    clearTimeout(timer.current);
    setShowTooltip(false);
  };

  const handleClick = (event) => {
    if (longPress.current && event.detail !== 0) {
      longPress.current = false;
      return;
    }

    setShowTooltip(false);
    onClick();
  };

  return (
    <button
      type="button"
      aria-label={label}
      aria-expanded={expanded}
      onClick={handleClick}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onPointerLeave={handlePointerEnd}
      onContextMenu={(event) => event.preventDefault()}
      className={`dock-button relative flex shrink-0 select-none items-center justify-center rounded-full ${
        primary
          ? "h-[54px] w-[54px] bg-gradient-to-br from-blue-400 via-blue-600 to-blue-700 text-white shadow-[0_5px_18px_rgba(37,99,235,0.4)]"
          : active
            ? "h-11 w-11 bg-blue-500/15 text-blue-600 dark:text-blue-400"
            : "h-11 w-11 text-secondary"
      }`}
    >
      <span
        aria-hidden="true"
        className={`dock-tooltip ${showTooltip ? "dock-tooltip-visible" : ""}`}
      >
        {label}
      </span>

      <span className="dock-icon flex items-center justify-center">
        {children}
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
      className="pointer-events-none fixed inset-x-0 bottom-0 z-[60] flex justify-center px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] md:hidden"
    >
      <div className="pointer-events-auto relative w-full max-w-[360px]">
        {profileOpen && (
          <div className="liquid-glass absolute bottom-[84px] right-0 w-60 overflow-hidden rounded-2xl p-2">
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
          className="liquid-glass liquid-dock flex h-[68px] items-center justify-between rounded-full px-3"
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
            <Plus size={29} strokeWidth={2} />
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
            active={profileOpen}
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
