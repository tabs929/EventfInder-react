import express from "express";
import fetch from "node-fetch";
import geohash from "ngeohash";
const router = express.Router();

router.get("/suggest", async (req, res) => {
  try {
    const { keyword = "" } = req.query;
    const url = `https://app.ticketmaster.com/discovery/v2/suggest?apikey=${process.env.TICKETMASTER_API_KEY}&keyword=${encodeURIComponent(keyword)}`;
    const r = await fetch(url);
    res.status(r.status).json(await r.json());
  } catch (e) { res.status(500).json({ error: "suggest_failed", detail: String(e) }); }
});

router.get("/events", async (req, res) => {
  try {
    const params = new URLSearchParams({
      apikey: process.env.TICKETMASTER_API_KEY,
      keyword: req.query.keyword || "",
      segmentId: req.query.segmentId || "",
      radius: req.query.radius || "10",
      unit: req.query.unit || "miles",
      size: "20",
      sort: "date,asc"
    });

    const qp = (req.query.geoPoint || "").toString();
    const ll = (req.query.latlong || "").toString();
    if (ll) {
      const [latStr, lngStr] = ll.split(",");
      const lat = parseFloat(latStr);
      const lng = parseFloat(lngStr);
      if (Number.isFinite(lat) && Number.isFinite(lng)) {
        const gp = geohash.encode(lat, lng, 7);
        params.set("geoPoint", gp);
      } else if (qp) {
        params.set("geoPoint", qp);
      }
    } else if (qp) {
      params.set("geoPoint", qp);
    }

    const r = await fetch(`https://app.ticketmaster.com/discovery/v2/events.json?${params}`);
    res.status(r.status).json(await r.json());
  } catch (e) {
    res.status(500).json({ error: "events_failed", detail: String(e) });
  }
});


router.get("/event/:id", async (req, res) => {
  try {
    const r = await fetch(`https://app.ticketmaster.com/discovery/v2/events/${req.params.id}.json?apikey=${process.env.TICKETMASTER_API_KEY}`);
    res.status(r.status).json(await r.json());
  } catch (e) { res.status(500).json({ error: "event_failed", detail: String(e) }); }
});

export default router;
