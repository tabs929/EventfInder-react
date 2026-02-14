import express from "express";
import dotenv from "dotenv";
import fetch from "node-fetch";
import geohash from "ngeohash";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

import { connectMongo } from "./mongo.js";
import eventsRoutes from "./routes/events.js";
import favoritesRoutes from "./routes/favorites.js";
import spotifyRoutes from "./routes/spotify.js";

dotenv.config();
const app = express();
app.use(express.json());

let mongoReady = false;
try {
	await connectMongo(process.env.MONGODB_URI);
	mongoReady = true;
} catch (err) {
	console.error("⚠️  MongoDB connection failed:", err?.message || err);
	console.error("Continuing without database. Favorites API will be unavailable.");
}

function ensureDB(_req, res, next) {
	if (!mongoReady) return res.status(503).json({ error: "db_unavailable" });
	next();
}

app.use("/api", eventsRoutes);
app.use("/api/favorites", ensureDB, favoritesRoutes);
app.use("/api/spotify", spotifyRoutes);

// Health check for Cloud Run
app.get("/health", (_req, res) => {
	res.status(200).json({ status: "ok" });
});

// Determine if we should serve the built frontend (for Cloud Run single-service deploys)
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distPath = path.resolve(__dirname, "../frontend/dist");
const serveFrontend = fs.existsSync(distPath);

// API index page (moved to /__info when serving frontend)
const renderApiIndex = (_req, res) => {
	const host = process.env.HOST || `http://localhost:${process.env.PORT || 8080}`;
	const sampleLat = 34.0224;
	const sampleLng = -118.2851;
	const sampleKeyword = "usc";
	const suggestUrl = `${host}/api/suggest?keyword=${encodeURIComponent(sampleKeyword)}`;
	const eventsUrl = `${host}/api/events?keyword=${encodeURIComponent(sampleKeyword)}&radius=10&unit=miles&latlong=${sampleLat},${sampleLng}`;
	const artistUrl = `${host}/api/spotify/artist?q=${encodeURIComponent("Taylor Swift")}`;
	const sampleJsonUrl = `${host}/api/sample`;
	res.type("html").send(`<!doctype html>
	<html>
		<head>
			<meta charset="utf-8" />
			<meta name="viewport" content="width=device-width, initial-scale=1" />
			<title>Events Backend - API Index</title>
			<style>
				body{font-family: system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif; padding:24px; color:#111}
				table{border-collapse:collapse; width:100%; max-width:1000px}
				th,td{border:1px solid #e5e7eb; padding:8px 10px; text-align:left}
				th{background:#f9fafb}
				code{background:#f3f4f6; padding:2px 4px; border-radius:4px}
				a{color:#0ea5e9; text-decoration:none}
				a:hover{text-decoration:underline}
			</style>
		</head>
		<body>
			<h1>Events Backend - API Index</h1>
			<p>This page lists helpful links to test the backend APIs. Click any link to see the JSON response.</p>
			<table>
				<thead>
					<tr>
						<th>Endpoint</th>
						<th>Description</th>
						<th>Link</th>
					</tr>
				</thead>
				<tbody>
					<tr>
						<td><code>GET /api/suggest</code></td>
						<td>Ticketmaster keyword autocomplete</td>
						<td><a href="${suggestUrl}" target="_blank" rel="noreferrer">Open</a></td>
					</tr>
					<tr>
						<td><code>GET /api/events</code></td>
						<td>Search events near USC with keyword "${sampleKeyword}" (lat/long converted to geoPoint by server)</td>
						<td><a href="${eventsUrl}" target="_blank" rel="noreferrer">Open</a></td>
					</tr>
					<tr>
						<td><code>GET /api/spotify/artist</code></td>
						<td>Spotify artist search for Taylor Swift</td>
						<td><a href="${artistUrl}" target="_blank" rel="noreferrer">Open</a></td>
					</tr>
					<tr>
						<td><code>GET /api/favorites</code></td>
						<td>List favorite events (requires DB)</td>
						<td><a href="${host}/api/favorites" target="_blank" rel="noreferrer">Open</a></td>
					</tr>
					<tr>
						<td><code>GET /api/sample</code></td>
						<td>Sample events JSON (dummy 'concert' search near USC)</td>
						<td><a href="${sampleJsonUrl}" target="_blank" rel="noreferrer">Open</a></td>
					</tr>
				</tbody>
			</table>
		</body>
	</html>`);
};

if (serveFrontend) {
  // Serve the built frontend and SPA fallback
  app.use(express.static(distPath));
  app.get("/__info", renderApiIndex);
  // SPA fallback for all non-API routes
  app.use((req, res, next) => {
    if (req.path.startsWith("/api") || req.path === "/__info") return next();
    res.sendFile(path.join(distPath, "index.html"));
  });
} else {
  // In dev or when frontend build is missing, show API index at root
  app.get("/", renderApiIndex);
}

app.get("/api/sample", async (_req, res) => {
	try {
		const sampleLat = 34.0224;
		const sampleLng = -118.2851;
		const qp = geohash.encode(sampleLat, sampleLng, 7);

		const params = new URLSearchParams({
			apikey: process.env.TICKETMASTER_API_KEY,
			keyword: "concert",
			segmentId: "KZFzniwnSyZfZ7v7nJ", // Music
			radius: "10",
			unit: "miles",
			size: "20",
			sort: "date,asc",
			geoPoint: qp,
		});

		const r = await fetch(`https://app.ticketmaster.com/discovery/v2/events.json?${params}`);
		const data = await r.json();

		res.status(r.status).json({
			query: {
				keyword: "concert",
				segmentId: "KZFzniwnSyZfZ7v7nJ",
				radius: 10,
				unit: "miles",
				latlong: `${sampleLat},${sampleLng}`,
				geoPoint: qp,
				size: 20,
				sort: "date,asc",
			},
			results: data,
		});
	} catch (e) {
		res.status(500).json({ error: "sample_failed", detail: String(e) });
	}
});

const PORT = process.env.PORT || 8080;
const HOST = process.env.NODE_ENV === 'production' ? '0.0.0.0' : 'localhost';
app.listen(PORT, HOST, () => console.log(`🚀 Backend running at http://${HOST}:${PORT}`));
