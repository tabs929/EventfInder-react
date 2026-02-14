import { useEffect, useState } from "react";

export default function useFavorites() {
  const [favs, setFavs] = useState(new Set());

  useEffect(() => {
    (async () => {
      try {
        const r = await fetch("/api/favorites");
        const data = await r.json();
        setFavs(new Set(data.map((d) => d.eventId)));
      } catch {/* ignore */}
    })();
  }, []);

  const add = async (ev) => {
    await fetch("/api/favorites", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        eventId: ev.id, name: ev.name, date: ev.dateText,
        venue: ev.venue, image: ev.image, segment: ev.segment
      })
    });
    setFavs((s) => {
      const n = new Set(s);
      n.add(ev.id);
      return n;
    });
  };

  const remove = async (id) => {
    await fetch(`/api/favorites/${id}`, { method: "DELETE" });
    setFavs((s) => {
      const n = new Set(s);
      n.delete(id);
      return n;
    });
  };

  const toggle = async (ev) => {
    if (favs.has(ev.id)) {
      await remove(ev.id);
    } else {
      await add(ev);
    }
  };

  return { favs, add, remove, toggle, isFav: (id) => favs.has(id) };
}
