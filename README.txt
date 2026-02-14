Events Around - Event Search Application
==========================================

CSCI 571 - Assignment 3
Student: Tarun Satish Bagewadi
USC ID: 1270394772

==========================================
HOW TO RUN LOCALLY
==========================================

PREREQUISITES:
- Node.js (v20 or higher)
- npm (comes with Node.js)

STEP 1: Backend Setup
------------------------------
1. Navigate to backend folder:
   cd backend

2. Install dependencies:
   npm install

3. Create a .env file in backend/ folder with your API keys:
   PORT=8080
   MONGODB_URI=your_mongodb_connection_string
   TICKETMASTER_API_KEY=your_ticketmaster_key
   SPOTIFY_CLIENT_ID=your_spotify_client_id
   SPOTIFY_CLIENT_SECRET=your_spotify_client_secret

4. Start the backend:
   npm run dev

   Backend runs at http://localhost:8080


STEP 2: Frontend Setup
------------------------------
1. Open a NEW terminal and navigate to frontend folder:
   cd frontend

2. Install dependencies:
   npm install

3. Create a .env.local file in frontend/ folder:
   VITE_API_URL=http://localhost:8080
   VITE_GOOGLE_GEOCODE_KEY=your_google_geocode_key
   VITE_IPINFO_TOKEN=your_ipinfo_token

4. Start the frontend:
   npm run dev

   Frontend runs at http://localhost:5173


STEP 3: Access Application
------------------------------
Open your browser and visit:
http://localhost:5173


==========================================
NOTES
==========================================

- Keep both backend and frontend terminals running
- Backend must be running on port 8080 before starting frontend
- Frontend automatically proxies API requests to backend
- MongoDB connection is optional; app works without it but favorites won't persist