import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import SuggestInput from "../components/SuggestInput";
import useFavorites from "../components/useFavorites";
import EventCard from "../components/EventCard";
import Spinner from "../components/Spinner";
import Empty from "../components/Empty";
import { toast } from "sonner";
import ToastIcon from "../components/ToastIcon";
import { Search as SearchIcon, Check, ChevronDown } from "lucide-react";

const SEGMENTS = [
  { value: "", label: "All" },
  { value: "KZFzniwnSyZfZ7v7nJ", label: "Music" },
  { value: "KZFzniwnSyZfZ7v7nE", label: "Sports" },
  { value: "KZFzniwnSyZfZ7v7na", label: "Arts & Theatre" },
  { value: "KZFzniwnSyZfZ7v7nn", label: "Film" },
  { value: "KZFzniwnSyZfZ7v7n1", label: "Miscellaneous" },
];

export default function Search() {
  const nav = useNavigate();
  const [keyword, setKeyword] = useState("");
  const [category, setCategory] = useState("");
  const [distance, setDistance] = useState("10");
  const [autoDetect, setAutoDetect] = useState(false);
  const [locationText, setLocationText] = useState("");
  const [coords, setCoords] = useState(null);

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [validationErrors, setValidationErrors] = useState({});
  const [hasSearched, setHasSearched] = useState(false);

  const [categoryOpen, setCategoryOpen] = useState(false);
  const categoryRef = useRef(null);

  const { toggle, add, remove, isFav, favs } = useFavorites();

  useEffect(() => {
    function onClick(e) {
      if (!categoryRef.current?.contains(e.target)) setCategoryOpen(false);
    }
    window.addEventListener("click", onClick);
    return () => window.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    if (!hasSearched) return;
    try {
      sessionStorage.setItem(
        "searchCache",
        JSON.stringify({
          keyword,
          category,
          distance,
          autoDetect,
          locationText,
          coords,
          events,
          hasSearched,
          scrollY: window.scrollY,
        })
      );
    } catch {}
  }, [keyword, category, distance, autoDetect, locationText, coords, events, hasSearched]);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("searchCache");
      if (!raw) return;
      const cached = JSON.parse(raw);
      setKeyword(cached.keyword || "");
      setCategory(cached.category || "");
      setDistance(cached.distance || "10");
      setAutoDetect(!!cached.autoDetect);
      setLocationText(cached.locationText || "");
      setCoords(cached.coords || null);
      setEvents(Array.isArray(cached.events) ? cached.events : []);
      setHasSearched(!!cached.hasSearched);
      requestAnimationFrame(() => {
        window.scrollTo(0, Number(cached.scrollY) || 0);
      });
    } catch {}
  }, []);

  useEffect(() => {
    if (!autoDetect) return;
    setLocationText("");
    (async () => {
      try {
        const token = import.meta.env.VITE_IPINFO_TOKEN || "";
        const r = await fetch(`https://ipinfo.io/json?token=${token}`);
        const data = await r.json();
        if (data?.loc) {
          const [lat, lng] = data.loc.split(",").map(Number);
          if (Number.isFinite(lat) && Number.isFinite(lng)) setCoords({ lat, lng });
        }
      } catch {}
    })();
  }, [autoDetect]);

  const isValid = useMemo(() => {
    if (!keyword.trim()) return false;
    return autoDetect ? !!coords : !!locationText.trim();
  }, [keyword, autoDetect, coords, locationText]);

  function mapEvent(e) {
    const img = (e.images || []).sort((a, b) => (a.width || 0) - (b.width || 0)).pop();
    const venue = e._embedded?.venues?.[0]?.name || "";
    const seg = e.classifications?.[0]?.segment?.name || "";
    const d = e.dates?.start;
    let dateText = "TBA";
    try {
      if (d?.localDate || d?.localTime) {
        const dt = new Date(`${d?.localDate || ""}T${d?.localTime || "00:00:00"}`);
        dateText = dt.toLocaleString([], {
          dateStyle: "medium",
          timeStyle: d?.localTime ? "short" : undefined,
        });
      }
    } catch {}
    return { id: e.id, name: e.name, image: img?.url, dateText, venue, segment: seg, raw: e };
  }

  async function geocode() {
    const key = import.meta.env.VITE_GOOGLE_GEOCODE_KEY;
    const q = encodeURIComponent(locationText.trim());
    const r = await fetch(
      `https://maps.googleapis.com/maps/api/geocode/json?address=${q}&key=${key}`
    );
    const data = await r.json();
    if (data.status === "OK" && data.results?.length) {
      const { lat, lng } = data.results[0].geometry.location;
      return { lat, lng };
    }
    throw new Error("Could not geocode location.");
  }

  async function handleSearch(e) {
    e.preventDefault();
    setError("");
    setValidationErrors({});
    setEvents([]);
    
    const errors = {};
    if (!keyword.trim()) {
      errors.keyword = "Please enter some keywords";
    }
    if (!autoDetect && !locationText.trim()) {
      errors.location = "Location is required when auto-detect is disabled";
    }
    if (autoDetect && !coords) {
      errors.location = "Detecting location...";
    }
    const distNum = Number(distance);
    if (!distance || isNaN(distNum)) {
      errors.distance = "Distance must be a number";
    } else if (distNum < 1) {
      errors.distance = "Distance must be at least 1 mile";
    } else if (distNum > 100) {
      errors.distance = "Distance cannot exceed 100 miles";
    }
    
    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      return;
    }

    try {
      setLoading(true);
      setHasSearched(true);
      const c = autoDetect ? coords : await geocode();

      const params = new URLSearchParams({
        keyword: keyword.trim(),
        segmentId: category,
        radius: String(distance || "10"),
        unit: "miles",
        latlong: `${c.lat},${c.lng}`,
        size: "20",
      });

      const r = await fetch(`/api/events?${params.toString()}`);
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const json = await r.json();
      const arr = json?._embedded?.events || [];
      setEvents(arr.map(mapEvent));
    } catch (err) {
      setError(err.message || "Search failed.");
    } finally {
      setLoading(false);
    }
  }

  function handleClear() {
    setKeyword("");
    setCategory("");
    setDistance("10");
    setLocationText("");
    setAutoDetect(true);
    setCoords(null);
    setEvents([]);
    setError("");
    setValidationErrors({});
    setHasSearched(false);
    try { sessionStorage.removeItem("searchCache"); } catch {}
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-4 space-y-6">
      <form
        onSubmit={handleSearch}
        noValidate
        className="grid grid-cols-1 md:grid-cols-12 gap-3"
      >
        <div className="md:col-span-3">
          <label className="block text-xs text-black mb-1">
            Keywords <span className="text-red-500">*</span>
          </label>
          <SuggestInput
            value={keyword}
            onChange={(val) => {
              setKeyword(val);
              if (validationErrors.keyword) {
                setValidationErrors(prev => ({ ...prev, keyword: undefined }));
              }
              if (!val) {
                setEvents([]);
                setError("");
                setHasSearched(false);
              }
            }}
            placeholder="Search for events..."
            hasError={!!validationErrors.keyword}
          />
          {validationErrors.keyword && (
            <p className="mt-1 text-xs text-red-600">{validationErrors.keyword}</p>
          )}
        </div>

        <div className="md:col-span-2">
          <label className="block text-xs text-black mb-1">
            Category <span className="text-red-500">*</span>
          </label>
          <div className="relative" ref={categoryRef}>
            <button
              type="button"
              className="w-full border rounded-lg px-3 py-2 h-9 text-sm bg-white text-left flex items-center justify-between"
              onClick={() => setCategoryOpen(!categoryOpen)}
            >
              <span className="text-gray-900">
                {SEGMENTS.find(s => s.value === category)?.label || "All"}
              </span>
              <ChevronDown className="w-4 h-4 text-gray-400" />
            </button>
            {categoryOpen && (
              <div className="absolute z-20 mt-1 w-full bg-white border rounded-lg shadow-lg max-h-60 overflow-auto">
                {SEGMENTS.map((s) => (
                  <button
                    key={s.value}
                    type="button"
                    className="w-full text-left px-3 py-2 hover:bg-gray-50 flex items-center justify-between text-sm"
                    onClick={() => {
                      setCategory(s.value);
                      setCategoryOpen(false);
                    }}
                  >
                    <span className="text-gray-700">{s.label}</span>
                    {category === s.value && (
                      <Check className="w-4 h-4 text-gray-700" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="md:col-span-3">
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs text-black">
              Location <span className="text-red-500">*</span>
            </label>
            <div className="flex items-center gap-1.5 text-xs select-none">
              <span className={`leading-none whitespace-nowrap ${validationErrors.location ? 'text-red-600' : 'text-black'}`}>Auto-detect Location</span>
              <button
                type="button"
                role="switch"
                aria-checked={autoDetect}
                aria-label="Auto-detect Location"
                onClick={() => {
                  setAutoDetect((v) => !v);
                  if (validationErrors.location) {
                    setValidationErrors(prev => ({ ...prev, location: undefined }));
                  }
                }}
                className={`relative w-7 h-4 rounded-full transition-colors duration-200 ease-out ${autoDetect ? "bg-black" : "bg-gray-200"}`}
              >
                <span
                  className={`absolute top-[2px] left-[2px] h-3 w-3 bg-white rounded-full shadow-sm ring-1 ring-gray-300 transition-transform duration-200 ease-out ${autoDetect ? "translate-x-3" : "translate-x-0"}`}
                />
              </button>
            </div>
          </div>
          <input
            className={`w-full border rounded-lg px-3 py-2 h-9 disabled:bg-gray-100 text-sm placeholder:text-sm ${
              validationErrors.location ? 'border-red-500' : ''
            }`}
            value={locationText}
            onChange={(e) => {
              setLocationText(e.target.value);
              if (validationErrors.location) {
                setValidationErrors(prev => ({ ...prev, location: undefined }));
              }
            }}
            placeholder="Enter city, district or street..."
            disabled={autoDetect}
          />
          {validationErrors.location && (
            <p className="mt-1 text-xs text-red-600">{validationErrors.location}</p>
          )}
        </div>

        <div className="md:col-span-2">
          <label className="block text-xs text-black mb-1">
            Distance <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <input
              type="number"
              className={`w-full border rounded-lg h-9 pl-3 pr-14 bg-white outline-none appearance-none text-sm placeholder:text-sm ${
                validationErrors.distance ? 'border-red-500' : ''
              }`}
              min="1"
              step="1"
              value={distance}
              onChange={(e) => {
                setDistance(e.target.value);
                if (validationErrors.distance) {
                  setValidationErrors(prev => ({ ...prev, distance: undefined }));
                }
              }}
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-500">miles</span>
          </div>
          {validationErrors.distance ? (
            <p className="mt-1 text-xs text-red-600">{validationErrors.distance}</p>
          ) : (
            <div className="mt-1 h-5"></div>
          )}
        </div>

        <div className="md:col-span-2 flex items-end pb-6">
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-black text-white rounded-lg px-3 h-9 text-xs disabled:opacity-50 inline-flex items-center justify-center gap-1.5 font-medium"
          >
            <SearchIcon className="w-3.5 h-3.5" />
            {loading ? "Searching..." : "Search Events"}
          </button>
        </div>
      </form>
      {loading && <Spinner text="Searching for events..." />}
      {!loading && events.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-xl font-semibold">Found {events.length} events</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((ev) => (
              <EventCard
                key={ev.id}
                ev={ev}
                onOpen={() => {
                  try {
                    sessionStorage.setItem(
                      "searchCache",
                      JSON.stringify({
                        keyword,
                        category,
                        distance,
                        autoDetect,
                        locationText,
                        coords,
                        events,
                        hasSearched,
                        scrollY: window.scrollY,
                      })
                    );
                  } catch {}
                  nav(`/event/${ev.id}`, { state: { from: "search" } });
                }}
                onFavorite={async (e) => {
                  const wasFav = isFav(e.id);
                  await toggle(e);

                  if (wasFav) {
                    toast(`${e.name} removed from favorites!`, {
                      icon: <ToastIcon type="info" />,
                      action: {
                        label: "Undo",
                        onClick: async () => {
                          await add(e);
                        },
                      },
                    });
                  } else {
                    toast(`${e.name} added to favorites!`, {
                      icon: <ToastIcon type="success" />,
                      description: "You can view it in the Favorites page.",
                      action: {
                        label: "Undo",
                        onClick: async () => {
                          await remove(e.id);
                        },
                      },
                    });
                  }
                }}
                isFavorite={isFav(ev.id)}
              />
            ))}
          </div>
        </div>
      )}
      {!loading && !hasSearched && (
        <Empty text="Enter search criteria and click the Search button to find events." />
      )}
      {!loading && hasSearched && events.length === 0 && !error && (
        <div className="text-center py-16">
          <svg className="w-12 h-12 mx-auto mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <circle cx="11" cy="11" r="8" strokeWidth="2"/>
            <path d="m21 21-4.35-4.35" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          <h3 className="text-base font-semibold text-gray-700 mb-1">Nothing found</h3>
          <p className="text-gray-500">Update the query the to find events near you</p>
        </div>
      )}
    </div>
  );
}