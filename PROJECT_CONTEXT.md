# Stray Safe - Project Context for ChatGPT

Use this document as context when helping with the Stray Safe codebase. Treat the
actual source code as authoritative when it conflicts with the older project
description or roadmap.

## Project summary

Stray Safe is an IoT-powered smart feeding and telemetry dashboard for stray
animal welfare stations. The intended system includes:

1. An ESP32 station with sensors and feeding/watering actuators.
2. A TypeScript backend API.
3. A PostgreSQL database.
4. A React dashboard for station telemetry, analytics, alerts, schedules, and
   future donation/transparency features.

The current repository contains the web client and backend. Firmware is
described in the README but is not present in the current repository snapshot.

## Repository

```text
stray-safe/
├── client/                 # React + Vite frontend
│   └── src/
│       ├── App.tsx         # Main dashboard UI; currently contains mock data
│       ├── components/     # Dashboard and UI components
│       └── lib/
│           ├── api.ts      # Typed frontend API client
│           └── queries.ts  # TanStack Query hooks
├── server/                 # TypeScript backend
│   ├── src/index.ts        # Express API entry point
│   ├── src/db/schema.ts    # Drizzle PostgreSQL schema
│   ├── drizzle.config.ts   # Drizzle Kit configuration
│   └── package.json
├── docs/                   # Product notes, roadmap, and screenshots
├── vercel.json             # Vercel monorepo/serverless routing
├── README.md               # Product description and intended architecture
└── PROJECT_CONTEXT.md      # This handoff document
```

## Technology stack

### Frontend

- React 19
- TypeScript
- Vite
- Tailwind CSS
- TanStack React Query
- Recharts
- Lucide React
- Radix UI primitives

### Backend

- Node.js
- TypeScript
- Express 5
- CORS
- `dotenv`
- `pg` for PostgreSQL connection pooling
- Drizzle ORM and Drizzle Kit
- Hono is listed as a dependency, but the current backend entry point uses
  Express and does not import Hono.

### Database and hosting

- PostgreSQL, intended to be hosted on Neon
- `DATABASE_URL` is loaded from environment variables
- Vercel configuration supports a serverless backend and static frontend
- Never expose or copy the real `.env` contents, database URL, credentials, or
  API keys into a response or commit

## How the application currently runs

### Backend

From `server/`:

```bash
npm install
npm run dev
```

The development server listens on `http://localhost:3000` unless `PORT` is
defined. It requires a valid `DATABASE_URL`.

### Frontend

From `client/`:

```bash
npm install
npm run dev
```

The Vite development server normally listens on `http://localhost:5173`.

The frontend API base URL is read from `VITE_API_URL`, with
`http://localhost:3000` as the fallback:

```env
VITE_API_URL=http://localhost:3000
```

## Current backend implementation

The backend entry point is `server/src/index.ts`.

Middleware currently configured:

- `dotenv/config`
- JSON request parsing
- CORS for:
  - `http://localhost:5173`
  - `https://stray-safe-telemetry.vercel.app`
- Credentials enabled for CORS requests

The PostgreSQL pool uses `process.env.DATABASE_URL`. SSL is enabled when
`NODE_ENV=production`, or when the URL contains `neon.tech` or `supabase`.

### Currently implemented routes

#### `GET /api/stations/station-01`

Queries one station and returns station telemetry. The response is intended to
look like:

```json
{
  "id": "station-01",
  "name": "CvSU - Imus",
  "location": "Campus Gate 2",
  "foodLevel": 78,
  "waterLevel": 42,
  "batteryPercentage": 92,
  "solarVoltage": 12.6,
  "status": "online"
}
```

The route returns `404` when no station is found and `500` on database errors.

#### `GET /api/stations/station-01/analytics`

Currently returns hard-coded weekly visit data:

```json
{
  "weeklyVisits": [
    { "day": "Mon", "visits": 12 },
    { "day": "Tue", "visits": 19 },
    { "day": "Wed", "visits": 15 },
    { "day": "Thu", "visits": 22 },
    { "day": "Fri", "visits": 28 },
    { "day": "Sat", "visits": 34 },
    { "day": "Sun", "visits": 25 }
  ]
}
```

There are currently no implemented backend routes for creating readings,
listing stations, latest readings, alerts, schedules, schedule updates, or
manual station triggers.

## Current database schema

The Drizzle schema is in `server/src/db/schema.ts`.

### `stations`

- `id`: text primary key, for example `station-01`
- `name`: required text
- `location`: required text
- `apiKeyHash`: required text, stored as `api_key_hash`
- `createdAt`: timestamp, stored as `created_at`

### `readings`

- `id`: serial primary key
- `stationId`: foreign key to `stations.id`
- `foodLevel`: integer, stored as `food_level`
- `waterLevel`: integer, stored as `water_level`
- `solarVoltage`: integer, stored as `solar_voltage`
- `batteryPercentage`: real, stored as `battery_percentage`
- `motionEvent`: boolean, stored as `motion_event`
- `recordedAt`: timestamp, stored as `recorded_at`

### `feeding_schedules`

- `id`: serial primary key
- `stationId`: foreign key to `stations.id`
- `timeOfDay`: text, stored as `time_of_day`
- `portionGrams`: integer, stored as `portion_grams`
- `active`: boolean

### `feeding_events`

- `id`: serial primary key
- `stationId`: foreign key to `stations.id`
- `triggeredBy`: text, stored as `triggered_by`
- `occurredAt`: timestamp, stored as `occurred_at`

## Current frontend implementation

The main UI is in `client/src/App.tsx`. It presents a dashboard concept with
station telemetry, charts, alerts, theme switching, navigation, and donation
or contribution UI.

Important current behavior:

- `App.tsx` still defines and uses mock station, analytics, alert, and calendar
  data in multiple places.
- `client/src/lib/api.ts` defines a broader API contract than the backend
  currently implements.
- `client/src/lib/queries.ts` uses TanStack Query and polls telemetry/alerts
  every 15 seconds and analytics every 60 seconds.
- The frontend API client sends `credentials: "include"` on requests.

### Frontend API contract currently declared

The typed API client declares these routes:

```text
GET  /api/stations
GET  /api/stations/:id
GET  /api/stations/:stationId/latest
GET  /api/stations/:stationId/alerts
POST /api/stations/:stationId/alerts/:alertId/resolve
GET  /api/stations/:stationId/schedule
PUT  /api/stations/:stationId/schedule
GET  /api/stations/:stationId/analytics?range=7d
```

These declarations are not equivalent to implemented backend routes yet.
Before wiring the UI to live data, reconcile route names, response shapes,
database queries, error handling, and authentication.

## Known inconsistencies and likely next tasks

1. `server/src/index.ts` queries columns such as `foodlevel`,
   `waterlevel`, `batteryPercentage`, and `solarVoltage`, while the Drizzle
   schema defines snake_case database columns such as `food_level`,
   `water_level`, `battery_percentage`, and `solar_voltage`.
2. The current station query selects telemetry fields from `stations`, but the
   Drizzle schema stores telemetry in `readings`. The query likely needs to
   join or query the latest reading.
3. The backend hard-codes `station-01` in both currently implemented routes,
   while the frontend API types support arbitrary station IDs.
4. The analytics endpoint returns `weeklyVisits`, while the frontend
   `AnalyticsResponse` type expects `dailyVisits` and `trend`.
5. The frontend API client declares routes that do not yet exist on the server.
6. Authentication is described in the README as station API keys and caretaker
   authentication, but authentication is not currently implemented in
   `server/src/index.ts`.
7. There are no backend tests or database migration files visible in the
   current snapshot.
8. The README describes ESP32 firmware, but no `firmware/` directory is present
   in the current repository snapshot.
9. The root package has no meaningful development scripts; client and server
   are managed independently.

When modifying the project, prefer the existing TypeScript, Express, Drizzle,
React Query, and Vite patterns. Make the smallest complete change, preserve
existing UI behavior unless the task specifically changes it, and add or
update tests when backend behavior is changed.

## Safe prompt to give ChatGPT

You can paste this document together with the relevant source files and use a
prompt like:

> You are helping me develop Stray Safe, an IoT smart feeding and telemetry
> dashboard. Read the attached project context and source files first. Treat
> the source code as authoritative over the README. Before changing code,
> identify whether the requested behavior belongs in the React/Vite client,
> Express/TypeScript server, PostgreSQL/Drizzle schema, or deployment config.
> Preserve existing conventions, do not expose secrets, and point out API or
> schema mismatches before implementing fixes. When proposing code changes,
> provide complete, directly usable patches and explain how to test them.

