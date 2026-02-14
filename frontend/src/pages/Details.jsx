import { useEffect, useMemo, useState } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import { Tabs } from "../components/ui/Tabs";
import Badge from "../components/ui/Badge";
import VenueCard from "../components/VenueCard";
import ArtistBlock from "../components/ArtistBlock";
import Spinner from "../components/Spinner";
import { statusToColor } from "../components/statusColors";
import useFavorites from "../components/useFavorites";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import ToastIcon from "../components/ToastIcon";
import ShareBar from "../components/ShareBar";

export default function Details() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [debugErr, setDebugErr] = useState("");

  const { toggle, add, remove, isFav, favs } = useFavorites();

  const [artist, setArtist] = useState(null);
  const [albums, setAlbums] = useState([]);

  useEffect(() => {
    let cancelled = false;
    async function load(attempt = 1) {
      try {
        setLoading(true);
        setErr("");
        setDebugErr("");
        const r = await fetch(`/api/event/${id}`);
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const json = await r.json();
        if (!cancelled) setEvent(json);
      } catch (e) {
        if (attempt < 3) {
          await new Promise((res) => setTimeout(res, 300 * Math.pow(2, attempt - 1)));
          if (!cancelled) await load(attempt + 1);
        } else {
          if (!cancelled) {
            setErr("Failed to load event details.");
            setDebugErr(String(e?.message || e));
          }
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [id]);

  useEffect(() => {
    (async () => {
      try {
        const seg = event?.classifications?.[0]?.segment?.name;
        if (seg !== "Music") return;
        const artistName = event?._embedded?.attractions?.[0]?.name;
        if (!artistName) return;

        const a = await fetch(`/api/spotify/artist?q=${encodeURIComponent(artistName)}`).then((r) => r.json());
        const found = a?.artists?.items?.[0];
        setArtist(found || null);
        if (found?.id) {
          const al = await fetch(`/api/spotify/albums/${found.id}`).then((r) => r.json());
          setAlbums(al?.items || []);
        }
      } catch {}
    })();
  }, [event]);

  const info = useMemo(() => {
    if (!event) return null;
    const d = event.dates?.start;
    let dateText = "TBA";
    try {
      if (d?.localDate || d?.localTime) {
        const dt = new Date(`${d?.localDate || ""}T${d?.localTime || "00:00:00"}`);
        dateText = dt.toLocaleString([], { dateStyle: "medium", timeStyle: d?.localTime ? "short" : undefined });
      }
    } catch {}
    const status = event.dates?.status?.code;
    const price = event.priceRanges?.[0]
      ? `${event.priceRanges[0].min} - ${event.priceRanges[0].max} ${event.priceRanges[0].currency}`
      : "—";
    const seatmap = event.seatmap?.staticUrl;
    // Build genres list, drop falsy and literal "Undefined", dedupe, then join with commas
    const rawGenres = [
      event.classifications?.[0]?.segment?.name,
      event.classifications?.[0]?.genre?.name,
      event.classifications?.[0]?.subGenre?.name,
      event.classifications?.[0]?.type?.name,
      event.classifications?.[0]?.subType?.name,
    ];
    const genresList = rawGenres
      .map((g) => (typeof g === "string" ? g.trim() : g))
      .filter((g) => g && String(g).toLowerCase() !== "undefined")
      .filter((g, i, arr) =>
        arr.findIndex((x) => String(x).toLowerCase() === String(g).toLowerCase()) === i
      );
    const genres = genresList.length ? genresList.join(", ") : undefined;

    const venue = event._embedded?.venues?.[0];
    
    const artistsTeams = (event._embedded?.attractions || [])
      .map(a => a.name)
      .filter(Boolean)
      .join(", ");

    return { dateText, status, price, seatmap, genres, venue, artistsTeams };
  }, [event]);

  if (loading) return <Spinner text="Loading event..." />;
  if (err) {
    return (
      <div className="max-w-7xl mx-auto p-4">
        <div className="inline-flex items-center gap-3 text-red-600 mb-3">{err}</div>
        <button
          type="button"
          onClick={() => {
            // re-run effect by updating id state dependency via navigate replace
            // simpler: trigger load by resetting id through same route
            setErr("");
            setLoading(true);
            // force reload
            (async () => {
              try {
                const r = await fetch(`/api/event/${id}`);
                if (!r.ok) throw new Error(`HTTP ${r.status}`);
                const json = await r.json();
                setEvent(json);
              } catch (e) {
                setErr("Failed to load event details.");
                setDebugErr(String(e?.message || e));
              } finally {
                setLoading(false);
              }
            })();
          }}
          className="inline-flex items-center gap-2 border px-3 py-1.5 rounded-md text-sm hover:bg-gray-50"
        >
          Retry
        </button>
        {debugErr && (
          <div className="mt-2 text-xs text-gray-500">{debugErr}</div>
        )}
      </div>
    );
  }
  if (!event) return null;

  const image = (event.images || [])[0]?.url;
  const tmUrl = event.url;
  const isMusic = event?.classifications?.[0]?.segment?.name === "Music";

  const tabs = [
    {
      label: "Info",
      content: (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-4">
            {info?.dateText && (
              <div>
                <div className="text-sm font-semibold text-gray-700 mb-1">Date</div>
                <div className="text-gray-900">{info.dateText}</div>
              </div>
            )}
            {info?.artistsTeams && (
              <div>
                <div className="text-sm font-semibold text-gray-700 mb-1">Artist/Team</div>
                <div className="text-gray-900">{info.artistsTeams}</div>
              </div>
            )}
            {info?.venue?.name && (
              <div>
                <div className="text-sm font-semibold text-gray-700 mb-1">Venue</div>
                <div className="text-gray-900">{info.venue.name}</div>
              </div>
            )}
            {info?.genres && (
              <div>
                <div className="text-sm font-semibold text-gray-700 mb-1">Genres</div>
                <div className="text-gray-900">{info.genres}</div>
              </div>
            )}
            {info?.price && info.price !== "—" && (
              <div>
                <div className="text-sm font-semibold text-gray-700 mb-1">Price Ranges</div>
                <div className="text-gray-900">{info.price}</div>
              </div>
            )}
            {info?.status && (
              <div>
                <div className="text-sm font-semibold text-gray-700 mb-1">Ticket Status</div>
                <Badge color={statusToColor(info.status)}>{info.status}</Badge>
              </div>
            )}
            <div>
              <div className="text-sm font-semibold text-gray-700 mb-2">Share</div>
              <ShareBar url={tmUrl} text={event.name} />
            </div>
          </div>

          {info?.seatmap && (
            <div>
              <div className="text-sm font-semibold text-gray-700 mb-2">Seatmap</div>
              <img src={info.seatmap} alt="Seat Map" className="w-full rounded-lg border" />
            </div>
          )}
        </div>
      ),
    },
    {
      label: "Artists/Teams",
      content: <ArtistBlock artist={artist} albums={albums} />,
      disabled: !isMusic,
    },
    {
      label: "Venue",
      content: <VenueCard venue={info?.venue} />,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto p-4 space-y-4">
      <button
        type="button"
        onClick={() => {
          if (location.state?.from === "search") {
            navigate(-1);
          } else {
            navigate("/search", { replace: false });
          }
        }}
        className="text-sm text-gray-600 hover:text-gray-900 flex items-center gap-1"
      >
        <span>&larr;</span>
        <span>Back to Search</span>
      </button>

      <div className="flex items-start justify-between gap-3">
        <h1 className="text-3xl font-bold flex-1 min-w-0">{event.name}</h1>
        <div className="flex items-center gap-3 flex-shrink-0">
          {tmUrl && (
            <a
              href={tmUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 bg-black text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-800 whitespace-nowrap"
            >
              <span>Buy Tickets</span>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
          )}
          <button
            aria-label="favorite"
            onClick={async () => {
              const payload = {
                id: event.id,
                name: event.name,
                image: (event.images || [])[0]?.url,
                dateText: info?.dateText,
                venue: info?.venue?.name,
                segment: event.classifications?.[0]?.segment?.name,
              };
              const becomingFav = !isFav(event.id);
              await toggle(payload);
              
              if (becomingFav) {
                toast(`${event.name} added to favorites!`, {
                  icon: <ToastIcon type="success" />,
                  description: "You can view it in the Favorites page.",
                  action: { 
                    label: "Undo", 
                    onClick: async () => {
                      await remove(payload.id);
                    }
                  },
                });
              } else {
                toast(`${event.name} removed from favorites!`, {
                  icon: <ToastIcon type="info" />,
                  action: { 
                    label: "Undo", 
                    onClick: async () => {
                      await add(payload);
                    }
                  },
                });
              }
            }}
            className="rounded-full p-2 border hover:bg-gray-50"
          >
            <Heart className={`w-6 h-6 ${isFav(event.id) ? "fill-red-500 stroke-red-500" : ""}`} />
          </button>
        </div>
      </div>

      <Tabs tabs={tabs} />
    </div>
  );
}
