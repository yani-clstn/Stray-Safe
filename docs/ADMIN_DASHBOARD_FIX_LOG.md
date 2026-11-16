# STRAY SAFE — Admin Dashboard Fix Log

**Date:** November 2, 2026
**Scope:** Local development (`http://localhost:5173/admin`), Express server + Neon Postgres
**Starting symptom:** `/admin` showed "No stations are available."

---

## 1. Summary

| # | Problem | Root cause | Fix | Status |
|---|---------|-----------|-----|--------|
| 1 | SQL Editor said `stations` does not exist | Neon SQL Editor was on the default `neondb` database; the app tables live in the **`telemetry`** database | Use `telemetry` in the SQL Editor; `DATABASE_URL` must end in `/telemetry` | Resolved (overview returns `station-01`) |
| 2 | `/api/admin/*` returned `401 Authentication required` while `/api/auth/session` said `isAdmin: true` | Session cookie was set **without a `Path`**, so the browser defaulted it to `/api/auth` and never sent it to `/api/admin/*` | Add `Path=/` in `setSession` (`server/src/auth.ts`) | Fixed and verified |
| 3 | Red `{"error":"Internal server error"}` banner on `/admin` | `GET /api/admin/alerts` queries an `alerts` table that does not exist in `telemetry` (it is used via raw SQL but was never in `schema.ts` or a migration) | Create the `alerts` table (SQL below) | **Apply and verify** |
| 4 | Cards show `--` and "0 offline" | `station-01` has no readings; its `api_key_hash` is still the placeholder `hash_key_placeholder`, so a device/simulator cannot authenticate | Set a real SHA-256 key hash, run the simulator | Pending |
| 5 | `/api/admin/settings` returns `{}` | No default settings rows stored | Add explicit defaults (see Remaining work) | Pending |

---

## 2. Fix details

### 2.1 Wrong database (`neondb` vs `telemetry`)

Neon creates a default database called `neondb` on every branch. The project's tables (`stations`, `readings`, `feeding_events`, `feeding_schedules`, `device_commands`, `admin_audit_log`, `settings`) are in **`telemetry`**.

- In the Neon SQL Editor, use the database dropdown at the top and select **telemetry**.
- In `server/.env`, `DATABASE_URL` must point to the same database (the connection string ends in `/telemetry?sslmode=require`). Get it from Neon → **Connect** → choose database `telemetry`.
- Do **not** run `drizzle-kit push` against this database. The tables already exist, and `push` can drop columns that are not in `schema.ts`.

### 2.2 Session cookie path (the 401 bug)

A cookie without a `Path` attribute defaults to the directory of the URL that set it. The cookie was set by `POST /api/auth/dev-login`, so its path became `/api/auth`. Browsers only send a cookie to URLs under its path, so it reached `/api/auth/session` but not `/api/admin/overview`.

`server/src/auth.ts`, in `setSession`:

```ts
// Before
`${SESSION_COOKIE}=${createSessionCookie(email)}; Max-Age=28800; HttpOnly; SameSite=${sameSite}${secure}`

// After
`${SESSION_COOKIE}=${createSessionCookie(email)}; Path=/; Max-Age=28800; HttpOnly; SameSite=${sameSite}${secure}`
```

After changing it: restart the server, delete the old `stray_safe_session` cookie (DevTools → Application → Cookies), and log in again. The new cookie's **Path** column should read `/`.

`requireAdmin` and `sessionFromRequest` were correct and needed no change.

### 2.3 Missing `alerts` table

The code queries `alerts` with raw SQL (`server/src/index.ts`, around lines 137-153 and 231-237). It reads `resolved`, `resolved_at`, `resolved_by`, and filters by `station_id` and `type`. Run this in the Neon SQL Editor with **telemetry** selected:

```sql
CREATE TABLE IF NOT EXISTS alerts (
  id serial PRIMARY KEY,
  station_id text NOT NULL REFERENCES stations(id),
  type text NOT NULL,
  message text NOT NULL,
  resolved boolean NOT NULL DEFAULT false,
  resolved_at timestamp,
  resolved_by text,
  created_at timestamp NOT NULL DEFAULT now()
);
```

> The `message` column name is an assumption. Check the `SELECT` lists in `index.ts` (lines 137-146 and 231-240). If the code reads a different name (for example `description`), rename it:
> `ALTER TABLE alerts RENAME COLUMN message TO description;`

Also check whether anything inserts alerts: `grep -n "INTO alerts" server/src/index.ts`. If nothing does, the table will exist but no alerts will ever be raised (see Remaining work).

---

## 3. Running the project

The server loads its env file with `path.resolve(process.cwd(), "server/.env")`, so **start it from the repo root**:

```bash
cd ~/stray-safe
npm --prefix server run dev      # terminal 1 (API on :3000)
npm --prefix client run dev      # terminal 2 (UI on :5173)
```

Starting it from inside `server/` makes it look for `server/server/.env`.

### Local login (development only)

```js
// Run in the browser console on localhost:5173
fetch('/api/auth/dev-login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  credentials: 'include',
  body: JSON.stringify({ email: 'your-admin-email@cvsu.edu.ph' })
}).then(r => r.json()).then(console.log)
```

The email must match an entry in `ADMIN_EMAILS` exactly (lowercase) and end in `ALLOWED_EMAIL_DOMAIN`.

### Station key and simulator (Git Bash)

```bash
# 1. Generate a key, then hash it (hash salt + key instead if the server salts hashes:
#    grep -rn createHash server/src)
node -e "console.log(require('crypto').randomBytes(24).toString('hex'))"
node -e "console.log(require('crypto').createHash('sha256').update('PASTE-KEY-HERE').digest('hex'))"
```

```sql
-- 2. Neon SQL Editor, telemetry database
UPDATE stations SET api_key_hash = '<your-hash>' WHERE id = 'station-01';
```

```bash
# 3. Run the simulator with the plaintext key (use export in Git Bash, not $env:)
export STATION_API_KEY="PASTE-KEY-HERE"
npm --prefix server run simulate
```

Never store the plaintext key in the database or commit it.

---

## 4. Verification checklist

Open these while logged in as an admin:

| URL | Expected |
|-----|----------|
| `/api/auth/session` | `{"user":{...},"isAdmin":true}` |
| `/api/admin/overview` | JSON array containing `station-01` (reading fields are `null` until the simulator runs) |
| `/api/admin/alerts` | `[]` (after the `alerts` table exists) |
| `/api/admin/stations/station-01/history` | `{"page":1,"limit":25,"items":[]}` |
| `/api/admin/commands/station-01` | `[]` |
| `/api/admin/audit` | `[]` |
| `/api/admin/settings` | `{}` for now |

Then on `/admin`: the red error banner is gone, and after the simulator runs, the station card shows food/water/battery and "online". Try a manual dispense and confirm it goes pending → executed and appears in the history as `manual`.

Troubleshooting guide:

- `401 Authentication required` → not logged in, or cookie Path is not `/`. Delete the cookie and log in again.
- `403` → email is not in `ADMIN_EMAILS` or does not match `ALLOWED_EMAIL_DOMAIN`.
- `[]` from overview → the app is reading a database with no stations; check `DATABASE_URL`.
- `500` → read the error in the server terminal (usually a missing table or column).

---

## 5. Remaining work

1. **Create the `alerts` table** (section 2.3) and confirm `/api/admin/alerts` returns `[]`.
2. **Set a real `api_key_hash`** for `station-01` and run the simulator.
3. **Add `alerts` to `server/src/db/schema.ts`** plus an additive migration so it is versioned with the rest of the schema.
4. **Raise alerts automatically** in the readings handler when food/water/battery cross thresholds (only one open alert per type per station).
5. **Seed default settings** (hopper capacity, thresholds, portion limits) so `/api/admin/settings` is not empty.
6. **Show real errors in the UI.** `AdminPage` should display 401/403/500 states distinctly. A swallowed 401 is most likely why the page first said "No stations are available."
7. **Real authentication.** `/api/auth/dev-login` has no password; it is only safe because it is disabled when `NODE_ENV=production`. Replace it with Better Auth Google OAuth before the defense, keeping the domain check, verified email, and exact `ADMIN_EMAILS` allowlist.
8. **Vercel deployment.** The server is Express, which needs a serverless entry point to run on Vercel. Set `NODE_ENV=production`, use `SameSite=None; Secure` cookies (already handled in `setSession`), and configure `CLIENT_ORIGIN` for cross-origin credentials.
9. **Automated tests** for 401/403, command expiry, duplicate pending commands, and manual feeding history.