import { useContext, useEffect, useRef, useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { useNavigate } from "react-router-dom";
import { CircleAlert, LoaderCircle } from "lucide-react";
import AuthContext from "../../context/AuthContext";
import api from "../../services/api";

function GoogleAuthButton() {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const containerRef = useRef(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [buttonWidth, setButtonWidth] = useState(0);

  const [isDark, setIsDark] = useState(() =>
    document.documentElement.classList.contains("dark"),
  );

  useEffect(() => {
    const container = containerRef.current;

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

  const handleSuccess = async (credentialResponse) => {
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
      setLoading(false);
    }
  };

  return (
    <div ref={containerRef} className="w-full">
      <div className="flex min-h-10 w-full justify-center">
        {loading ? (
          <div className="flex h-10 w-full items-center justify-center gap-3 rounded-lg border border-border bg-surface text-sm font-medium text-secondary">
            <LoaderCircle size={18} className="animate-spin" />
            Signing in with Google...
          </div>
        ) : (
          buttonWidth > 0 && (
            <GoogleLogin
              key={`${isDark}-${buttonWidth}`}
              onSuccess={handleSuccess}
              onError={() => setError("Google login failed")}
              text="continue_with"
              theme={isDark ? "outline_dark" : "outline"}
              size="large"
              shape="rectangular"
              logo_alignment="center"
              width={String(buttonWidth)}
            />
          )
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
