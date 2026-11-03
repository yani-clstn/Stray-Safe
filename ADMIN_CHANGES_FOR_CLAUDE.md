# Stray Safe Admin Dashboard - Claude Handoff

## Purpose

This document summarizes the admin dashboard work already made in the Stray Safe monorepo. Use it as the implementation context instead of asking the user to paste the codebase.

Repository root:

```text
C:\Users\DELL\stray-safe
```

The project has two separate applications:

- `client/`: React + Vite + TypeScript + Tailwind
- `server/`: Express + TypeScript + PostgreSQL + Drizzle schema/migrations

The existing public pages are:

- `/`
- `/dashboard`
- `/contributions`
- `/donate`

Do not break these routes.

## Admin route

The admin UI is available at:

```text
/admin
```

Main UI file:

```text
client/src/pages/AdminPage.tsx
```

The admin navigation link is only displayed after `/api/auth/session` reports `isAdmin: true`.

The UI currently includes:

- Food, water, battery, solar, and online/offline station metrics
- Food trend chart using Recharts
- Active alerts
- Alert resolve action
- Manual food dispense confirmation dialog
- Manual water command button
- Pending/executed/failed/expired command status polling
- Dispense history
- Feeding schedule editor
- Settings editor
- Audit log viewer

## Authentication and authorization

Relevant files:

- `server/src/auth.ts`
- `server/src/index.ts`
- `client/src/pages/AdminPage.tsx`
- `client/src/lib/api.ts`

The current local development authentication uses a signed HTTP-only cookie and this endpoint:

```http
POST /api/auth/dev-login
Content-Type: application/json

{"email":"admin@example.com"}
```

Production development login is disabled when `NODE_ENV=production`.

Admin authorization requires all of the following:

1. A valid session cookie
2. Email ending in `ALLOWED_EMAIL_DOMAIN`
3. Exact lowercased email present in comma-separated `ADMIN_EMAILS`
4. The session marks the email as verified

Protected routes use `requireAdmin`. Unauthenticated requests receive `401`; authenticated users outside the allowlist receive `403`.

Protected mutating routes include:

- `PUT /api/stations/:id/schedule`
- `POST /api/stations`
- `POST /api/stations/:id/alerts/:alertId/resolve`
- All `/api/admin/*` routes

### Important authentication caveat

The repository currently has a `better-auth` dependency, but the Google OAuth handler has not yet been wired into the Express server. The current local flow is the signed-cookie development login described above. If completing production authentication, replace or integrate `/api/auth/dev-login` with Better Auth Google social login while preserving:

- trusted origins
- cross-origin credentials
- verified email requirement
- domain validation
- exact admin allowlist validation

## Environment configuration

Server template:

```text
server/.env.example
```

Local server environment:

```text
server/.env
```

The local `.env` must contain the following values:

```env
DATABASE_URL=postgresql://...
NODE_ENV=development
PORT=3000
BETTER_AUTH_SECRET=replace-with-a-long-random-secret
BETTER_AUTH_URL=http://localhost:3000
ADMIN_EMAILS=admin1@cvsu.edu.ph,admin2@cvsu.edu.ph,admin3@cvsu.edu.ph,admin4@cvsu.edu.ph
ALLOWED_EMAIL_DOMAIN=cvsu.edu.ph
CLIENT_ORIGIN=http://localhost:5173
HOPPER_CAPACITY_GRAMS=5000
MAX_MANUAL_PORTION_GRAMS=300
MAX_MANUAL_PER_HOUR=5
```

Do not commit `server/.env`, credentials, API keys, or database secrets.

The server explicitly loads `server/.env` when started from the repository root.

## Database changes

Drizzle schema:

```text
server/src/db/schema.ts
```

Migration:

```text
server/drizzle/0001_admin_dashboard.sql
```

The migration is additive and does not drop existing data.

### Added/extended structures

`feeding_events` now includes:

- `grams`
- `requested_by`
- `triggered_by` supports `manual`

New `device_commands` table:

- `id`
- `station_id`
- `type`
- `grams`
- `status`
- `requested_by`
- `created_at`
- `expires_at`
- `executed_at`
- `error`

Valid command statuses:

```text
pending
executed
failed
expired
```

New `admin_audit_log` table:

- `admin_email`
- `action`
- `station_id`
- `details` JSONB
- `created_at`

New `settings` table:

- `key`
- `value`
- `updated_by`
- `updated_at`

Apply the migration before using admin overview, command, alert, audit, or settings features.

## API endpoints

### Session

```http
GET /api/auth/session
POST /api/auth/dev-login
```

### Admin overview

```http
GET /api/admin/overview
GET /api/admin/alerts?resolved=false&type=low_food
GET /api/admin/stations/:id/history?page=1&limit=25
GET /api/admin/commands/:stationId
GET /api/admin/audit
GET /api/admin/settings
PUT /api/admin/settings
```

### Admin commands

```http
POST /api/admin/stations/:id/commands
```

Request body:

```json
{
  "type": "food",
  "grams": 100
}
```

Command creation rejects:

- offline stations
- empty food hopper for food commands
- an existing pending command
- more than `MAX_MANUAL_PER_HOUR` commands in one hour
- invalid portions above `MAX_MANUAL_PORTION_GRAMS`

### Device polling

The station authenticates with:

```http
Authorization: Bearer <station-api-key>
```

Endpoints:

```http
GET /api/stations/:id/commands/pending
POST /api/stations/:id/commands/:cmdId/ack
```

Acknowledgement body:

```json
{
  "status": "executed",
  "gramsDispensed": 100
}
```

An executed food command inserts a `feeding_events` row with:

```text
triggered_by = manual
requested_by = admin email
grams = grams dispensed
```

Expired commands are marked `expired` and are not returned to devices.

## Simulator

Simulator source:

```text
server/src/scripts/simulate-device.ts
```

Run it with:

```powershell
cd C:\Users\DELL\stray-safe
$env:STATION_API_KEY="your-station-api-key"
npm.cmd --prefix server run simulate
```

Optional variables:

```env
API_URL=http://localhost:3000
STATION_ID=station-01
SIMULATOR_FOOD_LEVEL=75
```

The simulator polls every seven seconds, reduces its fake food level, and acknowledges pending commands.

## Current screen: “No stations are available”

If `/admin` displays:

```text
No stations are available.
```

authentication is working, but `GET /api/admin/overview` returned an empty station list. This usually means the `stations` table has no rows in the configured database.

Check:

1. `DATABASE_URL` points to the intended database.
2. The database migration has been applied.
3. At least one station exists.
4. The station has recent readings if metrics should appear.

The admin overview query starts from `stations`, so no station row means the UI cannot display cards or command controls.

For local testing, insert a station with a SHA-256 hash of its API key:

```sql
INSERT INTO stations (id, name, location, api_key_hash)
VALUES (
  'station-01',
  'CvSU - Imus',
  'Campus Gate 2',
  '<sha256-of-station-api-key>'
);
```

Then insert a recent reading:

```sql
INSERT INTO readings (
  station_id,
  food_level,
  water_level,
  solar_voltage,
  battery_percentage,
  motion_event,
  recorded_at
)
VALUES (
  'station-01',
  75,
  80,
  12,
  90,
  false,
  now()
);
```

Never put a plaintext station API key in the database.

## Running locally

Terminal 1:

```powershell
cd C:\Users\DELL\stray-safe
npm.cmd --prefix server run dev
```

Terminal 2:

```powershell
cd C:\Users\DELL\stray-safe
npm.cmd --prefix client run dev
```

Client:

```text
http://localhost:5173
```

Server:

```text
http://localhost:3000
```

## Validation already performed

These commands pass:

```powershell
npm.cmd --prefix client run build
npm.cmd --prefix server run build
git diff --check
```

## Files changed for the admin work

- `client/src/App.tsx`
- `client/src/lib/api.ts`
- `client/src/pages/AdminPage.tsx`
- `client/src/components/ui/alert-dialog.tsx`
- `client/src/pages/DashboardPage.tsx`
- `client/src/pages/LandingPage.tsx`
- `client/.env.example`
- `client/package.json`
- `client/package-lock.json`
- `server/src/index.ts`
- `server/src/auth.ts`
- `server/src/db/schema.ts`
- `server/src/scripts/simulate-device.ts`
- `server/drizzle/0001_admin_dashboard.sql`
- `server/.env.example`
- `server/package.json`
- `server/package-lock.json`

## Recommended next work

1. Apply the migration to the active Neon database.
2. Seed or create the first station and recent reading.
3. Replace development login with the actual Better Auth Google OAuth flow.
4. Add explicit settings defaults in the database.
5. Add automated API tests for `401`, `403`, command expiry, duplicate pending commands, and manual feeding history.
