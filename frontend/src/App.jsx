import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/common/Navbar";
import PageBackground from "./components/common/PageBackground";
import MobileDock from "./components/common/MobileDock";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Analytics from "./pages/Analytics";
import NotFound from "./pages/NotFound";
import ProtectedRoute from "./routes/ProtectedRoute";
import ScrollToTop from "./components/common/ScrollToTop";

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
      <ScrollToTop />
      <div className="relative isolate min-h-screen pb-[calc(7rem+env(safe-area-inset-bottom))] md:pb-0">
        <PageBackground />

        <Navbar />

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

        {isMobile && <MobileDock />}
      </div>
    </BrowserRouter>
  );
}

export default App;
