import { useContext, useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { useNavigate } from "react-router-dom";
import AuthContext from "../../context/AuthContext";
import api from "../../services/api";

function GoogleAuthButton() {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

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
    <div className="flex flex-col items-center gap-3">
      {loading ? (
        <p className="text-sm text-slate-500">Signing in with Google...</p>
      ) : (
        <GoogleLogin
          onSuccess={handleSuccess}
          onError={() => setError("Google login failed")}
          text="continue_with"
          theme="outline"
          size="large"
          shape="rectangular"
        />
      )}

      {error && (
        <p className="text-sm text-red-500" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export default GoogleAuthButton;
