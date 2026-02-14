# Multi-stage build: build frontend, run backend

# 1) Build the frontend
FROM node:20-alpine AS frontend
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci --no-audit --no-fund
COPY frontend ./
# Build-time env for Vite (passed via --build-arg)
ARG VITE_GOOGLE_GEOCODE_KEY
ARG VITE_IPINFO_TOKEN
ENV VITE_GOOGLE_GEOCODE_KEY=$VITE_GOOGLE_GEOCODE_KEY
ENV VITE_IPINFO_TOKEN=$VITE_IPINFO_TOKEN
RUN npm run build

# 2) Install backend and serve both APIs and static files
FROM node:20-alpine AS runner
ENV NODE_ENV=production
WORKDIR /app/backend

# Install backend dependencies
COPY backend/package*.json ./
RUN npm ci --omit=dev --no-audit --no-fund

# Copy backend source
COPY backend ./

# Copy built frontend into expected path for static serving
COPY --from=frontend /app/frontend/dist /app/frontend/dist

# Cloud Run will set PORT; Express reads it
ENV PORT=8080
EXPOSE 8080

CMD ["node", "index.js"]
