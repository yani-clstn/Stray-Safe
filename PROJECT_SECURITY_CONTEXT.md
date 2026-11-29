# PROJECT_SECURITY_CONTEXT

## 1. Project Overview & Architecture

- **Application:** Stray Safe is an animal-welfare and IoT monitoring platform for the CvSU-Imus campus. It presents public station, weather, contribution, donation, and issue-reporting UI, plus a restricted administrator area for telemetry, alerts, schedules, commands, accounts, and settings.
- **Repository layout:** Multi-package monorepo rather than one package:
  - `client/`: Next.js 16 App Router frontend using React 19 and TypeScript.
  - `server/`: Express 5/Node.js/TypeScript REST API, with compiled `.js` counterparts alongside TypeScript sources.
  - `api/index.ts`: Vercel serverless entry point exporting the Express app.
  - `server/drizzle/`: SQL migration scripts. `server/src/db/schema.ts`: Drizzle PostgreSQL schema.
  - `docs/`, project documentation, and the `server/src/scripts/` device simulator/seed scripts.
- **Frontend technologies:** Next.js App Router, React, TypeScript, Tailwind CSS, Radix UI components, Lucide, Recharts, TanStack Query, and Framer Motion.
- **Backend technologies:** Node.js, Express 5, Zod, `pg`/Neon serverless PostgreSQL, Drizzle ORM/Drizzle Kit, bcryptjs, CORS, and dotenv. Hono and Better Auth are dependencies, but no active Hono routes or Better Auth OAuth implementation are present in repository code.
- **Hosting/deployment:** Vercel is the intended unified deployment. `vercel.json` builds `client/.next` and rewrites `/api/:path*` to `/api/index`. The Express server listens on `PORT` only outside production; in production it is intended to run as a Vercel serverless function. Local setup uses backend port `3000` and Next.js port `3001`.
- **Data/services:** PostgreSQL is the persistence backend. Neon is identified in documentation and is supported by production/Neon SSL detection. IoT and browser clients communicate with the REST API over HTTP(S); no persistent WebSocket or broker integration is implemented in source.

## 2. Frontend Structure & Auth/Gate Flow

- **Public/routes:** `/`, `/about`, `/features`, `/how-it-works`, `/gallery`, `/location`, `/developers`, `/contribute`? No route was found for `/contribute`; `/contributions` exists. Also `/donate`, `/dashboard`, `/dashboard/overview`, `/dashboard/pledges`, `/dashboard/history`, `/dashboard/report`.
- `client/app/dashboard/layout.tsx` provides the public dashboard shell. It is explicitly labeled public and does not perform authentication.
- **Admin routes:** `/admin` is the access-code gate, `/admin/login` is the credential login page, and `/admin/overview`, `/admin/telemetry`, `/admin/pledges`, `/admin/reports`, `/admin/schedules`, and `/admin/settings` are protected UI areas.
- **Admin layout flow:** `client/app/admin/layout.tsx` allows `/admin` and `/admin/login` as standalone gate pages. For all other `/admin/*` pages it calls `/api/auth/session` with credentials and redirects to `/admin` unless `isAdmin` and `user.email` are present.
- **Admin gate:** `/admin` compares an entered code with `NEXT_PUBLIC_ADMIN_ACCESS_CODE` (fallback value exists in source) and stores an unlocked/expiry payload in `sessionStorage` for `NEXT_PUBLIC_ADMIN_GATE_TTL_MS` or 10 minutes. `/admin/login` requires this gate and may expire it client-side. This gate is UX-only: no backend endpoint validates the gate code.
- **Component model:** Most interactive pages/layouts/components are client components (`"use client"`). Server components are used for applicable App Router layouts/pages, but the security-sensitive pages are mostly client-side fetch UI. The root layout and public shells contain general site chrome.
- **Storage usage:**
  - `sessionStorage`: admin gate unlock state and expiry.
  - `localStorage`: theme, reports/alerts, admin profile/preferences, avatar data URL, and admin account/role lists. Account role UI is informational/local-only.
  - `document.cookie` is not read directly by frontend code; API calls use `credentials: "include"` and rely on the server session cookie.
- **Student reports:** `client/src/lib/reportsStore.ts` stores reports and the alert queue in `localStorage`; there is no matching student-report database/API write route found. UI submission is therefore local to the browser and can be edited or removed by the user.
- **Public `NEXT_PUBLIC_*` usage:**
  - `NEXT_PUBLIC_API_URL`: overrides the browser API origin; defaults to `http://localhost:3000` in many files or an empty relative origin in `src/lib/api.ts`.
  - `NEXT_PUBLIC_ADMIN_ACCESS_CODE`: embeds the gate code for browser comparison; it is publicly visible in a Next.js client bundle.
  - `NEXT_PUBLIC_ADMIN_GATE_TTL_MS`: controls only the browser gate expiry.
  - `NEXT_PUBLIC_WEATHER_API_KEY`: sent from the browser to OpenWeatherMap for campus weather.
- `NEXT_PUBLIC_API_URL` and public weather/gate variables are browser-exposed by definition. No server middleware or Next.js proxy is used for the admin gate.

## 3. Backend & API Surface

- **Backend:** Express 5 TypeScript application in `server/src/index.ts`; `api/index.ts` exports it for Vercel. Express uses `express.json()`, CORS, Zod, `pg`, and route middleware.
- **CORS:** Origins are limited to `CLIENT_ORIGIN` and `http://localhost:3001`; credentials are allowed. There is no dynamic origin callback. Default local client origin is `http://localhost:3001`.
- **Request/response format:** JSON over REST. Successes and errors generally use JSON objects such as `{ ok: true }`, `{ error: "..." }`, or `{ message: "..." }`; HTTP 400/401/403/404/409/429/500 statuses are used.
- **Validation:** Zod validates auth credentials, station IDs, readings, commands, acknowledgements, schedules, settings, and station creation. SQL parameters are used for database values instead of interpolating request values. Station IDs are restricted to letters, digits, underscore, or hyphen.
- **Authentication routes:**
  - `GET /api/auth/session`
  - `POST /api/auth/dev-login`
  - `POST /api/admin/auth/login`
  - `POST /api/admin/auth/logout`
- **Public/read routes:**
  - `GET /api/stations`
  - `GET /api/stations/:id`
  - `GET /api/stations/:id/latest`
  - `GET /api/stations/:id/alerts`
  - `GET /api/stations/:id/schedule`
  - `GET /api/stations/:id/analytics`
- **IoT station routes:**
  - `POST /api/readings`
  - `GET /api/stations/:id/commands/pending`
  - `POST /api/stations/:id/commands/:cmdId/ack`
- **Admin-protected routes:**
  - `POST /api/stations/:id/alerts/:alertId/resolve`
  - `PUT /api/stations/:id/schedule`
  - `GET /api/admin/overview`
  - `GET /api/admin/stations/:id/history`
  - `GET /api/admin/alerts`
  - `POST /api/admin/stations/:id/commands`
  - `GET /api/admin/commands/:id`
  - `GET /api/admin/audit`
  - `GET /api/admin/settings`
  - `PUT /api/admin/settings`
  - `POST /api/stations`
- **Not found in repo:** Express implementations of `/api/contributions`, `/api/admin/profile`, `/api/admin/command`, `/api/admin/command/<...>`, `/api/admin/auth/change-password`, and `/api/admin/forgot-password`; these paths are referenced by frontend files but have no corresponding route in `server/src/index.ts`.
- **Business logic:** Station telemetry, alert thresholds, command expiry, manual command limits, feeding history, schedules, audit logging, settings, and station creation are implemented directly in `server/src/index.ts` and `server/src/auth.ts`. The frontend does not enforce these decisions as the source of truth.
- **Raw SQL:** The backend uses parameterized `pool.query` calls throughout. Schema creation and migrations are also SQL. No dynamic table/column names are derived from request input.

## 4. Authentication, Session & Authorization

- **Admin login:** `/api/admin/auth/login` validates email/password with Zod, requires the configured `@ALLOWED_EMAIL_DOMAIN`, loads an active admin row, and compares bcryptjs password hashes. Successful login creates a signed `stray_safe_session` cookie.
- **Session format:** The cookie contains a base64url JSON payload `{ email, emailVerified: true }` plus an HMAC-SHA256 signature using `BETTER_AUTH_SECRET`. The email and signature are read and verified for each protected request; email is lowercased and `emailVerified` must be true.
- **Cookie flags:** `HttpOnly`, `Path=/`, `Max-Age=28800`, `SameSite=Lax` outside production, and production `SameSite=None; Secure`. Server-side logout calls `clearCookie` with `HttpOnly`, `Path=/`, and `SameSite=Lax`.
- **TTL/expiration:** The browser/session cookie advertises an 8-hour maximum age. The signed payload itself does not contain an issued-at or expiry timestamp. The only server-side session-expiration mechanism found is the browser honoring `Max-Age`; no server-side TTL, revocation, rotation, or session table is implemented.
- **Role/allowlist checks:** `requireAdmin` accepts a valid signed session and only proceeds if the email is in `ADMIN_EMAILS`. `/api/auth/session` additionally considers an active `admins` database row as admin, even for a session not in `ADMIN_EMAILS`. This means `isAdmin` can differ depending on the database row versus `ADMIN_EMAILS`.
- **Server enforcement:** Protected mutation and admin read routes use `requireAdmin` server-side. Device routes use station API-key SHA-256 hash lookup middleware. Station data/schedule/alerts/analytics GET routes are currently public and do not require an admin or user session.
- **Admin UI:** `/admin` is guarded primarily by a public access code plus `sessionStorage`; `/admin/login` checks the gate; `/admin/layout.tsx` checks `/api/auth/session` before rendering inner pages. These UI checks supplement, but do not replace, `requireAdmin` API enforcement.
- **Roles:** `ADMIN` and `SUPER_ADMIN` are only present as local-storage UI account records in settings/account components. No `SUPER_ADMIN` or role column/authorization check exists in the database or Express middleware.
- **OAuth:** Google/Better Auth variables and dependencies are present, but no Google OAuth callback or Better Auth handler is implemented. The active development login is `/api/auth/dev-login`, which is disabled in production. Production password login is database-backed.
- **Access codes:** The public admin gate code is separate from admin credentials and is not checked by the backend.

## 5. Database & Data Layer

- **Database:** PostgreSQL via `pg.Pool`; Neon Postgres is the documented/expected hosted provider.
- **ORM/query layer:** Drizzle ORM schemas and Drizzle Kit configuration are present. Runtime application queries are primarily raw, parameterized SQL through `pg`, not Drizzle query-builder calls.
- **Schema/migrations:**
  - `stations`: station ID/name/location and a stored SHA-256 hash of the station API key.
  - `readings`: food, water, solar voltage, battery, motion event, station, and recording timestamp.
  - `alerts`: station, type, message, resolved state, resolver, and timestamps.
  - `feeding_schedules`: station, time of day, portion, and active status.
  - `feeding_events`: station, trigger source, grams, requester, and timestamp.
  - `device_commands`: station, type, grams, status, requester, creation/expiry/execution timestamps, and error.
  - `admins`: name, unique email, bcrypt password hash, active status, and creation timestamp.
  - `admin_audit_log`: admin email, action, station, JSON details, and timestamp.
  - `settings`: key/value settings, updater, and timestamp.
- `server/drizzle/0001_admin_dashboard.sql` and `0002_alerts.sql` add/administer commands, audit, admin accounts, settings, and alerts. The Drizzle schema in `server/src/db/schema.ts` reflects the same core entities.
- **Persistence behavior:** Telemetry readings and generated low-food, low-water, and low-battery alerts are inserted in PostgreSQL. Resolutions, schedules, manual commands, acknowledgements, feeding events, settings, station records, and audit entries are also persisted in PostgreSQL.
- **Student reports:** Persisted only in browser `localStorage`; no database table or raw SQL route for student reports was found.
- **Pledges/donations/contributions:** Frontend and documentation mention these, but no clearly implemented database schema/API was found for pledge or contribution records. Mark as `Not found in repo` unless hard-coded/demo UI storage is encountered. No dynamic raw-SQL input interpolation was found; settings values and station fields are parameterized.

## 6. Environment Variables & External Integrations

### `.env*` names found

- **Server/database:** `DATABASE_URL` — PostgreSQL connection string; `NODE_ENV` — runtime environment behavior; `PORT` — local Express listen port.
- **Auth:** `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` — Google OAuth credentials declared in example config, but no active OAuth flow found; `BETTER_AUTH_SECRET` — HMAC/session signing secret fallback exists in source; `BETTER_AUTH_URL` — Better Auth base URL declared but no active setup found.
- **Authorization:** `ADMIN_EMAILS` — comma-separated administrator allowlist; `ALLOWED_EMAIL_DOMAIN` — required administrator email domain.
- **Server configuration:** `CLIENT_ORIGIN` — primary CORS origin; `HOPPER_CAPACITY_GRAMS` — hopper capacity declared in example config, but no runtime use was found; `MAX_MANUAL_PORTION_GRAMS` — server manual command upper limit; `MAX_MANUAL_PER_HOUR` — per-admin per-hour manual command limit.
- **Integrations:** `DISCORD_WEBHOOK_URL` — example webhook variable, but no Discord request implementation was found.
- **Device/simulator:** `STATION_ID` — simulator station ID; `STATION_API_KEY` — device bearer/API key; `API_URL` — simulator API origin; `SIMULATOR_FOOD_LEVEL` — initial simulator hopper level.
- **Admin seeding:** `SEED_ADMIN_1_PASSWORD` / `SEED_ADMIN_2_PASSWORD` — seed script passwords.
- **Frontend:** `API_PROXY_ORIGIN` — local Next.js development API proxy origin; `NEXT_PUBLIC_API_URL` — browser API origin; `NEXT_PUBLIC_ADMIN_ACCESS_CODE` — browser-visible admin gate code; `NEXT_PUBLIC_ADMIN_GATE_TTL_MS` — browser gate TTL; `NEXT_PUBLIC_WEATHER_API_KEY` — browser-visible OpenWeatherMap key.
- `No secret values are stored in this file; actual values were inspected only by variable name.`

### External integrations and devices

- **OpenWeatherMap:** Browser calls `https://api.openweathermap.org/data/2.5/weather` for CvSU-Imus coordinates using `NEXT_PUBLIC_WEATHER_API_KEY`.
- **ESP32/IoT:** Source defines station API-key authenticated REST polling and acknowledgement. The implementation concept includes PIR, dual ultrasonic food/water sensing, battery/solar telemetry, servo dispenser, water pump, and buzzer/LED; this is described in README/docs. An actual firmware directory is `Not found in repo`; `server/src/scripts/simulate-device.ts` is the only runnable device-side implementation and polls/acks commands.
- **Discord:** `DISCORD_WEBHOOK_URL` is declared but no webhook call was found.
- **Google OAuth:** Better Auth/Google variables exist, but active OAuth implementation is `Not found in repo`.
- **Database:** Neon-hosted PostgreSQL is documented and detected via `DATABASE_URL`.
- **Cloud hosting:** Vercel.

## 7. Existing Security Controls & Potential Gaps

- **Existing controls:**
  - Server-side Zod validation and parameterized SQL for query values.
  - Station API keys are hashed with SHA-256 before database lookup; keys are never inserted directly.
  - Device routes authenticate via Bearer `Authorization` or `x-api-key`.
  - Admin routes use HMAC-signed HttpOnly session cookies and bcrypt password verification.
  - CORS allowlist uses configured client origin plus local origin and supports credentials.
  - Production session cookies use `Secure`; development cookies use `Lax`.
  - Manual commands require an active station, an online reading, no existing pending command, hopper capacity checks, a 2-minute expiry, and a per-admin/per-hour limit.
  - Admin actions write structured audit records.
  - General Express error middleware logs server errors and returns a generic 500 JSON response.
- **Potential gaps and sensitive areas:**
  - The Next.js admin access code is a public `NEXT_PUBLIC_*` fallback value and is enforced only in browser JavaScript. It is not a security boundary.
  - `SUPER_ADMIN` and account/role changes are stored in browser `localStorage`; they are not backend roles and have no authorization effect.
  - Inner `/admin/*` UI checks are client-side plus `/api/auth/session`, while business actions rely on separate server `requireAdmin` checks. The server-protected endpoints are the stronger boundary.
  - The signed session cookie contains no issuance/expiry timestamp or server-side revocation state. `Max-Age` is browser-controlled; disabling/clear storage or cookie behavior can differ.
  - Logout clears a cookie with `SameSite=Lax`, while production-created cookies use `SameSite=None; Secure`; verify that this mismatch clears the intended cookie consistently.
  - Production fallback `BETTER_AUTH_SECRET` is `development-only-secret` if configuration is missing. This weak secret fallback should be treated as a deployment gap.
  - `isAdmin` combines an active DB admin row with the environment allowlist, while `requireAdmin` requires only `ADMIN_EMAILS`; behavior should be kept consistent or tightened.
  - The seed script has hard-coded administrator email addresses and a fallback password. It only inserts missing rows and will not update existing passwords.
  - General rate limiting is `Not found in repo` for login, session, reporting, and public routes. Only manual IoT commands have an hourly database count.
  - CSRF protection is `Not found in repo`. The cookie is HttpOnly and CORS limits browser origins, but state-changing cookie-authenticated endpoints do not show CSRF tokens or origin verification.
  - Security headers such as CSP, HSTS, `X-Frame-Options`, and `X-Content-Type-Options` are `Not found in repo`; no helmet middleware or Next.js header configuration was found.
  - No input sanitization library or HTML escaping pipeline was found. JSON values are rendered through React and SQL is parameterized, which reduces XSS/SQL-injection exposure, but free-text fields should still be considered untrusted.
  - Student report free text, contact details, names, and description are stored in browser `localStorage` and can expose information on a shared browser; no backend delivery or retention policy was found.
  - Admin profile, avatar data URLs, and account lists are stored in browser `localStorage`; avatar data can consume storage and profile information is not authenticated server data.
  - Public station, alert, schedule, and analytics GET endpoints do not require a session. This may expose station data and schedules intentionally, but the repository does not document that all such data is meant to be public.
  - Several frontend-only routes/actions reference endpoints not implemented by the backend, so UI success or live behavior may be misleading.
  - No TLS termination or hosting-specific security configuration is visible beyond Vercel; infrastructure settings outside the repository are `Not found in repo`.
