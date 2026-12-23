import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CircleAlert, LoaderCircle } from "lucide-react";
import AuthContext from "../../context/AuthContext";
import api from "../../services/api";

import {
  loadGoogleIdentity,
  initializeGoogleIdentity,
  setGoogleCredentialHandler,
} from "../../utils/googleIdentity";

function GoogleAuthButton() {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const containerRef = useRef(null);
  const buttonRef = useRef(null);
  const submittingRef = useRef(false);

  const [loading, setLoading] = useState(false);
  const [sdkReady, setSdkReady] = useState(false);
  const [error, setError] = useState("");
  const [buttonWidth, setButtonWidth] = useState(0);

  const [isDark, setIsDark] = useState(() =>
    document.documentElement.classList.contains("dark"),
  );

  const handleSuccess = useCallback(
    async (credentialResponse) => {
      if (submittingRef.current) return;

      if (!credentialResponse?.credential) {
        setError("Google login failed");
        return;
      }

      submittingRef.current = true;
      setLoading(true);
      setError("");

      try {
        const response = await api.post("/auth/google", {
          credential: credentialResponse.credential,
        });

        login(response.data.data.user);

        navigate("/dashboard", { replace: true });
      } catch (error) {
        setError(error.response?.data?.message || "Google login failed");
      } finally {
        submittingRef.current = false;
        setLoading(false);
      }
    },
    [login, navigate],
  );

  useEffect(() => {
    return setGoogleCredentialHandler(handleSuccess);
  }, [handleSuccess]);

  useEffect(() => {
    let cancelled = false;

    const setupGoogle = async () => {
      try {
        const identity = await loadGoogleIdentity();

        if (cancelled) return;

        initializeGoogleIdentity(identity);

        setSdkReady(true);
      } catch {
        if (!cancelled) {
          setError("Unable to load Google sign-in");
        }
      }
    };

    setupGoogle();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const container = containerRef.current;

    if (!container) return;

    const resizeObserver = new ResizeObserver(([entry]) => {
      const width = Math.floor(entry.contentRect.width);

      setButtonWidth(Math.min(width, 400));
    });

    resizeObserver.observe(container);

    const themeObserver = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains("dark"));
    });

    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => {
      resizeObserver.disconnect();
      themeObserver.disconnect();
    };
  }, []);

  useEffect(() => {
    const button = buttonRef.current;

    if (!sdkReady || !button || buttonWidth <= 0) return;

    const frame = requestAnimationFrame(() => {
      button.replaceChildren();

      window.google.accounts.id.renderButton(button, {
        type: "standard",
        text: "continue_with",
        theme: isDark ? "outline_dark" : "outline",
        size: "large",
        shape: "rectangular",
        logo_alignment: "center",
        width: String(buttonWidth),
      });
    });

    return () => {
      cancelAnimationFrame(frame);
      button.replaceChildren();
    };
  }, [sdkReady, buttonWidth, isDark]);

  return (
    <div ref={containerRef} className="w-full">
      <div className="relative flex min-h-10 w-full justify-center">
        <div
          ref={buttonRef}
          className={
            loading ? "invisible pointer-events-none" : "flex justify-center"
          }
        />

        {(loading || (!sdkReady && !error)) && (
          <div
            role="status"
            className="absolute inset-0 flex h-10 w-full items-center justify-center gap-3 rounded-lg border border-border bg-surface text-sm font-medium text-secondary"
          >
            <LoaderCircle size={18} className="animate-spin" />

            {loading
              ? "Signing in with Google..."
              : "Loading Google sign-in..."}
          </div>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-lg border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm text-red-600 dark:text-red-400"
        >
          <CircleAlert size={17} className="mt-0.5 shrink-0" />

          <span>{error}</span>
        </div>
      )}
    </div>
  );
}

export default GoogleAuthButton;
