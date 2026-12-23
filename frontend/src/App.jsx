import { lazy, Suspense, useEffect, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { LoaderCircle } from "lucide-react";

import Navbar from "./components/common/Navbar";
import PageBackground from "./components/common/PageBackground";
import MobileDock from "./components/common/MobileDock";
import ScrollToTop from "./components/common/ScrollToTop";
import ProtectedRoute from "./routes/ProtectedRoute";
import Home from "./pages/Home";
import PageMetadata from "./components/common/PageMetadata";

const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Analytics = lazy(() => import("./pages/Analytics"));
const NotFound = lazy(() => import("./pages/NotFound"));

function PageLoader() {
  return (
    <div
      role="status"
      className="flex min-h-[70svh] items-center justify-center"
    >
      <LoaderCircle
        size={32}
        className="animate-spin text-accent"
        aria-hidden="true"
      />

      <span className="sr-only">Loading page...</span>
    </div>
  );
}

function App() {
  const [isMobile, setIsMobile] = useState(
    () => window.matchMedia("(max-width: 767px)").matches,
  );

  useEffect(() => {
    const media = window.matchMedia("(max-width: 767px)");

    const handleChange = (event) => {
      setIsMobile(event.matches);
    };

    media.addEventListener("change", handleChange);

    return () => {
      media.removeEventListener("change", handleChange);
    };
  }, []);

  return (
    <BrowserRouter>
      <PageMetadata />
      <ScrollToTop />

      <div className="relative isolate min-h-screen pb-[calc(7rem+env(safe-area-inset-bottom))] md:pb-0">
        <PageBackground />

        <Navbar />

        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<Home />} />

            <Route path="/login" element={<Login />} />

            <Route path="/register" element={<Register />} />

            <Route element={<ProtectedRoute />}>
              <Route path="/dashboard" element={<Dashboard />} />
            </Route>

            <Route path="/analytics/:urlId" element={<Analytics />} />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>

        {isMobile && <MobileDock />}
      </div>
    </BrowserRouter>
  );
}

export default App;
