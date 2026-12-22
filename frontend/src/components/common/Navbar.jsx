import { useContext } from "react";
import { Link2 } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import AuthContext from "../../context/AuthContext";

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

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white">
      <nav className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6">
        <Link to="/" className="flex items-center gap-2">
          <div className="rounded-xl bg-blue-600 p-2">
            <Link2 size={24} className="text-white" />
          </div>

          <span className="text-xl font-bold text-slate-900">
            URL<span className="text-blue-600">Shortener</span>
          </span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          <Link
            to="/"
            className="font-medium text-slate-600 hover:text-blue-600"
          >
            Home
          </Link>

          <a
            href="/#features"
            className="font-medium text-slate-600 hover:text-blue-600"
          >
            Features
          </a>

          <a
            href="/#how-it-works"
            className="font-medium text-slate-600 hover:text-blue-600"
          >
            How it works
          </a>
        </div>

        <div className="hidden items-center gap-6 md:flex">
          {user ? (
            <>
              <Link
                to="/dashboard"
                className="font-medium text-slate-700 hover:text-blue-600"
              >
                Dashboard
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                className="rounded-xl bg-red-500 px-5 py-2.5 font-medium text-white transition hover:bg-red-600"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="font-medium text-slate-700 hover:text-blue-600"
              >
                Login
              </Link>

              <Link
                to="/register"
                className="rounded-xl bg-blue-600 px-5 py-2.5 font-medium text-white transition hover:bg-blue-700"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
