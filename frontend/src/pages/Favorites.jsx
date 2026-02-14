import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import ToastIcon from "../components/ToastIcon";
import EventCard from "../components/EventCard";

export default function Favorites() {
  const [items, setItems] = useState([]);
  const [err, setErr] = useState("");
  const nav = useNavigate();

  async function load() {
    try {
      const r = await fetch("/api/favorites");
      const data = await r.json();
      setItems((data || []).map(d => ({
        id: d.eventId,
        name: d.name,
        image: d.image,
        dateText: d.date,
        venue: d.venue,
        segment: d.segment
      })));
    } catch {
      setErr("Failed to load favorites.");
    }
  }

  useEffect(() => { load(); }, []);

  async function remove(ev) {
    setItems(list => list.filter(x => x.id !== ev.id));
    await fetch(`/api/favorites/${ev.id}`, { method: "DELETE" });
    toast(`${ev.name} removed from favorites!`, {
      icon: <ToastIcon type="info" />,
      action: {
        label: "Undo",
        onClick: async () => {
          await fetch("/api/favorites", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              eventId: ev.id,
              name: ev.name,
              image: ev.image,
              date: ev.dateText,
              venue: ev.venue,
              segment: ev.segment,
            }),
          });
          setItems(list => [...list, ev]);
          toast(`${ev.name} added back to favorites`, {
            icon: <ToastIcon type="success" />,
            description: "You can view it in the Favorites page.",
          });
        },
      },
    });
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-4 space-y-4">
      <h1 className="text-2xl font-bold">Favorites</h1>
      {err && <div className="text-red-600">{err}</div>}
      {items.length === 0 ? (
        <div className="text-center py-16">
          <h3 className="text-base font-semibold text-gray-700 mb-1">No favorite events to show</h3>
          <p className="text-gray-500">Add events to your favorites by clicking the heart icon on any event.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map(ev => (
            <EventCard
              key={ev.id}
              ev={ev}
              onOpen={() => {
                nav(`/event/${ev.id}`, { state: { from: "favorites" } });
              }}
              onFavorite={remove}
              isFavorite
              deleteMode
            />
          ))}
        </div>
      )}
    </div>
  );
}
