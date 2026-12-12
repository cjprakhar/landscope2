# LandScope – Smart Locality Comparison Platform

LandScope is a full-stack MERN web app for comparing residential localities before you buy or rent. Users can search Bengaluru localities, see six parameters for each one (air quality, waterlogging, safety, property prices, connectivity and green spaces), compare any two side by side, view them on a map and save favourites. Admins manage the locality data.

> **Sample data disclaimer.** Every statistic in the seed data (AQI, waterlogging, safety, prices, rent, connectivity, parks, green cover) is **illustrative sample data, not live or official measurements**. Coordinates are approximate. LandScope scores are comparative demo indicators based on the available dataset. They are not official safety, environmental or property valuations.

---

## 1. Objectives

- Give home-seekers one consistent view of the things listings leave out: air, flooding, safety, price, transport and greenery.
- Make trade-offs visible with a transparent, reproducible score instead of a black-box ranking.
- Show a clean, secure MERN architecture: REST API, JWT auth, role-based access and a cloud database (MongoDB Atlas).

## 2. Features

| Area | What it does |
|---|---|
| **Landing page** | Photo-led hero ("Find a place that feels right.") with API-backed search, quick insights and featured localities from the API, the six parameters, how it works, a comparison showcase built from real scores, call to action, footer |
| **Auth** | Register (validation, strong password, duplicate check, bcrypt hash, always `USER` role), login with JWT (7-day expiry), persistent session, automatic logout when the token expires |
| **Dashboard** | Five summary stats computed from API data (total, average safety, lowest AQI, most affordable, best overall), an overall-score chart, and locality cards with search, 5 filters and 5 sort options |
| **Locality details** (`/localities/:slug`) | Six parameter cards, a score-breakdown chart, an overall-performance chart, a green-cover chart and a Leaflet map |
| **Compare** (`/compare`) | Two searchable dropdowns with photos (Locality A / B), 13 side-by-side metrics with "Better" highlights, a written conclusion generated only from the API's per-metric winners (no universal winner), grouped bar and radar charts. The URL can be shared (`?first=whitefield&second=jayanagar`) |
| **Map** (`/localities`) | All localities on an OpenStreetMap / Leaflet map, with score-coloured markers, popups with stats and a details link, and a filterable side list |
| **Favourites** | Add or remove from any card or page. Saved in MongoDB with a unique (user, locality) index and private to each user |
| **Admin panel** | Overview / Locality Management / User Management / Logout sections; stats (users, localities, favourites, most-saved); a searchable locality table with photos (card layout on phones); an 8-section add/edit form with full validation (AQI category derived automatically), delete with confirmation and cascade of favourites, and a users list |
| **Navigation** | Sticky top bar (Explore, Compare, Map, Admin for admins), search overlay, saved-count badge, account menu; hamburger menu on phones |
| **Security** | Helmet, CORS allow-list, rate limiting (auth: 20 requests / 15 min), whitelisted input fields, escaped regex search, `select:false` passwords, admin checks on every admin API, no public admin creation |

## 3. Technology

- **Frontend:** React 19, Vite, Tailwind CSS 3, React Router 7, Axios, Lucide React, Recharts, Leaflet + React Leaflet 5
- **Backend:** Node.js (≥ 20), Express 5, Mongoose 9, jsonwebtoken, bcryptjs, dotenv, cors, helmet, express-rate-limit
- **Database:** MongoDB Atlas
- **Hosting:** Render (backend web service). The frontend is ready for a Render Static Site or Vercel.
- **Dev/test only:** nodemon, mongodb-memory-server (used **only** by `npm test`, so tests never touch your Atlas data)

## 4. Architecture

```
React (Vite) SPA ──Axios + Bearer JWT──▶ Express REST API ──Mongoose──▶ MongoDB Atlas
  AuthContext / FavoritesContext            routes → middleware (protect, adminOnly)
  services/api.js (single client)             → controllers → models
                                            utils/localityScoring.js  ◀── single source of every score
```

**Scoring is computed once, on the server.** `backend/utils/localityScoring.js` attaches `scores` to every locality the API returns. The dashboard, details and compare pages only display those values, so they can never disagree. `frontend/src/utils/scoring.js` holds display helpers (labels, colours, the formula text).

| Component | Weight | Formula (0–100) |
|---|---|---|
| Air quality | 20% | `max(0, 100 − min(AQI, 500) / 5)` |
| Waterlogging | 15% | LOW 90 · MODERATE 60 · HIGH 30 |
| Safety | 20% | safety score as given |
| Affordability | 15% | min–max of ₹/sq. ft. across the whole dataset, cheaper = higher (50 if all prices are equal) |
| Connectivity | 15% | connectivity score as given |
| Green spaces | 15% | `0.6 × min(100, parks × 5) + 0.4 × green cover %` |

The overall score is the weighted sum, rounded to the nearest whole number.

## 5. Folder structure

```
LandScope/
├── backend/
│   ├── app.js                 Express app (middleware, routes, health)
│   ├── server.js              Connects to Atlas, then listens on 0.0.0.0:$PORT
│   ├── config/db.js           Mongoose connection (Atlas only, no local fallback)
│   ├── models/                User, Locality, Favorite
│   ├── controllers/           auth, locality, favorite, admin
│   ├── routes/                authRoutes, localityRoutes, favoriteRoutes, adminRoutes
│   ├── middleware/            authMiddleware (protect), adminMiddleware, errorMiddleware
│   ├── utils/                 generateToken, localityScoring, httpError
│   ├── scripts/               seedLocalities, createAdmin, localityData (sample data)
│   ├── tests/api.test.js      End-to-end API tests (node:test)
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/        common, layout, locality, dashboard, charts, map
│   │   ├── pages/             Landing, Login, Register, Dashboard, Explore, LocalityDetails,
│   │   │                      Compare, Favorites, Profile, AdminDashboard, NotFound
│   │   ├── context/           AuthContext, FavoritesContext
│   │   ├── hooks/useAsync.js
│   │   ├── services/api.js    Single Axios client + service functions
│   │   └── utils/             scoring.js, format.js
│   ├── public/_redirects      SPA fallback for Render static sites
│   ├── vercel.json            SPA fallback for Vercel
│   └── .env.example
├── render.yaml                Optional Render Blueprint
├── package.json               Convenience root scripts
└── README.md
```

## 6. MongoDB Atlas setup

1. Create a free account at <https://cloud.mongodb.com> and create a **free (M0) cluster**.
2. **Database Access** → *Add New Database User*. Use password authentication, generate a strong password and give it *Read and write to any database*.
3. **Network Access** → *Add IP Address*:
   - For local development, add your current IP (*Add Current IP Address*).
   - For Render, see [section 11](#11-deploy-the-backend-on-render).
4. **Database** → *Connect* → *Drivers* → copy the connection string. It looks like:
   `mongodb+srv://<user>:<password>@<cluster>.xxxxx.mongodb.net/?retryWrites=true&w=majority`
5. Put your password in it and add a database name before the `?`:
   `mongodb+srv://landscope_app:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/landscope?retryWrites=true&w=majority`
   If the password contains special characters (`@ : / ? # [ ] %`), URL-encode them.

The app **only** connects through `MONGODB_URI` and never falls back to a local database. If the variable is missing or wrong, the server prints a clear error and exits.

## 7. Environment variables

**`backend/.env`** (copy from `backend/.env.example`; never commit it):

| Variable | Example | Notes |
|---|---|---|
| `PORT` | `5000` | Render sets this automatically |
| `NODE_ENV` | `development` / `production` | Hides internal error details in production |
| `MONGODB_URI` | `mongodb+srv://…/landscope?…` | Your Atlas connection string |
| `JWT_SECRET` | 96 random hex characters | **At least 32 characters**, or the server refuses to start |
| `JWT_EXPIRES_IN` | `7d` | Optional |
| `CLIENT_URL` | `http://localhost:5173` | CORS allow-list. Separate several origins with commas |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | | Only used by `npm run create-admin`. Remove them afterwards |

Generate a JWT secret:

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

**`frontend/.env`** (copy from `frontend/.env.example`):

| Variable | Example |
|---|---|
| `VITE_API_URL` | `http://localhost:5000/api` (local) or `https://landscope2.onrender.com/api` (production) |

## 8. Run locally (Windows PowerShell)

Backend (terminal 1):

```powershell
cd "E:\college projects\react project\LandScope\backend"
npm install
Copy-Item .env.example .env
notepad .env          # paste MONGODB_URI and JWT_SECRET
npm run seed          # load the 10 sample Bengaluru localities into Atlas
npm run dev           # http://localhost:5000/api/health
```

Frontend (terminal 2):

```powershell
cd "E:\college projects\react project\LandScope\frontend"
npm install
Copy-Item .env.example .env
npm run dev           # http://localhost:5173
```

Other commands:

```powershell
# backend
npm test              # 10 end-to-end API tests (in-memory DB, Atlas untouched)
npm run check         # syntax check
npm start             # production start
# frontend
npm run build         # production build to frontend/dist
npm run preview       # serve the production build locally
```

## 9. Seed the database

```powershell
cd "E:\college projects\react project\LandScope\backend"
npm run seed
```

The script **upserts** the localities Whitefield, Electronic City, Marathahalli, Sarjapur Road, HSR Layout, Indiranagar, Koramangala, Hebbal, Yelahanka and Jayanagar, matched on `(slug, city)`. You can run it again safely: it never deletes the collection or creates duplicates, but it does reset those 10 records to the sample values. Every record is flagged `isSampleData: true` with the note *"Illustrative sample data – not live or official measurements."*

## 10. Create an admin account

There is no public way to become an admin, and registration always creates a `USER`.

```powershell
cd "E:\college projects\react project\LandScope\backend"
$env:ADMIN_NAME="Your Name"
$env:ADMIN_EMAIL="you@example.com"
$env:ADMIN_PASSWORD="ChooseAStrongPassw0rd"   # ≥10 chars, upper + lower case + number
npm run create-admin
Remove-Item Env:ADMIN_PASSWORD
```

(You can put the three values in `backend/.env` instead and delete them afterwards.) If the email already exists, that account is promoted to `ADMIN` and its password is reset. The script never prints the password. Log out and back in to see the **Admin Panel** in the sidebar.

## 11. Deploy the backend on Render

1. Push the repository to GitHub (`.env` files are git-ignored, so check that `git status` doesn't list them).
2. In Render, choose **New → Web Service** and connect the repo.
   - **Root Directory:** `backend`
   - **Runtime:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
3. **Environment variables:**
   - `NODE_ENV` = `production`
   - `MONGODB_URI` = your Atlas connection string
   - `JWT_SECRET` = a new long random secret (don't reuse your local one)
   - `CLIENT_URL` = your deployed frontend origin, e.g. `https://landscope-web.onrender.com` (comma-separate several, including `http://localhost:5173` if you still develop locally against it)
4. Deploy, then open `https://<service>.onrender.com/api/health`. It should report `"database": "connected"`.
5. Seed and create the admin from your own machine. The scripts use whatever `MONGODB_URI` is in your local `.env`, so point it at the production cluster.

**Atlas Network Access for Render.** Render services connect from a fixed set of **outbound IP addresses per region**. Find them on your service page (*Connect → Outbound*), and add each range to Atlas **Network Access**. This is the narrowest practical allowlist.
If you can't use those, a temporary `0.0.0.0/0` ("allow access from anywhere") entry works. Be aware that it lets **any IP** attempt to connect, so your database user's password becomes the only protection. Use a long random password, a user scoped to this app only, and replace the rule with Render's ranges as soon as you can.

Alternatively, use the included **`render.yaml`** (*New → Blueprint*). It creates the API and static site and asks you for the secrets.

> Free Render instances sleep when idle. The first request after a pause can take 30–60 s, and the frontend shows a "server is waking up" message if it times out.

## 12. Deploy the frontend

**Render Static Site:** Root Directory `frontend`, Build Command `npm install && npm run build`, Publish Directory `dist`, env `VITE_API_URL=https://<api-service>.onrender.com/api`. `public/_redirects` handles client-side routes. If routes 404, also add a rewrite rule `/*` → `/index.html`.

**Vercel:** import the repo, set Root Directory `frontend` (framework is detected as Vite), add `VITE_API_URL`, deploy. `vercel.json` handles SPA routes.

After deploying, set the backend's `CLIENT_URL` to the exact frontend origin (no trailing slash) and redeploy the API.

## 13. API reference

All responses are JSON: `{ success, ... }` on success and `{ success: false, message, details? }` on error.

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/health` | Public | API status, environment, DB connection state |
| POST | `/api/auth/register` | Public (rate-limited) | `{ name, email, password, confirmPassword }` → `{ token, user }` |
| POST | `/api/auth/login` | Public (rate-limited) | `{ email, password }` → `{ token, user }` |
| GET | `/api/auth/me` | User | Current user |
| GET | `/api/localities?q=&city=&sort=` | Public | All localities with `scores`. `sort` = `overall`, `price`, `safety`, `aqi` or `name` |
| GET | `/api/localities/search?q=white` | Public | Name search (max 20) |
| GET | `/api/localities/compare?first=&second=` | Public | Two localities (id or slug) and a per-metric `winners` map |
| GET | `/api/localities/:idOrSlug` | Public | One locality |
| POST | `/api/localities` | Admin | Create |
| PUT | `/api/localities/:id` | Admin | Full update |
| DELETE | `/api/localities/:id` | Admin | Delete and cascade its favourites |
| GET | `/api/favorites` | User | My favourites (localities + ids) |
| GET | `/api/favorites/check/:localityId` | User | `{ favorited }` |
| POST | `/api/favorites/:localityId` | User | Add (409 if it already exists) |
| DELETE | `/api/favorites/:localityId` | User | Remove |
| GET | `/api/admin/stats` | Admin | Counts and most-saved localities |
| GET | `/api/admin/users` | Admin | Users (no passwords) with favourite counts |
| GET | `/api/admin/localities` | Admin | All localities with scores |

Locality data is public to read, so the landing page can show featured localities. The frontend still requires login for the app pages.

## 14. Data models

**User:** `name`, `email` (unique, lower-cased, validated), `password` (bcrypt, `select: false`), `role` (`USER` | `ADMIN`, default `USER`), timestamps.

**Locality:** `name`, `slug` (derived from the name), `city`, `state`, `latitude`, `longitude`, `airQuality { aqi, category }` (category derived from the AQI), `waterlogging { risk: LOW|MODERATE|HIGH, historicalReports }`, `safety { score }`, `property { pricePerSqFt, averageMonthlyRent }`, `connectivity { score, metroAvailable, busAvailable, nearbyHospitals, nearbySchools }`, `greenSpaces { nearbyParks, greenCoverPercent }`, `isSampleData`, `dataNote`, timestamps. Unique index on `{ slug, city }`, and range validation on every number.

**Favorite:** `user` → User, `locality` → Locality, `createdAt`. Unique compound index `{ user, locality }`.

## 15. Testing

- `backend/tests/api.test.js` covers 10 groups of checks: the scoring formula, health, registration validation and role, login (valid/invalid/NoSQL-injection), protected routes, list/sort/search/details/compare, user-vs-admin authorisation, favourite persistence/uniqueness/privacy, admin CRUD with validation and cascade, and removing favourites.
- The UI was also exercised end to end in a headless browser: register, login, logout, dashboard, search, filters, details, map, favourites, compare, admin add/edit/delete, the admin guard, a 404, and responsive layouts at 1440, 1280, 1024, 768, 390 and 360 px with no horizontal overflow (93 checks).

## Design system and photography

- **Colours** (`frontend/tailwind.config.js`): forest `#174C3C` / deep `#103B30`, ivory background `#F7F7F2`, charcoal text `#202923`, secondary text `#707A72`, sage `#A9BDAE`, gold accent `#C49A52`, borders `#E7E9E4`; semantic success `#27835B`, warning `#D89A36`, danger `#CE5757`, info `#4C83B6`. Chart series use a colour-blind-checked pair (`#1E7F5C` / `#B9822F`, `src/utils/chartColors.js`).
- **Type:** DM Serif Display (headings), DM Sans (body), Inter (numbers).
- **Motion:** subtle fades and hover lifts, all disabled under `prefers-reduced-motion`.
- **Photos:** one licensed Wikimedia Commons photograph per locality in `frontend/public/images/localities/` (WebP, 1280 px and 640 px), mapped by slug in `src/utils/localityImages.js`, lazy-loaded with alt text and an illustrated SVG fallback. Authors, licences and sources are listed in [`CREDITS.md`](frontend/public/images/localities/CREDITS.md). The photos show each area in general, not specific properties.

## 16. Known limitations

- All locality data is illustrative. There's no live AQI, crime or property-price feed.
- Affordability is relative to the localities currently in the database, so adding or removing one shifts the other scores slightly. This is by design.
- The JWT is kept in `localStorage` (standard for a bearer-token MVP). The app never renders untrusted HTML. An httpOnly-cookie session would be the next hardening step.
- There's no email verification, password reset or in-app role management. Roles are changed only with `create-admin`.
- The locality list isn't paginated. That's fine for tens of records, not thousands.
- Map tiles come from the public OpenStreetMap tile server, which has a fair-use policy. Use a tile provider for heavy production traffic.
