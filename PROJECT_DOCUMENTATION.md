# Stray Safe — Comprehensive Technical Specification & System Documentation

> **Target Audience:** AI Assistants, Software Engineers, Hardware Engineers, and System Architects.  
> **Repository Root:** `c:\Users\DELL\stray-safe`  
> **Last Updated:** November 2026  
> **Project Version:** 2.0 (Modernized Next.js App Router + Express + Drizzle + Unified Brand Palette)

---

## 1. Executive Summary & Purpose

**Stray Safe** is an end-to-end, IoT-powered campus animal welfare telemetry station and community platform developed for **Cavite State University (CvSU) – Imus City Campus**. 

The system solves the challenge of campus stray dog and cat care through two synchronized pillars:
1. **Automated, Solar-Powered IoT Telemetry Station (Hardware):** Deployed on campus grounds (Gate 2) to dispense portion-controlled kibble on schedule or via verified caretaker command, monitor and refill water reserves via automatic pump cycles, detect campus animal presence via PIR/IR motion sensors, and operate off-grid using solar telemetry.
2. **Transparent Community & Caretaker Web Platform (Software):** A full-stack web application providing live public telemetry, weather risk advisories, transparent community food donation pledge tracking, audited restock logs with cryptographic commit verification, and a secure caretaker administration console for hardware overrides.

---

## 2. System Architecture & Monorepo Structure

The project is structured as a TypeScript monorepo with distinct separation between client and server:

```text
stray-safe/
├── client/                     # Next.js 16 + React 19 App Router Frontend
│   ├── app/                    # Next.js App Router route hierarchy
│   │   ├── page.tsx            # Public Landing Page (Smart Care for Campus Strays)
│   │   ├── about/page.tsx      # Mission & Challenge Overview
│   │   ├── features/page.tsx   # Interactive hardware features carousel
│   │   ├── how-it-works/       # 3-step community-to-station workflow
│   │   ├── dashboard/          # Public station telemetry dashboard
│   │   ├── gallery/page.tsx    # Campus Stray Spotlight (clothespin polaroid marquee)
│   │   ├── donate/page.tsx     # In-kind food pledge calculator & mock payment QR
│   │   ├── contributions/      # Public restock timeline with verified logs
│   │   ├── developers/page.tsx # CvSU student development team spotlight
│   │   ├── location/page.tsx   # Interactive campus grounds map & station pin
│   │   ├── admin-login/        # Authorized administrator email sign-in
│   │   ├── admin/overview/     # Caretaker console (mutations, overrides, schedules)
│   │   ├── layout.tsx          # Root client layout (fonts, providers, metadata)
│   │   └── template.tsx        # Route transition animation wrapper
│   ├── src/
│   │   ├── components/         # Shared presentation & feature components
│   │   │   ├── Navbar.tsx      # Desktop & mobile responsive header navigation
│   │   │   ├── SiteShell.tsx   # Global persistent layout & branded footer
│   │   │   ├── CampusWeatherCard.tsx # OpenWeatherMap API CvSU weather status
│   │   │   ├── DonateExperience.tsx  # In-kind donation pledge experience
│   │   │   ├── LocationMap.tsx # Stylized interactive canvas of campus station
│   │   │   ├── ThemeToggle.tsx # Dark / light mode toggle switch
│   │   │   ├── dashboard/      # Telemetry widgets (MetricCard, Header, Sidebar, ControlPanel, ActivityLog)
│   │   │   └── ui/             # Radix UI + Tailwind design primitives (Button, Card, Badge, Dialog)
│   │   ├── lib/
│   │   │   ├── api.ts          # Typed HTTP client for all backend endpoints
│   │   │   ├── queries.ts      # TanStack Query hooks with automatic polling
│   │   │   └── utils.ts        # Tailwind class merging utility (`cn`)
│   │   ├── views/              # Reusable route views (AdminPage, DashboardPage, etc.)
│   │   └── index.css           # Tailwind base styles, keyframes, and CSS custom properties
│   ├── public/                 # Static assets, logos, and campus photography
│   ├── tailwind.config.js      # Tailwind CSS configuration with brand design tokens
│   ├── next.config.ts          # Next.js configuration & `/api/*` dev proxy to port 3000
│   └── tsconfig.json           # Client TypeScript configuration
│
├── server/                     # Node.js + Express 5 + TypeScript Backend
│   ├── src/
│   │   ├── index.ts            # Express server, route controllers, and IoT handlers
│   │   ├── auth.ts             # HMAC-SHA256 signed session engine, cookies, and admin guards
│   │   ├── db/
│   │   │   ├── schema.ts       # Drizzle ORM PostgreSQL schema definitions
│   │   │   └── index.ts        # Database connection pool setup (pg / Neon serverless)
│   │   └── scripts/
│   │       └── simulate-device.ts # ESP32 station hardware mock & telemetry simulator
│   ├── drizzle.config.ts       # Drizzle Kit migration & introspect configuration
│   └── package.json            # Server dependencies and scripts
│
├── docs/                       # Product architecture, requirements, and hardware specs
├── PROJECT_CONTEXT.md          # Quick handoff context
├── PROJECT_DOCUMENTATION.md    # This exhaustive specification document
├── vercel.json                 # Monorepo serverless deployment configuration
└── package.json                # Workspace root package manifest
```

---

## 3. Visual Design System & Color Palette

The user interface has been customized with a cohesive, nature-inspired palette:

### 3.1 CSS Custom Properties (`client/src/index.css`)
```css
@layer base {
  :root {
    --ss-grape: #756BAA;      /* Primary Brand Accent (Buttons, Active Icons, Highlights) */
    --ss-sage: #C2D198;       /* Secondary Nature Accent (Pills, Gauges, Success) */
    --ss-ivory: #FFFFEA;      /* Canvas Surface (Primary light background & cards) */
    --ss-wisteria: #C0AAEA;   /* Soft Purple Tint (Radial glows, subtle borders, focus rings) */
    --ss-olive: #608460;      /* Secondary Action CTA (Pledge buttons, active green states) */
    --ss-ink: #243024;        /* Deep Foreground Text (Headings, primary typography) */
    --ss-muted-ink: #4F5E4F;  /* Subdued Foreground Text (Captions, subtitles, secondary metadata) */
  }

  .bg-stray-canvas {
    background:
      radial-gradient(circle at top right, rgba(192, 170, 234, 0.28), transparent 42%),
      radial-gradient(circle at bottom left, rgba(194, 209, 152, 0.35), transparent 48%),
      #FFFFEA;
  }

  .dark {
    --background: 252 20% 10%;        /* Deep grape-ink background (#1a1a2e) */
    --foreground: 60 100% 97%;        /* Ivory text (#FFFFEA) */
    --card: 252 18% 14%;              /* Dark card background */
    --card-foreground: 60 100% 97%;   /* Bright ivory text inside cards */
    --primary: 263 36% 55%;           /* Grape (#756BAA) for interactive elements */
    --primary-foreground: 60 100% 97%;
    --muted: 252 15% 20%;
    --muted-foreground: 84 28% 70%;   /* Sage-tinted muted text */
    --border: 252 15% 24%;
    --ring: 270 55% 73%;              /* Wisteria (#C0AAEA) focus rings */
  }
}
```

### 3.2 Tailwind Color Tokens (`client/tailwind.config.js`)
Components can reference colors directly via Tailwind utilities:
- `bg-ss-grape`, `text-ss-grape`, `border-ss-grape` (`var(--ss-grape)`)
- `bg-ss-sage`, `text-ss-sage`, `border-ss-sage` (`var(--ss-sage)`)
- `bg-ss-ivory`, `text-ss-ivory`, `border-ss-ivory` (`var(--ss-ivory)`)
- `bg-ss-wisteria`, `text-ss-wisteria`, `border-ss-wisteria` (`var(--ss-wisteria)`)
- `bg-ss-olive`, `text-ss-olive`, `border-ss-olive` (`var(--ss-olive)`)
- `bg-ss-ink`, `text-ss-ink`, `border-ss-ink` (`var(--ss-ink)`)
- `bg-ss-muted-ink`, `text-ss-muted-ink` (`var(--ss-muted-ink)`)

### 3.3 Typography
- **Headings & Impact Text:** `Syne` (`font-bold`, geometric modern sans)
- **Primary Body Font:** `Inter` (neutral, legible across mobile and desktop displays)
- **Decorative Script Accents:** `Great_Vibes` (handwritten cursive for spotlight terms)
- **Branding / Display:** `Staatliches` (clean uppercase display font for logos)
- **Monospace Telemetry & Hashes:** `JetBrains Mono`

---

## 4. Frontend Architecture & Pages

The frontend is built on **Next.js 16 (App Router)** with React 19, server rendering where applicable, and dynamic client components for telemetry, carousel, and map interactions.

### 4.1 Route Catalog
| Route | Access | Purpose |
|---|---|---|
| `/` | Public | Hero landing section with two-tone headline, value proposition, and quick action links. |
| `/about` | Public | Background on campus stray challenges and the IoT telemetry station solution. |
| `/features` | Public | Autoplay & touch-navigable carousel highlighting smart dispensing, telemetry, solar autonomy, and transparency. |
| `/how-it-works` | Public | 3-step carousel illustrating: (1) Pledge donation, (2) Drop-off verification, (3) Live hopper telemetry tracking. |
| `/dashboard` | Public | Station telemetry dashboard: live hopper & water gauges, weather advisory, weekly visit charts, simulated manual controls, and live activity stream. |
| `/gallery` | Public | **Campus Stray Spotlight**: Continuous horizontal marquee animation of campus cats (Mochi, Kibble, Tofu, etc.) hung from a clothesline with wooden pins and polaroid frames. |
| `/donate` | Public | In-kind donation pledge experience: interactive tier selector (1kg, 3kg, 5kg), supply progress tracker, and sample payment/QR modal. |
| `/contributions` | Public | Public restock audit timeline: date filtering, donor names, verified restock weights, and SHA-256 commit verification badges. |
| `/developers` | Public | Spotlight cards for the 4 student developers behind hardware, firmware, backend, and UI/UX. |
| `/location` | Public | Stylized campus map pinpointing CvSU Imus Gate 2 station location with interactive zoom controls. |
| `/admin-login` | Restricted | Authorized administrator login form enforcing `@cvsu.edu.ph` email domains. |
| `/admin/overview` | Admin Only | Caretaker console: station switcher, food/water telemetry charts, instant dispense trigger, threshold configuration, feeding schedule editor, and audit logs. |

### 4.2 Data Fetching & Polling Strategy
- Frontend uses `@tanstack/react-query` combined with a strongly-typed API client in `client/src/lib/api.ts`.
- **Public Dashboard Polling:** Station telemetry queries refetch every **15 seconds** to reflect live dispensing and water levels without requiring manual page reloads.
- **Admin Console Polling:** Admin queries refetch every **10 seconds** to poll pending command execution statuses (`pending` -> `executed` or `failed`).
- **Weather Widget:** Integrates with the OpenWeatherMap API for coordinates `lat=14.4297&lon=120.9367` (CvSU Imus Campus), calculating real-time heat indexes and rain advisories.

---

## 5. Backend Architecture & REST API

The backend is built with **Node.js, Express 5, and TypeScript**, interacting with PostgreSQL via **Drizzle ORM** and native connection pooling (`pg.Pool`).

### 5.1 REST API Specification

#### Station Telemetry & Hardware Endpoints
- `POST /api/stations/:id/readings`
  - **Auth:** Requires Station API Key (`Bearer <token>` or `X-API-Key`).
  - **Payload:**
    ```json
    {
      "foodLevel": 78,
      "waterLevel": 92,
      "solarVoltage": 13.8,
      "batteryPercentage": 96.5,
      "motionEvent": false
    }
    ```
  - **Behavior:** Persists readings in `readings` table. Automatically checks `settings` thresholds (`lowFoodThreshold`, `lowWaterThreshold`, `lowBatteryThreshold`). If a reading breaches a threshold, an active alert is generated in `alerts`.
- `GET /api/stations/:id` — Fetches station metadata, current operating status, and latest readings.
- `GET /api/stations/:id/latest` — Lightweight polling endpoint returning current levels and connection status.
- `GET /api/stations/:id/commands/pending`
  - **Auth:** Requires Station API Key.
  - **Behavior:** Returns unexpired pending commands (`device_commands`) queued by caretakers. Auto-expires commands older than 2 minutes.
- `POST /api/stations/:id/commands/:commandId/ack`
  - **Auth:** Requires Station API Key.
  - **Payload:** `{ "status": "executed" | "failed", "gramsDispensed": 100, "error": null }`
  - **Behavior:** Updates command status and logs a `feeding_events` entry if kibble was delivered.

#### Public Community Endpoints
- `GET /api/contributions` — Returns list of verified community food restocks.
- `POST /api/contributions` — Records a community food pledge.
- `GET /api/stations/:id/analytics` — Provides 7-day visit metrics and food consumption area-chart trends.
- `GET /api/stations/:id/history` — Returns recent dispense events (schedule vs. motion vs. manual).

#### Admin Caretaker Console Endpoints (`requireAdmin` Guard)
- `GET /api/admin/overview` — Aggregates all stations with health, levels, and battery percentages.
- `POST /api/admin/command`
  - **Payload:** `{ "stationId": "station-01", "type": "food" | "water", "grams": 100 }`
  - **Behavior:** Queues a 2-minute time-to-live command in `device_commands`. Writes to `admin_audit_log`.
- `GET /api/admin/alerts` — Retrieves active/unresolved station alerts.
- `POST /api/stations/:id/alerts/:alertId/resolve` — Resolves an alert with admin email stamping.
- `GET /api/admin/settings` & `PUT /api/admin/settings` — Retrieves and updates threshold and cooldown settings.
- `GET /api/admin/audit` — Retrieves chronological administrator activity log.
- `GET /api/stations/:id/schedule` & `PUT /api/stations/:id/schedule` — Configures automated timed feeding cycles.

---

## 6. Security & Authentication Architecture

### 6.1 Administrator Authentication
Admin security is managed through signed, encrypted session cookies and strict domain allowlists:
1. **Domain Validation:** Only emails ending in `@cvsu.edu.ph` (configurable via `ALLOWED_EMAIL_DOMAIN`) are admitted.
2. **Administrator Allowlist:** The normalized lowercase email must exist within the comma-separated `ADMIN_EMAILS` environment variable.
3. **Session Cookie Signing:**
   - Session data: `{ "email": "administrator@cvsu.edu.ph", "emailVerified": true }` encoded as base64url.
   - Signature: HMAC-SHA256 signature generated with `BETTER_AUTH_SECRET`.
   - Security: Verified using `crypto.timingSafeEqual` to eliminate timing attack vectors.
   - Cookie Attributes: `HttpOnly`, `Path=/`, `Max-Age=28800` (8 hours), `SameSite=Lax` (or `None; Secure` in production).
4. **Local Password Hashing:** Admin accounts in PostgreSQL store passwords hashed with `bcryptjs` (salt rounds >= 10).

### 6.2 IoT Station Authentication
- Stations authenticate using high-entropy API keys passed in the `Authorization: Bearer <key>` or `X-API-Key` headers.
- The raw key is never stored in plain text; the database stores `api_key_hash` generated via SHA-256 (`crypto.createHash("sha256").update(key).digest("hex")`).
- Commands queued for stations have a strict **2-minute expiration TTL** (`expiresAt`) to prevent replay attacks or stale executions after station offline recovery.

### 6.3 Input Validation & CORS
- All API inputs are strictly validated against **Zod** schemas (`commandSchema`, `readingSchema`, `stationIdSchema`, etc.).
- Cross-Origin Resource Sharing (CORS) uses an exact origin allowlist with credentials. It includes localhost and the production Vercel origin; `CLIENT_ORIGIN` may contain additional comma-separated frontend origins (including exact Vercel preview/custom domains).

---

## 7. Database Schema & Data Models (PostgreSQL / Drizzle ORM)

Located in `server/src/db/schema.ts`:

```typescript
// 1. Station Registry
export const stations = pgTable("stations", {
  id: text("id").primaryKey(),                     // e.g., "station-01"
  name: text("name").notNull(),                   // "CvSU Imus Gate 2 Station"
  location: text("location").notNull(),           // "Campus Grounds"
  apiKeyHash: text("api_key_hash").notNull(),     // SHA-256 hash of station secret
  createdAt: timestamp("created_at").defaultNow(),
});

// 2. Telemetry Readings Log
export const readings = pgTable("readings", {
  id: serial("id").primaryKey(),
  stationId: text("station_id").references(() => stations.id),
  foodLevel: integer("food_level").notNull(),       // Ultrasonic percentage 0-100%
  waterLevel: integer("water_level").notNull(),     // Float / ultrasonic percentage 0-100%
  solarVoltage: integer("solar_voltage").notNull(), // Solar panel output (e.g., 12V-18V)
  batteryPercentage: real("battery_percentage").notNull(), // Battery charge 0-100%
  motionEvent: boolean("motion_event").default(false),     // PIR trigger flag
  recordedAt: timestamp("recorded_at").defaultNow(),
});

// 3. System & Threshold Alerts
export const alerts = pgTable("alerts", {
  id: serial("id").primaryKey(),
  stationId: text("station_id").references(() => stations.id),
  type: text("type").notNull(),                     // "LOW_FOOD" | "LOW_WATER" | "LOW_BATTERY"
  message: text("message").notNull(),
  resolved: boolean("resolved").default(false).notNull(),
  resolvedAt: timestamp("resolved_at"),
  resolvedBy: text("resolved_by"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// 4. Automated Feeding Schedules
export const feedingSchedules = pgTable("feeding_schedules", {
  id: serial("id").primaryKey(),
  stationId: text("station_id").references(() => stations.id),
  timeOfDay: text("time_of_day").notNull(),         // e.g. "08:00", "17:30" (24hr)
  portionGrams: integer("portion_grams").notNull(), // Dispense amount per trigger
  active: boolean("active").default(true),
});

// 5. Dispense Event Audit
export const feedingEvents = pgTable("feeding_events", {
  id: serial("id").primaryKey(),
  stationId: text("station_id").references(() => stations.id),
  triggeredBy: text("triggered_by").notNull(),      // "schedule" | "motion" | "manual"
  grams: integer("grams"),
  requestedBy: text("requested_by"),                // Admin email or "system"
  occurredAt: timestamp("occurred_at").defaultNow(),
});

// 6. Device Command Queue
export const deviceCommands = pgTable("device_commands", {
  id: text("id").primaryKey(),                      // UUID / CUID
  stationId: text("station_id").references(() => stations.id).notNull(),
  type: text("type").notNull(),                     // "food" | "water"
  grams: integer("grams").notNull(),
  status: text("status").notNull().default("pending"), // "pending" | "executed" | "failed" | "expired"
  requestedBy: text("requested_by").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  executedAt: timestamp("executed_at"),
  error: text("error"),
});

// 7. Administrator Registry
export const admins = pgTable("admins", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// 8. Admin Audit Trail
export const adminAuditLog = pgTable("admin_audit_log", {
  id: serial("id").primaryKey(),
  adminEmail: text("admin_email").notNull(),
  action: text("action").notNull(),                 // e.g. "DISPENSE_FOOD", "UPDATE_THRESHOLD"
  stationId: text("station_id").references(() => stations.id),
  details: jsonb("details").notNull().default({}),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// 9. Dynamic System Configuration
export const settings = pgTable("settings", {
  key: text("key").primaryKey(),                    // e.g. "lowFoodThreshold", "hopperCapacityGrams"
  value: text("value").notNull(),
  updatedBy: text("updated_by"),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
```

---

## 8. IoT Station & Hardware Integration Spec

The physical station design incorporates off-grid solar telemetry and physical fail-safes:

### 8.1 Hardware Components
- **Microcontroller:** ESP32 NodeMCU (Wi-Fi 802.11 b/g/n, dual-core 240 MHz).
- **Sensors:**
  - Ultrasonic Transducers (HC-SR04 / JSN-SR04T waterproof): Measures kibble hopper volume and water reservoir level.
  - PIR Sensor (HC-SR501): Detects animal approach in front of the feeding tray.
  - Analog Voltage Divider: Monitors solar panel voltage and 12V LiFePO4 battery state-of-charge.
- **Actuators:**
  - Continuous Rotation High-Torque Servo Motor (MG996R): Drives an Archimedes auger screw to dispense dry kibble.
  - 12V Submersible Mini Water Pump: Driven via relay module to top up the drinking bowl from the clean reservoir.
- **Power System:**
  - 50W Monocrystalline Solar Panel + MPPT Solar Charge Controller + 12V 12Ah LiFePO4 battery pack.

### 8.2 Station Operation Cycle (Firmware Loop)
1. **Sleep / Wake Cycle:** Wakes every 30 seconds or upon PIR motion interrupt.
2. **Sensor Sampling:** Reads ultrasonic levels, battery voltage, and solar output.
3. **Telemetry Posting:** Sends HTTP `POST /api/stations/:id/readings` with station API key.
4. **Command Polling:** Requests `GET /api/stations/:id/commands/pending`.
5. **Actuator Execution:** If a command is returned (e.g. `food`, 100g), pulses the servo auger for the calibrated duration, then posts acknowledgment to `.../commands/:id/ack`.
6. **Schedule Check:** Compares RTC time against onboard cached schedule; dispenses automatically if offline.

---

## 9. Environment Variables & Configuration

### 9.1 Server Configuration (`server/.env`)
```ini
PORT=3000
NODE_ENV=development
CLIENT_ORIGIN=http://localhost:3001,https://stray-safe-telemetry.vercel.app
DATABASE_URL=postgresql://user:password@ep-sample-pooler.us-east-2.aws.neon.tech/stray_safe?sslmode=require
BETTER_AUTH_SECRET=development-only-secret-change-in-production-min-32-chars
ALLOWED_EMAIL_DOMAIN=cvsu.edu.ph
ADMIN_EMAILS=admin@cvsu.edu.ph,administrator@cvsu.edu.ph
MAX_MANUAL_PORTION_GRAMS=300
```

### 9.2 Client Configuration (`client/.env.local`)
```ini
# Optional. Leave unset for same-origin /api on the unified Vercel deployment.
# Locally, use the Next dev origin or leave unset to use its /api proxy.
# NEXT_PUBLIC_API_URL=http://localhost:3001/api
NEXT_PUBLIC_WEATHER_API_KEY=your_openweathermap_api_key
```

---

## 10. Running, Building & Developing

### 10.1 Local Development Setup

In two separate terminals:

**Terminal 1 — Backend API:**
```powershell
cd server
npm install
npm run dev
# Server listens on http://localhost:3000
```

**Terminal 2 — Frontend Application:**
```powershell
cd client
npm install
npm run dev
# Next.js app runs on http://localhost:3001 (proxies /api/* -> :3000)
```

**Terminal 3 (Optional) — IoT Hardware Simulator:**
```powershell
cd server
npm run simulate
# Posts simulated sensor readings and polls commands for station-01
```

### 10.2 Quality & Build Verification
```powershell
# From client/
npm run typecheck   # Validates all TypeScript types
npm run lint        # Runs ESLint checks
npm run build       # Produces optimized production Next.js build
```

---

## 11. Handoff Notes for Subsequent AI Assistants

1. **Brand Palette Preservation:** Do not revert to generic warm orange/brown colors. Always utilize the brand tokens: Grape (`#756BAA`), Sage (`#C2D198`), Ivory (`#FFFFEA`), Wisteria (`#C0AAEA`), Olive (`#608460`), Ink (`#243024`), and Muted Ink (`#4F5E4F`).
2. **Next.js App Router Structure:** Public pages are routed under `client/app/`. Do not introduce legacy React-Vite routing (`react-router-dom`) or `App.tsx`.
3. **Caretaker Security:** Never bypass the domain restriction (`@cvsu.edu.ph`) or the signed session verification in `server/src/auth.ts`.
4. **Hardware Realism:** The physical ESP32 station is an active hardware prototype. Treat mock telemetry and device simulations as development tools while preserving production database readiness.
5. **No Secrets in Output:** Never display real credentials, database strings, or API secrets in AI responses or commits.
