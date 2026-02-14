// backend/routes/spotify.js
import express from "express";
import fetch from "node-fetch";

const router = express.Router();
let cache = { token: "", exp: 0 };

async function getToken() {
  const now = Date.now();
  if (cache.token && now < cache.exp) return cache.token;

  const basic = Buffer.from(
    `${process.env.SPOTIFY_CLIENT_ID}:${process.env.SPOTIFY_CLIENT_SECRET}`
  ).toString("base64");

  const res = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });

  const data = await res.json();

  if (!data.access_token) {
    console.error("Spotify token fetch failed:", data);
    throw new Error("Spotify authentication failed");
  }

  cache = {
    token: data.access_token,
    exp: now + (data.expires_in - 60) * 1000, // refresh 1 min early
  };
  return cache.token;
}

router.get("/artist", async (req, res) => {
  try {
    const { q = "" } = req.query;
    if (!q) return res.status(400).json({ error: "Missing query q" });
    const token = await getToken();
    const r = await fetch(
      `https://api.spotify.com/v1/search?type=artist&limit=1&q=${encodeURIComponent(q)}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    res.status(r.status).json(await r.json());
  } catch (e) {
    console.error("Spotify artist error:", e);
    res.status(500).json({ error: "spotify_artist_failed" });
  }
});

router.get("/albums/:artistId", async (req, res) => {
  try {
    const token = await getToken();
    const r = await fetch(
      `https://api.spotify.com/v1/artists/${req.params.artistId}/albums?include_groups=album&limit=6`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    res.status(r.status).json(await r.json());
  } catch (e) {
    console.error("Spotify albums error:", e);
    res.status(500).json({ error: "spotify_albums_failed" });
  }
});

export default router;