import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Search, Heart, Menu, X } from "lucide-react";

export default function Navbar() {
  const loc = useLocation();
  const is = (p) => loc.pathname === p;
  const [open, setOpen] = useState(false);

  const Tab = ({ to, icon: Icon, text }) => (
    <Link
      to={to}
      className={`inline-flex items-center gap-2 px-2 py-2 transition
      ${is(to) ? "text-gray-900 font-medium" : "text-gray-700 hover:text-gray-900"}`}
    >
      <Icon className="w-4 h-4" />
      <span>{text}</span>
    </Link>
  );

  return (
    <header className="sticky top-0 z-20 bg-white/80 backdrop-blur border-b relative">
      <nav className="max-w-7xl mx-auto flex items-center justify-between px-4 py-3">
        <Link to="/" className="text-xl font-bold" onClick={() => setOpen(false)}>Events Around</Link>
        <div className="hidden md:flex items-center gap-4">
          <Tab to="/search" icon={Search} text="Search" />
          <Tab to="/favorites" icon={Heart} text="Favorites" />
        </div>
        <button
          className="md:hidden inline-flex items-center justify-center w-8 h-8 rounded hover:bg-gray-100"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </nav>

      {open && (
        <div className="md:hidden absolute top-full left-0 w-full bg-white shadow-lg px-4 py-4 space-y-3">
          <Link
            to="/search"
            onClick={() => setOpen(false)}
            aria-current={is("/search") ? "page" : undefined}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
              is("/search") ? "bg-gray-100 text-gray-900 shadow-sm" : "bg-white text-gray-700"
            }`}
          >
            <Search className={`w-5 h-5 ${is("/search") ? "text-gray-800" : "text-gray-600"}`} />
            <span className="text-base">Search</span>
          </Link>
          <Link
            to="/favorites"
            onClick={() => setOpen(false)}
            aria-current={is("/favorites") ? "page" : undefined}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
              is("/favorites") ? "bg-gray-100 text-gray-900 shadow-sm" : "bg-white text-gray-700"
            }`}
          >
            <Heart className={`w-5 h-5 ${is("/favorites") ? "text-gray-800" : "text-gray-600"}`} />
            <span className="text-base">Favorites</span>
          </Link>
        </div>
      )}
    </header>
  );
}
