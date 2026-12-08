// server/src/db.ts
// The one and only database pool. It loads server/.env itself so DATABASE_URL
// is always set before the pool is created, and scripts can import it without
// starting the Express server.
import dotenv from "dotenv";
import path from "node:path";
import { Pool } from "@neondatabase/serverless";

dotenv.config({ path: path.resolve(__dirname, "../.env") });

function cleanDatabaseUrl(raw: string | undefined): string | undefined {
  if (!raw) return raw;
  try {
    const parsed = new URL(raw.trim());
    parsed.searchParams.delete("channel_binding");
    return parsed.toString();
  } catch {
    return raw.trim();
  }
}

// Neon's driver connects over a WebSocket on port 443 and handles TLS itself,
// so the old pg-only options (ssl, keepAlive) are intentionally gone.
export const pool = new Pool({
  connectionString: cleanDatabaseUrl(process.env.DATABASE_URL),
  connectionTimeoutMillis: 15000,
  idleTimeoutMillis: 30000,
  max: 5,
});

pool.on("error", (err: Error) => {
  console.error("[PG Pool Error]", err);
});