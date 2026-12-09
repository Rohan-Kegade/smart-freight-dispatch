# Smart Freight Dispatch

A dispatch platform for a trucking and logistics company. A dispatcher turns a customer's transport request into a trip by picking the best vehicle and driver, the driver runs the trip from their own portal, and the office follows progress and problems on a tracking page.

It covers the whole loop: clients and requests, fleet and drivers, a vehicle and driver matching engine, recurring routes, trip tracking, and a driver portal.

## Features

- **Create a request by typing or speaking**: paste or dictate a message like "pick up 8 tons of tiles from Pune tomorrow morning, deliver to Nashik" and Gemini fills in the request form: client, pickup and drop, dates, cargo type, weight, priority and more. Dispatchers review it before saving.
- **Matching engine**: every vehicle and driver is scored for a request and the best matches are recommended, with the reasons behind each score. The factors are proximity, capacity fit, cargo compatibility, certifications, cost margin, vehicle idle time and driver duty-hours buffer. Each factor's weight is configurable.
- **Hard rules**: matches can be blocked outright for expired documents, exceeded duty hours or cargo mismatch.
- **Manual override with an audit trail**: a dispatcher can pick a different vehicle or driver, and the override reason is recorded together with the score snapshot at the time.
- **Fleet and driver masters**: vehicles (type, capacity, status, maintenance records) and drivers (licences, permits, documents, leave, shift preference), with schedule views for both.
- **Clients and contracts**: client records with contacts, contracts and rate cards.
- **Scheduled routes**: define recurring routes with a schedule pattern, days of the week, rates and exceptions.
- **Trip tracking**: trips move through pickup, transit, drop and delivered, with proof of delivery and a log of exceptions such as delay, breakdown, deviation or unresponsive driver.
- **Driver portal**: drivers see their own trips, update milestones, submit proof of delivery, report issues and get notifications.
- **Teams and permissions**: multi-company support, with role-based access to each module (view, create, edit, delete).
- **Real distances**: pickup and drop addresses are geocoded with Google Maps (results cached) so scoring uses road distance.
- **10 languages**, including right-to-left Arabic.

## How it works

```
Request ──► (text or voice) ──► Gemini parses fields ──► dispatcher confirms
        ──► matching engine scores every vehicle + driver ──► ranked recommendations
        ──► dispatcher assigns (or overrides with a reason) ──► trip created
        ──► driver portal: pickup ► transit ► drop ► delivered (+ proof, issues)
        ──► office sees status and exceptions in trip tracking
```

The scoring logic lives in `backend/src/lib/matchScoring.ts` and the request parsing in `backend/src/lib/aiParse.ts`.

## Tech stack

| Layer | Tech |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS, shadcn/ui, i18next |
| Backend | Node.js, Express, TypeScript, Zod validation, JWT, bcrypt, rate limiting |
| Database | PostgreSQL with Prisma (migrations and seed data) |
| AI and maps | Google Gemini (request parsing, voice transcription), Google Maps Geocoding |

## Quick start

You need Node.js 20+, Docker (for PostgreSQL) and, for the AI and maps features, a [Gemini API key](https://aistudio.google.com/apikey) and a Google Maps API key.

**1. Backend**

```bash
cd backend
npm install
docker compose up -d                 # PostgreSQL on port 5432
cp .env.example .env                 # then fill in your values (see Configuration)
npx prisma migrate dev               # create the tables
npm run db:seed                      # demo company, users, fleet, drivers, requests
npm run dev                          # http://localhost:4000
```

**2. Frontend** (second terminal)

```bash
cd frontend
npm install
cp .env.example .env
npm run dev -- --port 5183           # http://localhost:5183
```

The seed creates demo accounts for the sample company. Their details are in `backend/prisma/seed.ts`.

## Configuration

Backend (`backend/.env`):

| Variable | What it does |
|---|---|
| `DATABASE_URL` | PostgreSQL connection. For the bundled Docker database use `postgresql://freight:freight@localhost:5432/smart_freight_dispatch?schema=public` |
| `PORT` | API port (default `4000`) |
| `JWT_SECRET` | Long random string that signs login tokens |
| `CORS_ORIGIN`, `FRONTEND_URL` | The frontend address, `http://localhost:5183` with the command above |
| `GEMINI_API_KEY` | Needed for request parsing and voice transcription |
| `GOOGLE_MAPS_API_KEY` | Needed for geocoding and road distances |

Frontend (`frontend/.env`): `VITE_API_BASE_URL`, the backend address (default `http://localhost:4000`).

Without a Maps key the matching engine still works, using fixed distance assumptions instead of road distances. Without a Gemini key, requests can still be created by hand.

## Project structure

```
backend/
├── prisma/        schema (organizations, users, roles, vehicles, drivers, clients,
│                  requests, routes, trips, exceptions), migrations, seed
└── src/
    ├── routes/    one router per resource, plus the driver portal
    ├── lib/       matchScoring, aiParse, geocoding, permissions, expiry checks
    ├── schemas/   Zod request validation
    └── middleware/ auth, permissions, rate limits, error handling
frontend/src/
├── pages/         Dashboard, Requests, MatchAssign, FleetYard, DriverMaster, ClientMaster,
│                  ScheduledRouteMaster, TripTracking, DriverPortal, Settings, ...
├── components/    UI grouped by page
├── services/      API calls
└── i18n/          translations
```

## Limitations and roadmap

- Cost estimates in the matching engine use assumed rates (per-km rate, driver hourly rate, reefer surcharge) rather than each company's real rates.
- Trip tracking follows the milestones drivers report and refreshes on request. There is no live GPS tracking or push updates yet.
- Scheduled routes are stored and managed, but trips are not generated from them automatically yet.
- No automated tests yet.
- Meant for local use. Not deployed.
