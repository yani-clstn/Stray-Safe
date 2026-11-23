# Stray Safe — Project Context & Handoff Document

> **Comprehensive Documentation:** For the complete, in-depth architectural and code-level specification, please consult [PROJECT_DOCUMENTATION.md](file:///c:/Users/DELL/stray-safe/PROJECT_DOCUMENTATION.md).

Use this document as context when assisting with the **Stray Safe** codebase. Treat the actual source code as authoritative.

---

## 1. Project Summary

**Stray Safe** is an IoT-powered smart feeding and telemetry system for stray animal welfare at **Cavite State University (CvSU) – Imus City Campus**.

The system combines:
1. **An automated, solar-powered IoT station (ESP32)** with ultrasonic kibble/water sensors, PIR motion detection, servo auger dispenser, and water pump.
2. **A Node.js + Express 5 + TypeScript backend** with PostgreSQL (Drizzle ORM) for telemetry storage, command queuing, and automated alerts.
3. **A modern Next.js 16 (App Router) + React 19 web platform** featuring real-time public telemetry, weather risk warnings, restock audit history with SHA-256 verification, and a restricted caretaker administration console.

---

## 2. Visual Design System & Brand Palette

The user interface uses the official Stray Safe brand palette:

| Token | Hex | Role |
|---|---|---|
| `--ss-grape` | `#756BAA` | Primary accent, primary CTA buttons, active states, key icons |
| `--ss-sage` | `#C2D198` | Secondary nature accent, health indicators |
| `--ss-ivory` | `#FFFFEA` | Surface canvas, light cards, page background |
| `--ss-wisteria` | `#C0AAEA` | Soft purple glows, borders, focus rings |
| `--ss-olive` | `#608460` | Secondary CTA (Pledge a Food, active links) |
| `--ss-ink` | `#243024` | Primary high-contrast text and headings |
| `--ss-muted-ink`| `#4F5E4F` | Subdued body text, subtitles, captions |

- **Dark Mode:** Deep grape-ink background (`#1a1a2e`), ivory text, and wisteria focus ring.
- **Typography:** Headings use `Syne`; body text uses `Inter`; decorative script uses `Great_Vibes`; logo display uses `Staatliches`.

---

## 3. Repository Map

```text
stray-safe/
├── client/                     # Next.js 16 App Router frontend
│   ├── app/                    # Routes: /, /about, /features, /how-it-works, /dashboard,
│   │                           # /gallery, /donate, /contributions, /developers, /location,
│   │                           # /admin-login, /admin/overview
│   ├── src/
│   │   ├── components/         # Shared UI, Navbar, SiteShell, LocationMap, WeatherCard
│   │   │   ├── dashboard/      # Telemetry components (MetricCard, Header, Sidebar, ControlPanel, ActivityLog)
│   │   │   └── ui/             # Radix UI primitives (Button, Card, Badge, Dialog)
│   │   ├── lib/                # api.ts (typed API client), queries.ts (React Query), utils.ts
│   │   └── views/              # Reusable views (AdminPage, DashboardPage, DevelopersPage)
│   ├── tailwind.config.js      # Brand colors and typography setup
│   └── next.config.ts          # Dev proxy (/api/* -> http://localhost:3000)
├── server/                     # Express 5 + TypeScript backend
│   ├── src/
│   │   ├── index.ts            # REST API entry point and IoT handlers
│   │   ├── auth.ts             # HMAC-SHA256 session cookie and admin authorization
│   │   ├── db/schema.ts        # Drizzle ORM PostgreSQL schema
│   │   └── scripts/            # simulate-device.ts (ESP32 simulation)
│   └── drizzle.config.ts
├── docs/                       # Product notes and roadmap
├── PROJECT_DOCUMENTATION.md    # Comprehensive system specification
└── PROJECT_CONTEXT.md          # This handoff summary
```

---

## 4. Security & Authentication

- **Admin Login:** Requires verified email ending in `@cvsu.edu.ph` and matching the `ADMIN_EMAILS` allowlist in `server/.env`.
- **Session Cookie:** Cryptographically signed with HMAC-SHA256 (`stray_safe_session`) and compared using `crypto.timingSafeEqual`.
- **Station Hardware Authentication:** Stations authenticate with SHA-256 hashed API keys (`Authorization: Bearer <key>` or `X-API-Key`).
- **Command Expiry:** Queued hardware commands automatically expire after 2 minutes if unacknowledged.

---

## 5. Development & Running

- **Backend:** `cd server && npm run dev` (Listens on `http://localhost:3000`)
- **Frontend:** `cd client && npm run dev` (Runs on `http://localhost:3001`)
- **Simulation:** `cd server && npm run simulate` (Simulates station readings)

> **Important:** Never expose or commit real credentials, database URLs, or API keys.
