import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import Navbar from "./components/Navbar";
import Search from "./pages/Search";
import Details from "./pages/Details";
import Favorites from "./pages/Favorites";
import { Toaster } from "sonner";

export default function App() {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const onChange = (e) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    try { mq.addEventListener("change", onChange); } catch { mq.addListener(onChange); }
    return () => {
      try { mq.removeEventListener("change", onChange); } catch { mq.removeListener(onChange); }
    };
  }, []);

  return (
    <BrowserRouter>
      <Navbar />
      <Toaster
        position={isMobile ? "top-center" : "top-right"}
        offset={12}
        richColors={false}
        toastOptions={{
          classNames: {
            toast: "rounded-xl border border-gray-200 shadow-md bg-white",
            title: "font-medium text-gray-900",
            description: "text-gray-500",
            actionButton: "bg-black text-white rounded px-2.5 py-1 text-xs hover:bg-gray-800",
            cancelButton: "text-gray-700",
          },
        }}
      />

      <Routes>
        <Route path="/" element={<Navigate to="/search" replace />} />
        <Route path="/search" element={<Search />} />
        <Route path="/event/:id" element={<Details />} />
        <Route path="/favorites" element={<Favorites />} />
        <Route path="*" element={<div className="p-6">Not found.</div>} />
      </Routes>
    </BrowserRouter>
  );
}
