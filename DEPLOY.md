# Deploying to Google Cloud Run

This project is set up to deploy both the frontend (Vite React) and backend (Express) as a single Cloud Run service using a Docker image.

## Prerequisites

- Google Cloud project selected and billing enabled
- Roles: Cloud Run Admin, Cloud Build Editor, Artifact Registry Reader (or Owner) for simplicity
- gcloud CLI installed and authenticated

Enable required APIs:

```bash
gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com secretmanager.googleapis.com
```

## Option A: Quick local build & deploy

1) Build the image (pass Vite build-time vars for the frontend):

```bash
docker build \
  --build-arg VITE_GOOGLE_GEOCODE_KEY=your_google_key \
  --build-arg VITE_IPINFO_TOKEN=your_ipinfo_token \
  -t gcr.io/PROJECT_ID/events-app:latest .
```

2) Push the image:

```bash
gcloud auth configure-docker
docker push gcr.io/PROJECT_ID/events-app:latest
```

3) Deploy to Cloud Run (set backend runtime env vars):

```bash
gcloud run deploy events-app \
  --image gcr.io/PROJECT_ID/events-app:latest \
  --platform managed \
  --region us-west1 \
  --allow-unauthenticated \
  --port 8080 \
  --set-env-vars TICKETMASTER_API_KEY=***,SPOTIFY_CLIENT_ID=***,SPOTIFY_CLIENT_SECRET=***,MONGODB_URI=
```

Open:
- App: https://YOUR_SERVICE_URL/
- Health: https://YOUR_SERVICE_URL/health
- API info: https://YOUR_SERVICE_URL/__info

## Option B: Cloud Build (one command)

Submit a build that compiles the frontend and deploys automatically:

```bash
gcloud builds submit \
  --config cloudbuild.yaml \
  --substitutions _SERVICE=events-app,_REGION=us-west1,_VITE_GOOGLE_GEOCODE_KEY=your_google_key,_VITE_IPINFO_TOKEN=your_ipinfo_token,_TICKETMASTER_API_KEY=***,_SPOTIFY_CLIENT_ID=***,_SPOTIFY_CLIENT_SECRET=***,_MONGODB_URI=
```

This will:
- Build the Docker image with Vite build args
- Push the image to gcr.io
- Deploy to Cloud Run with the backend env vars

## Notes

- PORT is set by Cloud Run; Express is configured to use it and bind on 0.0.0.0.
- Frontend fetches use relative paths like `/api/...`, so same-origin works in production.
- Vite vars (`VITE_GOOGLE_GEOCODE_KEY`, `VITE_IPINFO_TOKEN`) are build-time and will be embedded in the static assets. Restrict these keys in Google Cloud (HTTP referrer or IPs) if needed.
- If you don't want to expose frontend keys, move those API calls behind the backend and remove the Vite vars from the build.
- MongoDB is optional; if not set, favorites endpoints return 503 (the app continues to work otherwise).
- The API index is at `/__info` in production so it doesn’t clash with the SPA at `/`.
