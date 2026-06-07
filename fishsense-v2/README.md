# 🎣 FishSense AI v2.0
### India's Intelligent Fishing Assistant

**Location-based intelligent fishing decision system — removes ALL guesswork**

---

## 🚀 What This App Does

When you open FishSense AI:

1. **Detects your GPS location automatically**
2. **Queries OpenStreetMap** — finds EVERY river, lake, pond, stream, canal, reservoir near you (even tiny village water bodies)
3. **You tap any water body** → get:
   - Which fish are there RIGHT NOW (based on season, temperature, time of day)
   - Exact bait to use + hook size + line weight
   - Where in the water (top / mid / bottom)
   - Best time to fish today
   - Google Maps link + directions
4. **Water Quality Analyzer** — describe what you see → get updated predictions
5. **Community spots** — spots added by other fishermen appear on top

---

## 📁 Project Structure

```
fishsense-v2/
├── backend/                    # Node.js + Express API
│   ├── server.js               # Main server
│   ├── controllers/
│   │   ├── locationController.js   # Overpass API water body detection
│   │   ├── fishController.js       # AI fish prediction engine
│   │   ├── weatherController.js    # Open-Meteo weather
│   │   ├── authController.js       # Login / Register
│   │   └── dataControllers.js      # Spots, Catches, Community
│   ├── routes/                 # All API routes
│   ├── middleware/auth.js      # JWT middleware
│   ├── config/db.js            # Supabase connection
│   └── .env.example
│
├── frontend/                   # React.js app
│   ├── src/
│   │   ├── App.jsx             # Router
│   │   ├── pages/
│   │   │   ├── HomePage.jsx    # Landing page
│   │   │   ├── MapPage.jsx     # 🗺️ CORE — Location + water bodies
│   │   │   ├── SpotPage.jsx    # 🧠 CORE — Full fishing intelligence
│   │   │   ├── WaterAnalyzer.jsx  # 🌊 Water quality analyzer
│   │   │   ├── SpeciesPage.jsx    # Fish species database
│   │   │   ├── DashboardPage.jsx  # User stats
│   │   │   ├── JournalPage.jsx    # Catch log
│   │   │   └── CommunityPage.jsx  # Social feed
│   │   ├── services/api.js     # All API calls
│   │   ├── components/UI/Navbar.jsx
│   │   └── styles/global.css   # Complete design system
│   └── package.json
│
├── ai-engine/
│   └── fishIntelligence.js     # 🧠 Fish prediction + bait engine
│
└── database/
    └── schema.sql              # Complete Supabase schema + 15 spots
```

---

## ⚡ SETUP — Step by Step

### Prerequisites
- Node.js v18+ installed
- VS Code installed
- Git installed

---

### STEP 1 — Extract & Open Project

```bash
# Extract the ZIP
# Open VS Code in the fishsense-v2 folder
code fishsense-v2
```

---

### STEP 2 — Setup Supabase (Free Database)

1. Go to **https://supabase.com** → Sign up with GitHub (free)
2. Click **New Project**
   - Name: `fishsense-v2`
   - Password: (save it!)
   - Region: **Southeast Asia (Singapore)**
3. Wait ~2 minutes for project to initialize
4. Click **SQL Editor** in left sidebar → **New Query**
5. Open `database/schema.sql` from this project
6. **Select All (Ctrl+A)** → **Copy (Ctrl+C)**
7. Paste into Supabase SQL Editor → Click **▶ Run**
8. You should see: *Success*

**Get your credentials:**
- Go to **Settings → API**
- Copy `Project URL` → `SUPABASE_URL`
- Copy `anon public` key → `SUPABASE_ANON_KEY`
- Copy `service_role` key → `SUPABASE_SERVICE_KEY`

---

### STEP 3 — Backend Setup

Open VS Code terminal (`Ctrl + ~`):

```bash
cd backend
npm install
```

Create your `.env` file:
```bash
# Windows
copy .env.example .env

# Mac/Linux
cp .env.example .env
```

Open `.env` and fill in:
```env
PORT=5000
SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
SUPABASE_ANON_KEY=eyJhbGc...
SUPABASE_SERVICE_KEY=eyJhbGc...
JWT_SECRET=fishsense_my_secret_key_2024
CLOUDINARY_CLOUD_NAME=optional
CLOUDINARY_API_KEY=optional
CLOUDINARY_API_SECRET=optional
```

Start backend:
```bash
npm run dev
```

✅ You should see: `🚀 FishSense AI running on port 5000`

Test it: Open `http://localhost:5000` → Should show JSON:
```json
{ "status": "ok", "app": "FishSense AI v2.0" }
```

---

### STEP 4 — Frontend Setup

Open a **new terminal** (click `+` in VS Code terminal):

```bash
cd frontend
npm install
```

Create frontend `.env`:
```bash
# Windows
copy .env.example .env

# Mac/Linux
cp .env.example .env
```

Fill in:
```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
REACT_APP_SUPABASE_ANON_KEY=eyJhbGc...
```

Start frontend:
```bash
npm start
```

✅ Browser opens at `http://localhost:3000` — App is running!

---

### STEP 5 — Test The App

1. **Open** `http://localhost:3000`
2. **Click** "📍 Find Spots Near Me" on homepage
3. **Allow** location access in browser popup
4. Watch it **detect your location** and load ALL nearby water bodies
5. **Click any water body pin** on the map
6. See the **Full Fishing Guide** with fish predictions, bait, timing

---

## 🌐 Deploy for Free

### Frontend → Vercel

```bash
npm install -g vercel
cd frontend
npm run build
vercel --prod
```

Done! Live at `https://fishsense-v2.vercel.app`

### Backend → Render

1. Push code to GitHub
2. Go to **render.com** → New Web Service
3. Connect GitHub repo
4. Root Directory: `backend`
5. Build: `npm install`
6. Start: `node server.js`
7. Add all env variables from `.env`

Update frontend `.env`:
```env
REACT_APP_API_URL=https://your-backend.onrender.com/api
```

---

## 📡 API Endpoints

### Location
```
GET /api/location/water-bodies?lat=19.07&lng=72.87&radius=5000
GET /api/location/spot-details?lat=19.07&lng=72.87&water_type=river&name=Ulhas
```

### Fish Intelligence (CORE)
```
POST /api/fish/predict
Body: { water_type, water_condition, temperature, hour, month, region, depth }

GET  /api/fish/bait?species=Rohu
GET  /api/fish/species
POST /api/fish/analyze-water
Body: { color, turbidity, smell, foam, flow, surroundings, water_type, temperature }
```

### Weather
```
GET /api/weather?lat=19.07&lng=72.87
```

### Community
```
GET  /api/spots?water_type=river
GET  /api/spots/nearby?lat=19.07&lng=72.87&radius=50
POST /api/spots          (auth required)
GET  /api/community/feed
GET  /api/community/leaderboard
POST /api/catches        (auth required)
GET  /api/catches/stats  (auth required)
```

---

## 🧠 How Fish Prediction Works

The AI engine (`ai-engine/fishIntelligence.js`) uses:

```
INPUTS:
  Water Type     → river / pond / lake / sea / estuary
  Water Condition → clear / muddy / green_algae / low_oxygen / polluted
  Temperature    → from Open-Meteo weather API (auto)
  Hour           → current time (auto)
  Month          → current month → determines season (auto)
  Region         → user's state (for region-specific fish)
  Depth          → shallow / mid / deep

PROCESSING:
  For each fish species:
    1. Check water type compatibility
    2. Check seasonal availability
    3. Check temperature range
    4. Check water condition tolerance
    5. Score time of day against peak hours
    6. Regional availability check
    7. Calculate probability 0–100%

OUTPUT:
  Top 6 fish sorted by probability
  Each with: probability%, layer, best bait, technique, tip
```

---

## 🔑 Environment Variables Reference

### Backend (.env)
| Variable | Required | Description |
|----------|----------|-------------|
| `PORT` | No | Default: 5000 |
| `SUPABASE_URL` | ✅ Yes | From Supabase Settings → API |
| `SUPABASE_ANON_KEY` | ✅ Yes | From Supabase Settings → API |
| `SUPABASE_SERVICE_KEY` | ✅ Yes | From Supabase Settings → API |
| `JWT_SECRET` | ✅ Yes | Any random string |
| `CLOUDINARY_*` | No | Only if using photo upload |

### Frontend (.env)
| Variable | Required | Description |
|----------|----------|-------------|
| `REACT_APP_API_URL` | ✅ Yes | Backend URL |
| `REACT_APP_SUPABASE_URL` | No | Direct DB access |
| `REACT_APP_SUPABASE_ANON_KEY` | No | Direct DB access |

---

## ❓ Troubleshooting

**"Cannot find module" errors**
```bash
cd backend && npm install
cd ../frontend && npm install
```

**Location not working**
- Use Chrome or Firefox
- Must be on HTTPS in production (Vercel/Render handle this)
- In development, `localhost` works fine

**No water bodies showing**
- Check internet connection (Overpass API requires internet)
- Try increasing radius slider
- The Overpass API can take 10–20 seconds sometimes

**Backend not connecting to Supabase**
- Double-check `.env` values — no extra spaces
- Make sure you ran `schema.sql` in Supabase

**Fish predictions empty**
- Check backend console for errors
- Verify Supabase is connected: `http://localhost:5000`

---

## 🎯 Core User Flow

```
Open App
   ↓
MapPage loads → navigator.geolocation.getCurrentPosition()
   ↓
Gets GPS coordinates (19.07, 72.87)
   ↓
Backend: GET /api/location/water-bodies?lat=19.07&lng=72.87&radius=5000
   ↓
Backend queries Overpass API (OpenStreetMap)
   ↓
Returns: rivers, lakes, ponds, streams, canals, reservoirs near user
   ↓
Frontend renders pins on Leaflet map
   ↓
User taps a water body → navigate to /spot
   ↓
SpotPage: POST /api/fish/predict with water conditions
   ↓
Fish Intelligence Engine calculates probabilities
   ↓
Returns: fish list + baits + techniques + timing
   ↓
User sees actionable fishing guide
```

---

Built with ❤️ for Indian fishermen — from Kashmir to Kanyakumari 🇮🇳🎣
