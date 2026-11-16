# Stray Safe — Project Context

This document is a project handoff for an AI assistant. It summarizes the product and technical context; it does **not** contain the source code or credentials. Treat implementation details here as context, not a substitute for inspecting source files when they are provided.

## What the project is

**Stray Safe** is a campus animal-welfare project for Cavite State University – Imus City Campus. Its goal is to support stray cats and dogs with a solar-powered feeding station and a community-facing website. The intended station monitors food and water levels, motion/activity, and power, and can receive commands to dispense food or activate a water pump.

The project combines:

- A public information and community website.
- A telemetry dashboard for station status, activity, alerts, and manual commands.
- An administrative interface for station operations.
- An ESP32-based IoT station concept.

Do not assume the physical hardware is currently deployed or connected unless the user confirms it. Likewise, do not claim that donation payments are integrated; the donation experience may be a pledge/impact UI rather than payment processing.

## Application and routes

The web app uses **Next.js App Router**, React, TypeScript, and Tailwind CSS. Current routes include:

- `/` — landing page
- `/about` — project and mission
- `/features` — capabilities
- `/how-it-works` — system workflow
- `/dashboard` — telemetry and station controls
- `/donate` — food pledge/donation experience
- `/contributions` — community contribution activity
- `/developers` — team
- `/gallery` — project/gallery view
- `/location` — station location view
- `/admin` — administrative tools

Shared site UI is under `client/src/components/`; route-level reusable views are under `client/src/views/`. Dashboard components are under `client/src/components/dashboard/`. Next.js route entry points are under `client/app/`.

The landing page is being matched to a supplied Figma/reference design. Its visual direction is warm cream/peach with orange and sage-green accents, dark brown text, a volunteer-and-dog background photo, compact navigation, and a two-line headline. The landing headline uses the **Syne** font; the rest of the site has its own global typography. When changing the landing page, preserve the reference layout and avoid adding generic marketing sections or decoration without a request.

## Technical architecture

- **Frontend:** Next.js App Router, React, TypeScript, Tailwind CSS, Lucide icons, Recharts, and TanStack Query.
- **Backend:** Node.js + TypeScript with Express, in `server/`.
- **Data:** PostgreSQL, intended to run on Neon. Server endpoints use a PostgreSQL connection; Drizzle schema definitions are also present.
- **Telemetry flow:** A station authenticates with a station API key and posts readings to the backend. The web client fetches station data and polls periodically (currently about every 15 seconds for readings/alerts).
- **Manual commands:** Admin/web commands are submitted to the API; a station is expected to poll for pending commands and acknowledge execution.
- **Development ports:** Frontend `http://localhost:3001`; backend `http://localhost:3000`. The Next.js development server proxies `/api/*` to the backend by default.
- **Hardware concept:** ESP32 with motion, food/water level, and power sensing, plus a food-dispensing actuator and water pump. Treat exact hardware and firmware integration as subject to confirmation.

The backend has endpoints for readings, station details/latest readings, alerts, schedules, analytics, admin summaries/history/settings/audit, and queued station commands. Authentication includes station API keys and admin/session handling; development login behavior is not equivalent to production authentication.

## Repository map

```text
client/       Next.js website and dashboard
  app/        App Router routes
  src/
    components/ Shared UI and dashboard components
    lib/        API client and TanStack Query hooks
    views/      Reusable route/page implementations
server/       Express API and database access
docs/         Product notes and roadmap
```

## Running and checking the project

Install dependencies separately in `client/` and `server/`. In two terminals:

```powershell
cd server
npm run dev
```

```powershell
cd client
npm run dev
```

Frontend checks (run from `client/`):

```powershell
npm run lint
npm run typecheck
npm run build
```

The backend needs correctly configured environment variables and a reachable database for API-backed features. Use the repository's `.env.example` files as templates. **Never paste or commit actual credentials, API keys, session secrets, or database URLs into a chat or this document.**

## Collaboration notes for an AI assistant

1. Do not assume you can see the repository. This document is context only; ask the user to share the relevant file, error text, or a small code excerpt before proposing code-specific edits.
2. Keep changes narrowly scoped, follow existing component and styling patterns, and preserve the design reference.
3. Distinguish implemented behavior from planned hardware/product capabilities. Ask before treating a mock/demo flow as production-ready.
4. For API/backend work, consider the database, authentication, and device command lifecycle; surface missing configuration instead of inventing success behavior.
5. Avoid requesting secrets. Ask for redacted errors and sanitized configuration names/values when needed.
6. When changing code, recommend or run the smallest relevant lint, typecheck, build, or test command and report what was actually verified.
