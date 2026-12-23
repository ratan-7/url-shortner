import { useEffect, useState } from "react";
import AuthContext from "./AuthContext";
import api from "../services/api";
import SplashScreen from "../components/common/SplashScreen";

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [isStandalone] = useState(
    () =>
      window.matchMedia("(display-mode: standalone)").matches ||
      window.navigator.standalone === true,
  );

  const [splashComplete, setSplashComplete] = useState(!isStandalone);

  useEffect(() => {
    if (!isStandalone) return;

    const timer = setTimeout(() => {
      setSplashComplete(true);
    }, 1200);

    return () => clearTimeout(timer);
  }, [isStandalone]);

  useEffect(() => {
    const controller = new AbortController();

    const restoreSession = async () => {
      try {
        const response = await api.get("/auth/session", {
          signal: controller.signal,
        });

        if (!controller.signal.aborted) {
          setUser(response.data.data.user);
        }
      } catch (error) {
        if (controller.signal.aborted) return;

        if (error.response?.status === 401) {
          setUser(null);
        } else {
          setError("Unable to verify your session");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    restoreSession();

    return () => controller.abort();
  }, []);

  const login = (userData) => {
    setUser(userData);
  };

  const logout = async () => {
    await api.post("/auth/logout");
    setUser(null);
  };

  if (isStandalone && (loading || !splashComplete)) {
    return <SplashScreen />;
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Checking session...
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4">
        <p>{error}</p>

        <button
          onClick={() => window.location.reload()}
          className="rounded-lg bg-blue-600 px-5 py-3 text-white"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export default AuthProvider;
