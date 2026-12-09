# Stray Safe — Claude Project Context

> Refreshed December 4, 2026. This is a working handoff, not a substitute for the source. When details conflict, inspect the current code and configuration and treat them as authoritative.

## Project

Stray Safe is a campus animal-welfare project for Cavite State University – Imus City Campus. It brings together a community website, public station dashboard, caretaker admin tools, a PostgreSQL-backed API, and ESP32 station firmware.

Do not represent planned, mocked, or prototype behavior as production functionality. In particular:

- The firmware currently has placeholder sensor readings and TODO actuator implementations. Hardware deployment and physical operation are not established by this repository alone.
- The donation/pledge experience is not evidence that online payments are integrated.
- Read product documents as intent; verify actual behavior in the source before describing or changing it.

## Repository map

```text
client/                 Next.js App Router frontend
  app/                  Public, dashboard, and admin routes
  src/components/       Shared site and feature components
  src/lib/              API/client utilities and related logic
  src/views/             Reusable views
  public/                Static images and icons
server/                 Express 5 API (TypeScript source)
  src/auth.ts            Session and admin authorization helpers
  src/index.ts           API routes and server setup
  src/db/schema.ts       Drizzle PostgreSQL schema
  src/scripts/           Device simulator
  drizzle/               SQL migrations
api/index.ts             Vercel serverless entry importing the API app
firmware/                PlatformIO ESP32 project
docs/                    Roadmaps, product notes, and implementation logs
PROJECT_DOCUMENTATION.md Extended project specification; verify claims against code
PROJECT_SECURITY_CONTEXT.md Security notes; verify against current implementation
```

## Application routes

Current route entry points are under `client/app/`:

- Public site: `/`, `/about`, `/features`, `/how-it-works`, `/gallery`, `/location`, `/developers`, `/donate`, `/contributions`
- Public dashboard: `/dashboard`, `/dashboard/overview`, `/dashboard/pledges`, `/dashboard/history`, `/dashboard/report`
- Admin entry and console: `/admin`, `/admin/login`, `/admin/overview`, `/admin/telemetry`, `/admin/pledges`, `/admin/reports`, `/admin/schedules`, `/admin/settings`

Check `client/app/` before assuming routes or their access rules. The admin layout performs client-side session checks for console pages; server endpoints must remain the security boundary.

## Stack and runtime

- Frontend: Next.js 16 App Router, React 19, TypeScript 6, Tailwind CSS 3, TanStack Query, Recharts, Framer Motion, Radix UI components, and Lucide icons.
- Backend: Node.js, Express 5, TypeScript, PostgreSQL (`pg`), Drizzle ORM/schema and SQL migrations, Zod validation.
- Firmware: PlatformIO, ESP32-S3 Arduino framework, ArduinoJson, ESP32Servo, HX711.
- Development ports: frontend `3001`, API `3000`.
- In development, `client/next.config.ts` proxies `/api/*` to `API_PROXY_ORIGIN` (defaults to `http://localhost:3000`). Production does not use this Next rewrite.
- Vercel config rewrites `/api/*` to `/api/index`; `api/index.ts` imports the Express app from `server/src/index`.

Install dependencies in `client/` and `server/` if needed. Start each in its own terminal:

```powershell
cd server
npm run dev
```

```powershell
cd client
npm run dev
```

Useful scripts:

```text
client: npm run lint | npm run typecheck | npm run build
server: npm run build | npm run simulate
```

The configured `test` scripts currently print that no tests are specified and exit with failure; do not report them as a working test suite.

## API capabilities

The current API in `server/src/index.ts` includes:

- Auth/session: session status, development login, admin login, password change, logout.
- Station data: readings ingestion, station listing/details/latest reading, alerts, schedules, analytics.
- Admin: overview, profile, history, alerts/reports/pledges management, commands, audit, settings, station creation.
- Community: student reports and contributions/pledges.
- Device command lifecycle: admin queues food/water commands; station authenticates, polls pending commands, and acknowledges execution.

Read the route handlers and schemas before modifying request/response contracts. The API applies Zod validation, Helmet, CORS, and rate limits; preserve the existing validation/error patterns.

## Authentication and secrets

- `server/src/auth.ts` implements the `stray_safe_session` cookie as a signed HMAC-SHA256 session. Production requires `BETTER_AUTH_SECRET`; the development fallback must never be treated as production-ready.
- Admin email access is restricted by `ALLOWED_EMAIL_DOMAIN` and optionally `ADMIN_EMAILS`. Login behavior also depends on the admin record/configuration in the API and database; inspect the handlers before changing access behavior.
- Station endpoints use per-station API keys. Never expose or log API keys, session secrets, database URLs, Wi-Fi credentials, or personal contact data.
- The firmware currently has hardcoded network/API configuration. Do not copy its values into documentation or responses; if modifying provisioning, use a safe configuration approach and treat any real embedded secret as exposed.
- Use `server/.env.example` as a variable-name reference only. Keep real values in ignored local environment files or deployment secret stores. Do not assume a client `.env.example` exists.

## Data and firmware notes

- Database structures are in `server/src/db/schema.ts`; SQL migrations are in `server/drizzle/`. Check both before altering schema or queries.
- Firmware sends telemetry about food/water levels, solar voltage, battery, and motion; it polls and acknowledges commands. Current sensor functions return fixed sample values and actuator functions are placeholders, so this is not proof of working hardware integration.
- Firmware sensor helper headers include water-level and HX711 scale utilities. Verify board/pin calibration and real wiring before claiming those sensors are integrated.

## UI conventions

The visual system is defined in `client/src/index.css` and Tailwind configuration. Brand CSS variables include grape `#756BAA`, sage `#C2D198`, ivory `#FFFFEA`, wisteria `#C0AAEA`, olive `#608460`, ink `#243024`, and muted ink `#4F5E4F`. Inter and JetBrains Mono are imported in the global stylesheet; inspect the layout/styles for other font declarations.

Follow existing page/component patterns and responsive behavior. Keep the requested change narrowly scoped; avoid broad redesigns or introducing a new design system without direction.

## Working instructions

1. Inspect the relevant source, configuration, and nearby patterns before editing. Treat generated/stale documentation as advisory.
2. Preserve existing behavior and unrelated user changes. At refresh time, these files already had local edits: `client/app/admin/reports/page.tsx`, `client/app/donate/page.tsx`, and `client/src/components/SiteShell.tsx`. Do not overwrite or revert those changes.
3. Keep changes minimal and type-safe. Update directly related documentation when behavior or setup changes.
4. Validate with the smallest relevant existing command and report exactly what ran and its result. Do not imply the project was tested if no suitable test exists.
5. Never add credentials or request that the user paste secrets. Ask for sanitized configuration/errors when necessary.
