import { useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronUp, Loader2, X } from "lucide-react";
import useDebounce from "../lib/useDebounce";

export default function SuggestInput({ value, onChange, placeholder="Keyword *", hasError=false }) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const debounced = useDebounce(value);
  const boxRef = useRef(null);

  useEffect(() => {
    function onClick(e){ if (!boxRef.current?.contains(e.target)) setOpen(false); }
    window.addEventListener("click", onClick);
    return () => window.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    const q = debounced.trim();
    if (!q) { setItems([]); return; }
    (async () => {
      try {
        setLoading(true);
        const r = await fetch(`/api/suggest?keyword=${encodeURIComponent(q)}`);
        const data = await r.json();
        const names = (data?._embedded?.attractions || []).map(a => a.name).slice(0, 8);
        const lower = q.toLowerCase();
        const withoutDupes = (names || [])
          .filter(Boolean)
          .filter(n => String(n).toLowerCase() !== lower);
        const list = [q, ...withoutDupes];
        setItems(list);
      } catch { /* ignore */ }
      finally { setLoading(false); }
    })();
  }, [debounced]);

  return (
    <div className="relative" ref={boxRef}>
      <input
        className={`w-full border rounded-lg px-3 py-2 h-9 text-sm placeholder:text-sm ${
          hasError ? 'border-red-500' : ''
        }`}
        style={{ paddingRight: value ? '4rem' : '2rem' }}
        value={value}
        onChange={e=>{ onChange(e.target.value); setOpen(true); }}
        onFocus={()=>setOpen(true)}
        placeholder={placeholder}
        autoComplete="off"
      />
      <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
        {value && (
          <button
            onClick={(e) => { e.stopPropagation(); onChange(""); setItems([]); }}
            className="hover:text-gray-600 text-gray-400"
            type="button"
          >
            <X className="w-4 h-4" />
          </button>
        )}
        <div className="pointer-events-none">
          {loading ? (
            <Loader2 className="w-4 h-4 text-gray-400 animate-spin" />
          ) : open && items.length > 0 ? (
            <ChevronUp className="w-4 h-4 text-gray-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-gray-400" />
          )}
        </div>
      </div>
      {open && (loading || items.length > 0) && (
        <div className="absolute z-20 mt-1 w-full bg-white border rounded-lg shadow">
          {loading && <div className="px-3 py-2 text-sm text-gray-500">Searching…</div>}
          {!loading && items.map(n => (
            <button key={n}
              className="w-full text-left px-3 py-2 hover:bg-gray-50"
              onClick={()=>{ onChange(n); setOpen(false); }}>
              {n}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
