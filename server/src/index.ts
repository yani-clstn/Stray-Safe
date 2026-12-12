import dotenv from "dotenv";
import path from "node:path";
import express, { type Request, type Response, type NextFunction } from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { Pool } from "pg";

import { z } from "zod";
import {
  clearSession,
  getSession,
  isAllowedEmail,
  isAuthorizedAdmin,
  requireAdmin,
  setSession,
} from "./auth.js";
import { extractRecipientEmail, sendBrevoEmail } from "./lib/brevo.js";

dotenv.config({ path: path.resolve(__dirname, "../.env") });

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl:
    process.env.NODE_ENV === "production" || process.env.DATABASE_URL?.includes("neon.tech")
      ? { rejectUnauthorized: false }
      : false,
});

pool.on("error", (err) => {
  console.error("[DB POOL] Idle client error:", err.message);
});

try {
  if (process.env.DATABASE_URL) {
    console.log("[DB] Target host:", new URL(process.env.DATABASE_URL).hostname);
  } else {
    console.warn("[DB] DATABASE_URL is missing or empty");
  }
} catch {
  console.warn("[DB] DATABASE_URL is not a valid URL");
}

if (process.env.NODE_ENV === "production" && !process.env.BETTER_AUTH_SECRET?.trim()) {
  throw new Error("BETTER_AUTH_SECRET must be configured in production.");
}

const app = express();
app.set("trust proxy", 1);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
    contentSecurityPolicy: false, // Configured on Next.js frontend / edge; JSON API doesn't serve HTML
  }),
);

const configuredClientOrigins = (process.env.CLIENT_ORIGIN ?? "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean)
  .flatMap((origin) => {
    try {
      return [new URL(origin).origin];
    } catch {
      console.warn(`[CORS] Ignoring invalid CLIENT_ORIGIN entry: ${origin}`);
      return [];
    }
  });
const allowedClientOrigins = new Set([
  "http://localhost:3001",
  "http://10.148.26.82:3001",
  "http://10.21.208.82:3001",
  ...(process.env.NODE_ENV !== "production"
    ? ["http://10.148.26.82:3000", "http://10.21.208.82:3000"]
    : []),
  "https://stray-safe-telemetry.vercel.app",
  ...configuredClientOrigins,
]);
app.use(cors({
  origin: (origin, callback) => callback(null, !origin || allowedClientOrigins.has(origin)),
  credentials: true,
}));
app.use(express.json({ limit: "100kb" }));

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 10, // max 10 login attempts per window per IP
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Too many authentication attempts. Please try again in 15 minutes." },
});

const apiLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  limit: 120, // max 120 requests per minute per IP
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Too many requests. Please slow down and try again shortly." },
});

app.use("/api", (_req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  next();
});
app.use("/api", apiLimiter);

const stationIdSchema = z.string().regex(/^[a-zA-Z0-9_-]+$/);
const WATER_PUMP_INSTALLED = false;
const commandSchema = z.object({
  type: z.enum(["food", "water"]),
  grams: z.number().int().positive().max(Number(process.env.MAX_MANUAL_PORTION_GRAMS ?? 300)),
});
const physicalRestockSchema = z.object({
  gramsAdded: z.number().int().positive(),
});
const ackSchema = z.object({
  status: z.enum(["executed", "failed"]),
  gramsDispensed: z.number().int().nonnegative().optional(),
  error: z.string().max(500).optional(),
});
const readingSchema = z.object({
  stationId: stationIdSchema,
  foodLevel: z.number().int().min(0).max(100),
  waterLevel: z.number().int().min(0).max(100),
  solarVoltage: z.number().nonnegative(),
  batteryPercentage: z.number().min(0).max(100),
  motionEvent: z.boolean().optional().default(false),
});

const reportSeveritySchema = z.enum(["critical", "warning", "info"]);
const reportStatusSchema = z.enum(["open", "acknowledged", "resolved"]);
const reportCategorySchema = z.enum([
  "Empty / Jammed Feeder",
  "Water Bowl / Pump Issue",
  "Power / Solar / Sensor Alert",
  "Stray Animal Care / Safety",
]);
const createStudentReportSchema = z.object({
  reporterName: z.string().trim().max(120).optional(),
  contactInfo: z.string().trim().max(160).optional(),
  email: z.string().trim().email().max(160).optional().or(z.literal("")),
  category: reportCategorySchema,
  areaDetail: z.string().trim().min(1).max(160),
  description: z.string().trim().min(3).max(2000),
  stationId: stationIdSchema.nullable().optional(),
});
const updateStudentReportSchema = z.object({
  severity: reportSeveritySchema.optional(),
  status: reportStatusSchema.optional(),
  archived: z.boolean().optional(),
  notifyReporter: z.boolean().default(true),
});
const updateAdminProfileSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120, "Name is too long"),
});
const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string().min(8, "New password must be at least 8 characters").max(128),
});

const contributionTypeSchema = z.enum(["supplies", "food", "water", "pledge"]);
const pledgeStatusSchema = z.enum(["pending", "accepted", "received", "verified", "restocked"]);
const createContributionSchema = z.object({
  contributorName: z.string().trim().max(120).optional(),
  contributorContact: z.string().trim().max(160).optional(),
  email: z.string().trim().email().max(160).optional().or(z.literal("")),
  facebookLink: z.string().trim().max(300).optional(),
  orgOrCourse: z.string().trim().max(120).optional(),
  contributionType: contributionTypeSchema.optional().default("supplies"),
  itemType: z.string().trim().min(1).max(120).optional(),
  brandName: z.string().trim().min(1).max(120).optional(),
  quantityLabel: z.string().trim().min(1).max(120).optional(),
  quantityKg: z.number().nonnegative().max(10000).nullable().optional(),
  dropOffDate: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  dropOffTime: z.string().trim().regex(/^\d{2}:\d{2}$/).optional(),
  dropOffWindow: z.string().trim().max(160).optional(),
  itemOrAmount: z.string().trim().min(1).max(160).optional(),
  stationId: stationIdSchema.nullable().optional(),
  notes: z.string().trim().max(1000).optional(),
}).refine((data) => Boolean(data.quantityLabel?.trim() || data.itemOrAmount?.trim()), {
  message: "Contribution item or quantity is required",
});
const updateContributionSchema = z.object({
  status: pledgeStatusSchema.optional(),
  published: z.boolean().optional(),
});

interface StoredCameraFrame {
  buffer: Buffer;
  contentType: string;
  updatedAt: string;
}

const latestCameraFrames = new Map<string, StoredCameraFrame>();

function saveLatestCameraFrame(stationId: string, buffer: Buffer): StoredCameraFrame {
  const frame: StoredCameraFrame = {
    buffer: Buffer.from(buffer),
    contentType: "image/jpeg",
    updatedAt: new Date().toISOString(),
  };
  latestCameraFrames.set(stationId, frame);
  return frame;
}

function getLatestCameraFrame(stationId: string): StoredCameraFrame | null {
  return latestCameraFrames.get(stationId) ?? null;
}

function formatDropOffWindow(dateStr: string, timeStr?: string, explicitWindow?: string): string {
  const cleanWindow = explicitWindow?.trim();
  const cleanTime = timeStr?.trim();
  if (cleanTime) {
    return `${dateStr} · ${cleanTime}`;
  }
  if (cleanWindow && cleanWindow !== dateStr) {
    return cleanWindow;
  }
  return dateStr;
}

function asyncRoute(handler: (req: Request, res: Response) => Promise<void>) {
  return (req: Request, res: Response, next: NextFunction) => handler(req, res).catch(next);
}

function stationApiKey(req: Request): string | null {
  const authorization = req.header("authorization");
  return authorization?.startsWith("Bearer ") ? authorization.slice(7) : req.header("x-api-key") ?? null;
}

const requireStation = (req: Request, res: Response, next: NextFunction) => {
  void (async () => {
    const key = stationApiKey(req);
    const id = stationIdSchema.safeParse(req.params.id);
    if (!key || !id.success) {
      res.status(401).json({ error: "Station API key required" });
      return;
    }
    const hash = crypto.createHash("sha256").update(key).digest("hex");
    const result = await pool.query("SELECT id FROM stations WHERE id = $1 AND api_key_hash = $2", [id.data, hash]);
    if (!result.rowCount) {
      res.status(401).json({ error: "Invalid station API key" });
      return;
    }
    res.locals.stationId = id.data;
    next();
  })().catch(next);
};

function validateStation(req: Request, res: Response, next: NextFunction): void {
  const parsed = stationIdSchema.safeParse(req.params.id);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid station id" });
    return;
  }
  next();
}

async function audit(adminEmail: string, action: string, stationId: string | null, details: unknown) {
  await pool.query(
    "INSERT INTO admin_audit_log (admin_email, action, station_id, details) VALUES ($1, $2, $3, $4)",
    [adminEmail, action, stationId, JSON.stringify(details)],
  );
}

async function expireCommands(stationId?: string) {
  const params = stationId ? [stationId] : [];
  await pool.query(
    `UPDATE device_commands SET status = 'expired', error = 'Command expired'
     WHERE status = 'pending' AND expires_at <= now()${stationId ? " AND station_id = $1" : ""}`,
    params,
  );
}

async function settingThreshold(keys: string[], fallback: number): Promise<number> {
  const result = await pool.query(
    "SELECT value FROM settings WHERE key = ANY($1::text[]) ORDER BY CASE WHEN key = $2 THEN 0 ELSE 1 END LIMIT 1",
    [keys, keys[0]],
  );
  const value = Number(result.rows[0]?.value);
  return Number.isFinite(value) ? value : fallback;
}

async function createAlertIfNeeded(
  stationId: string,
  type: string,
  message: string,
  description = message,
): Promise<void> {
  await pool.query(
    `INSERT INTO alerts (station_id, type, message, description)
     SELECT $1, $2, $3, $4
     WHERE NOT EXISTS (
       SELECT 1 FROM alerts
       WHERE station_id = $1 AND type = $2 AND resolved = false
     )`,
    [stationId, type, message, description],
  );
}

function defaultSeverityForCategory(
  category: z.infer<typeof reportCategorySchema>,
): "critical" | "warning" {
  switch (category) {
    case "Stray Animal Care / Safety":
    case "Power / Solar / Sensor Alert":
      return "critical";
    case "Empty / Jammed Feeder":
    case "Water Bowl / Pump Issue":
    default:
      return "warning";
  }
}

app.get("/api/auth/session", asyncRoute(async (req, res) => {
  const session = getSession(req);
  if (!session) {
    res.json({ user: null, isAdmin: false });
    return;
  }

  const result = await pool.query<{ name: string; is_active: boolean }>(
    "SELECT name, is_active FROM admins WHERE email = $1 LIMIT 1",
    [session.email],
  );
  const admin = result.rows[0];
  const isAdmin = isAuthorizedAdmin(session.email, Boolean(admin?.is_active));

  if (!isAdmin) {
    res.json({ user: null, isAdmin: false });
    return;
  }

  res.json({
    user: {
      email: session.email,
      name: admin?.name ?? session.email.split("@")[0],
    },
    isAdmin: true,
  });
}));

// Local smoke-test login. Production deployments must use the configured Google Better Auth handler.
app.post("/api/auth/dev-login", authLimiter, (req, res) => {
  if (process.env.NODE_ENV === "production") {
    res.status(404).json({ error: "Development login is disabled" });
    return;
  }
  const parsed = z.object({ email: z.string().email() }).safeParse(req.body);
  if (!parsed.success || !parsed.data.email.toLowerCase().endsWith(`@${(process.env.ALLOWED_EMAIL_DOMAIN ?? "cvsu.edu.ph").toLowerCase()}`)) {
    res.status(400).json({ error: "A verified CvSU email is required" });
    return;
  }
  const email = parsed.data.email.toLowerCase();
  if (!isAllowedEmail(email)) {
    res.status(403).json({ error: "This account is not on the admin allowlist. Add its exact email to server/.env ADMIN_EMAILS." });
    return;
  }
  setSession(res, email);
  res.json({ ok: true });
});

app.post("/api/admin/auth/login", authLimiter, asyncRoute(async (req, res) => {
  const parsed = z
    .object({
      email: z.string().email(),
      password: z.string().min(1),
    })
    .safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ message: "Please provide a valid email and password." });
    return;
  }

  const email = parsed.data.email.trim().toLowerCase();
  const allowedDomain = (process.env.ALLOWED_EMAIL_DOMAIN ?? "cvsu.edu.ph").toLowerCase();

  if (!email.endsWith(`@${allowedDomain}`)) {
    res.status(403).json({ message: `Please use your authorized @${allowedDomain} coordinator email.` });
    return;
  }

  const result = await pool.query<{
    id: number;
    name: string;
    email: string;
    password_hash: string;
    is_active: boolean;
  }>(
    "SELECT id, name, email, password_hash, is_active FROM admins WHERE email = $1 LIMIT 1",
    [email],
  );

  const admin = result.rows[0];
  if (!admin || !admin.is_active) {
    res.status(401).json({ message: "Invalid coordinator credentials." });
    return;
  }

  const passwordMatches = await bcrypt.compare(parsed.data.password, admin.password_hash);
  if (!passwordMatches) {
    res.status(401).json({ message: "Invalid coordinator credentials." });
    return;
  }

  setSession(res, admin.email);
  await audit(admin.email, "admin.login", null, { adminId: admin.id });

  res.json({
    ok: true,
    admin: { id: admin.id, name: admin.name, email: admin.email },
  });
}));

app.post("/api/admin/auth/change-password", requireAdmin, asyncRoute(async (req, res) => {
  const parsed = changePasswordSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message ?? "Invalid password update payload",
      message: parsed.error.issues[0]?.message ?? "Invalid password update payload",
    });
    return;
  }

  const email = (res.locals.admin as { email: string }).email;
  const result = await pool.query<{
    id: number;
    password_hash: string;
  }>(
    "SELECT id, password_hash FROM admins WHERE email = $1 AND is_active = true LIMIT 1",
    [email],
  );

  const admin = result.rows[0];
  if (!admin) {
    res.status(404).json({ error: "Active admin account not found", message: "Active admin account not found" });
    return;
  }

  const currentMatches = await bcrypt.compare(parsed.data.currentPassword, admin.password_hash);
  if (!currentMatches) {
    res.status(401).json({ error: "Current password is incorrect.", message: "Current password is incorrect." });
    return;
  }

  const nextHash = await bcrypt.hash(parsed.data.newPassword, 10);
  await pool.query(
    "UPDATE admins SET password_hash = $1 WHERE id = $2",
    [nextHash, admin.id],
  );

  await audit(email, "admin.password_change", null, { adminId: admin.id });
  res.json({ ok: true });
}));

app.post("/api/readings", asyncRoute(async (req, res) => {
  const parsed = readingSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid telemetry reading" });
    return;
  }

  const key = stationApiKey(req);
  if (!key) {
    res.status(401).json({ error: "Station API key required" });
    return;
  }

  const apiKeyHash = crypto.createHash("sha256").update(key).digest("hex");
  const station = await pool.query(
    "SELECT id FROM stations WHERE id = $1 AND api_key_hash = $2",
    [parsed.data.stationId, apiKeyHash],
  );
  if (!station.rowCount) {
    res.status(401).json({ error: "Invalid station API key" });
    return;
  }

  await pool.query(
    `INSERT INTO readings
      (station_id, food_level, water_level, solar_voltage, battery_percentage, motion_event)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [
      parsed.data.stationId,
      parsed.data.foodLevel,
      parsed.data.waterLevel,
      parsed.data.solarVoltage,
      parsed.data.batteryPercentage,
      parsed.data.motionEvent,
    ],
  );

  const [foodThreshold, waterThreshold] = await Promise.all([
    settingThreshold(["lowFoodThreshold", "low_food_threshold"], 25),
    settingThreshold(["lowWaterThreshold", "low_water_threshold"], 45),
  ]);
  const alertsToCreate: Promise<void>[] = [];
  if (parsed.data.foodLevel < foodThreshold) {
    const msg = `Food level is below ${foodThreshold}% (${parsed.data.foodLevel}%).`;
    alertsToCreate.push(createAlertIfNeeded(
      parsed.data.stationId,
      "low_food",
      msg,
      msg,
    ));
  }
  if (parsed.data.waterLevel < waterThreshold) {
    const msg = `Water level is below ${waterThreshold}% (${parsed.data.waterLevel}%).`;
    alertsToCreate.push(createAlertIfNeeded(
      parsed.data.stationId,
      "low_water",
      msg,
      msg,
    ));
  }
  if (parsed.data.batteryPercentage < 20) {
    const msg = `Battery level is below 20% (${parsed.data.batteryPercentage}%).`;
    alertsToCreate.push(createAlertIfNeeded(
      parsed.data.stationId,
      "low_battery",
      msg,
      msg,
    ));
  }
  await Promise.all(alertsToCreate);
  res.status(201).json({ ok: true });
}));

// Device frame upload (stored locally in memory for local/LAN viewing)
app.post(
  "/api/stations/:id/camera/frame",
  express.raw({ type: "image/jpeg", limit: "2mb" }),
  requireStation,
  asyncRoute(async (req, res) => {
    const stationId = res.locals.stationId as string;

    if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
      res.status(400).json({ error: "Empty or invalid JPEG body" });
      return;
    }

    const stored = saveLatestCameraFrame(stationId, req.body);

    res.json({
      ok: true,
      stationId,
      bytes: stored.buffer.length,
      updatedAt: stored.updatedAt,
    });
  }),
);

// Public throttled preview
app.get(
  "/api/stations/:id/camera/preview",
  validateStation,
  asyncRoute(async (req, res) => {
    const frame = getLatestCameraFrame(String(req.params.id));
    if (!frame) {
      res.status(404).json({ error: "Preview unavailable" });
      return;
    }

    res.setHeader("Content-Type", frame.contentType);
    res.setHeader("Cache-Control", "no-store");
    res.send(frame.buffer);
  }),
);

// Admin full live feed
app.get(
  "/api/stations/:id/camera/admin",
  requireAdmin,
  validateStation,
  asyncRoute(async (req, res) => {
    const frame = getLatestCameraFrame(String(req.params.id));
    if (!frame) {
      res.status(404).json({ error: "Camera offline" });
      return;
    }

    res.setHeader("Content-Type", frame.contentType);
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
    res.send(frame.buffer);
  }),
);

app.post("/api/reports", asyncRoute(async (req, res) => {
  const parsed = createStudentReportSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid report submission" });
    return;
  }

  const stationId = parsed.data.stationId || null;
  if (stationId) {
    const stationExists = await pool.query("SELECT id FROM stations WHERE id = $1", [stationId]);
    if (!stationExists.rowCount) {
      res.status(400).json({ error: "Station not found" });
      return;
    }
  }

  const reporterName = parsed.data.reporterName?.trim() || "Anonymous Supporter";
  const contactInfo = parsed.data.contactInfo?.trim() || null;
  const email = parsed.data.email?.trim().toLowerCase() || null;
  const severity = defaultSeverityForCategory(parsed.data.category);
  const ticketCode = `RPT-${crypto.randomInt(1000, 10000)}`;

  const inserted = await pool.query(
    `INSERT INTO student_reports
      (ticket_code, station_id, reporter_name, contact_info, email, category, area_detail, severity, status, description)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'open', $9)
     RETURNING
       id,
       ticket_code AS "ticketCode",
       station_id AS "stationId",
       reporter_name AS "reporterName",
       contact_info AS "contactInfo",
       email,
       category,
       area_detail AS "areaDetail",
       severity,
       status,
       description,
       archived,
       archived_at AS "archivedAt",
       archived_by AS "archivedBy",
       resolved_at AS "resolvedAt",
       resolved_by AS "resolvedBy",
       resolved_emailed_at AS "resolvedEmailedAt",
       created_at AS "createdAt",
       updated_at AS "updatedAt"`,
    [
      ticketCode,
      stationId,
      reporterName,
      contactInfo,
      email,
      parsed.data.category,
      parsed.data.areaDetail,
      severity,
      parsed.data.description,
    ],
  );

  res.status(201).json(inserted.rows[0]);
}));

app.post("/api/contributions", asyncRoute(async (req, res) => {
  const parsed = createContributionSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message ?? "Invalid contribution payload",
    });
    return;
  }

  const stationId = parsed.data.stationId || null;
  if (stationId) {
    const stationExists = await pool.query("SELECT id FROM stations WHERE id = $1", [stationId]);
    if (!stationExists.rowCount) {
      res.status(400).json({ error: "Station not found" });
      return;
    }
  }

  const contributorName = parsed.data.contributorName?.trim() || "Anonymous Supporter";
  const contributorContact =
    parsed.data.contributorContact?.trim() || parsed.data.facebookLink?.trim() || null;
  const email = parsed.data.email?.trim().toLowerCase() || null;
  const orgOrCourse = parsed.data.orgOrCourse?.trim() || "Campus Supporter";
  const itemType = parsed.data.itemType?.trim() || "Dry Cat Kibble";
  const brandName = parsed.data.brandName?.trim() || "Campus Station Supply";
  const quantityLabel = (parsed.data.quantityLabel || parsed.data.itemOrAmount || "").trim();
  const itemOrAmount = (
    parsed.data.itemOrAmount?.trim() ||
    ([itemType, quantityLabel].filter(Boolean).join(" · ") || quantityLabel)
  ).trim();
  const dropOffDate = parsed.data.dropOffDate || new Date().toISOString().slice(0, 10);
  const dropOffWindow = formatDropOffWindow(
    dropOffDate,
    parsed.data.dropOffTime,
    parsed.data.dropOffWindow,
  );
  const notes = parsed.data.notes?.trim() || null;

  const inserted = await pool.query(
    `INSERT INTO contributions
      (contributor_name, contributor_contact, email, org_or_course, contribution_type, item_type, brand_name, quantity_label, quantity_kg, drop_off_date, drop_off_window, station_id, notes, item_or_amount, status, published)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::date, $11, $12, $13, $14, 'pending', false)
     RETURNING
       id,
       contributor_name AS "contributorName",
       email,
       org_or_course AS "orgOrCourse",
       contribution_type AS "contributionType",
       item_type AS "itemType",
       brand_name AS "brandName",
       quantity_label AS "quantityLabel",
       quantity_kg AS "quantityKg",
       drop_off_date AS "dropOffDate",
       drop_off_window AS "dropOffWindow",
       station_id AS "stationId",
       notes,
       item_or_amount AS "itemOrAmount",
       status,
       published,
       published_at AS "publishedAt",
       verified_by AS "verifiedBy",
       verified_at AS "verifiedAt",
       resolved_emailed_at AS "resolvedEmailedAt",
       created_at AS "createdAt"`,
    [
      contributorName,
      contributorContact,
      email,
      orgOrCourse,
      parsed.data.contributionType,
      itemType,
      brandName,
      quantityLabel,
      parsed.data.quantityKg ?? null,
      dropOffDate,
      dropOffWindow,
      stationId,
      notes,
      itemOrAmount,
    ],
  );

  res.status(201).json(inserted.rows[0]);
}));

// Public endpoint: only returns admin-published contributions without private contact details
app.get("/api/contributions", asyncRoute(async (_req, res) => {
  const result = await pool.query(
    `SELECT
       id,
       contributor_name AS "contributorName",
       org_or_course AS "orgOrCourse",
       contribution_type AS "contributionType",
       item_type AS "itemType",
       brand_name AS "brandName",
       quantity_label AS "quantityLabel",
       quantity_kg AS "quantityKg",
       drop_off_date AS "dropOffDate",
       drop_off_window AS "dropOffWindow",
       station_id AS "stationId",
       notes,
       status,
       published,
       published_at AS "publishedAt",
       created_at AS "createdAt"
     FROM contributions
     WHERE published = true
     ORDER BY COALESCE(published_at, created_at) DESC, created_at DESC
     LIMIT 200`,
  );

  res.json(result.rows);
}));

app.get("/api/admin/contributions", requireAdmin, asyncRoute(async (req, res) => {
  const status =
    typeof req.query.status === "string" && pledgeStatusSchema.safeParse(req.query.status).success
      ? req.query.status
      : null;

  const result = await pool.query(
    `SELECT
       id,
       contributor_name AS "contributorName",
       contributor_contact AS "contributorContact",
       email,
       org_or_course AS "orgOrCourse",
       contribution_type AS "contributionType",
       item_type AS "itemType",
       brand_name AS "brandName",
       quantity_label AS "quantityLabel",
       quantity_kg AS "quantityKg",
       drop_off_date AS "dropOffDate",
       drop_off_window AS "dropOffWindow",
       station_id AS "stationId",
       notes,
       status,
       published,
       published_at AS "publishedAt",
       verified_by AS "verifiedBy",
       verified_at AS "verifiedAt",
       accepted_emailed_at AS "acceptedEmailedAt",
       resolved_emailed_at AS "resolvedEmailedAt",
       created_at AS "createdAt"
     FROM contributions
     WHERE ($1::text IS NULL OR status = $1)
     ORDER BY created_at DESC
     LIMIT 200`,
    [status],
  );

  res.json(result.rows);
}));

app.patch("/api/admin/contributions/:id", requireAdmin, asyncRoute(async (req, res) => {
  const contributionId = z.coerce.number().int().positive().safeParse(req.params.id);
  if (!contributionId.success) {
    res.status(400).json({ error: "Invalid contribution id" });
    return;
  }

  const parsed = updateContributionSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid contribution update payload" });
    return;
  }

  const adminEmail = (res.locals.admin as { email: string }).email;
  const nextStatus = parsed.data.status ?? null;
  const nextPublished = parsed.data.published ?? null;

  const updated = await pool.query(
    `UPDATE contributions
     SET
       status = COALESCE($1, status),
       published = COALESCE($2, published),
       published_at = CASE
         WHEN $2 = true THEN COALESCE(published_at, now())
         WHEN $2 = false THEN NULL
         ELSE published_at
       END,
       verified_by = CASE
         WHEN $1 IN ('received', 'verified', 'restocked') THEN $3
         ELSE verified_by
       END,
       verified_at = CASE
         WHEN $1 IN ('received', 'verified', 'restocked') THEN COALESCE(verified_at, now())
         ELSE verified_at
       END,
       updated_at = now()
     WHERE id = $4
     RETURNING
       id,
       contributor_name AS "contributorName",
       contributor_contact AS "contributorContact",
       email,
       org_or_course AS "orgOrCourse",
       contribution_type AS "contributionType",
       item_type AS "itemType",
       brand_name AS "brandName",
       quantity_label AS "quantityLabel",
       quantity_kg AS "quantityKg",
       drop_off_date AS "dropOffDate",
       drop_off_window AS "dropOffWindow",
       station_id AS "stationId",
       notes,
       item_or_amount AS "itemOrAmount",
       status,
       published,
       published_at AS "publishedAt",
       verified_by AS "verifiedBy",
       verified_at AS "verifiedAt",
       accepted_emailed_at AS "acceptedEmailedAt",
       resolved_emailed_at AS "resolvedEmailedAt",
       created_at AS "createdAt"`,
    [nextStatus, nextPublished, adminEmail, contributionId.data],
  );

  if (!updated.rowCount) {
    res.status(404).json({ error: "Contribution not found" });
    return;
  }

  const row = updated.rows[0];
  const recipientEmail = extractRecipientEmail(row.email, row.contributorContact);
  if (nextStatus === "accepted" && recipientEmail && !row.acceptedEmailedAt) {
    try {
      const sent = await sendBrevoEmail({
        toEmail: recipientEmail,
        toName: row.contributorName !== "Anonymous Supporter" ? row.contributorName : undefined,
        subject: "Stray Safe Update: Your Donation Pledge Has Been Accepted",
        htmlContent: `
          <p>Hi ${row.contributorName || "there"},</p>
          <p>Your donation pledge has been accepted. You may now drop off your contribution at the planned time.</p>
          <p>Scheduled drop-off: <strong>${row.dropOffWindow}</strong></p>
          <p>— Stray Safe Team</p>
        `,
        textContent: `Hi ${row.contributorName || "there"},\n\nYour donation pledge has been accepted. You may now drop off your contribution at the planned time.\nScheduled drop-off: ${row.dropOffWindow}\n\n— Stray Safe Team`,
      });

      if (sent) {
        await pool.query(
          "UPDATE contributions SET accepted_emailed_at = now() WHERE id = $1",
          [contributionId.data],
        );
        row.acceptedEmailedAt = new Date().toISOString();
      }
    } catch (err) {
      console.error("[Brevo] Error sending pledge acceptance email:", err);
    }
  }

  const isFulfilled =
    nextStatus !== null && ["received", "verified", "restocked"].includes(nextStatus);

  if (isFulfilled && recipientEmail && !row.resolvedEmailedAt) {
    try {
      const sent = await sendBrevoEmail({
        toEmail: recipientEmail,
        toName: row.contributorName !== "Anonymous Supporter" ? row.contributorName : undefined,
        subject: `Stray Safe Update: Your Contribution (${row.itemOrAmount}) Is Marked ${nextStatus}`,
        htmlContent: `
          <p>Hi ${row.contributorName || "there"},</p>
          <p>Thank you so much for supporting Stray Safe!</p>
          <p>Your contribution (<strong>${row.itemOrAmount}</strong>) has been updated to <strong>${nextStatus}</strong>.</p>
          <p>— Stray Safe Team</p>
        `,
        textContent: `Hi ${row.contributorName || "there"},\n\nThank you for supporting Stray Safe! Your contribution (${row.itemOrAmount}) has been updated to ${nextStatus}.\n\n— Stray Safe Team`,
      });

      if (sent) {
        await pool.query(
          "UPDATE contributions SET resolved_emailed_at = now() WHERE id = $1",
          [contributionId.data],
        );
        row.resolvedEmailedAt = new Date().toISOString();
      }
    } catch (err) {
      console.error("[Brevo] Error sending contribution update email:", err);
    }
  }

  await audit(adminEmail, "contribution.update", row.stationId ?? null, {
    contributionId: contributionId.data,
    updates: parsed.data,
  });

  res.json(row);
}));

app.get("/api/stations", asyncRoute(async (_req, res) => {
  const result = await pool.query("SELECT id, name, location, created_at AS \"createdAt\" FROM stations ORDER BY name");
  res.json(result.rows);
}));

app.get("/api/stations/:id", validateStation, asyncRoute(async (req, res) => {
  const result = await pool.query("SELECT id, name, location, created_at AS \"createdAt\" FROM stations WHERE id = $1", [req.params.id]);
  if (!result.rowCount) { res.status(404).json({ error: "Station not found" }); return; }
  res.json(result.rows[0]);
}));

app.get("/api/stations/:id/latest", validateStation, asyncRoute(async (req, res) => {
  const result = await pool.query(
    `SELECT id, station_id AS "stationId", food_level AS "foodLevel", water_level AS "waterLevel",
      solar_voltage AS "solarVoltage", battery_percentage AS "batteryPercentage",
      motion_event AS "motionEvent", recorded_at AS "recordedAt",
      recorded_at > now() - interval '10 minutes' AS online
     FROM readings WHERE station_id = $1 ORDER BY recorded_at DESC LIMIT 1`,
    [req.params.id],
  );
  if (!result.rowCount) { res.status(404).json({ error: "No reading available" }); return; }
  res.json({ ...result.rows[0], status: result.rows[0].online ? "online" : "offline" });
}));

app.get("/api/stations/:id/alerts", validateStation, asyncRoute(async (req, res) => {
  const resolved = req.query.resolved === undefined ? null : req.query.resolved === "true";
  const result = await pool.query(
    `SELECT id, station_id AS "stationId", type, message, resolved, created_at AS "createdAt",
      resolved_at AS "resolvedAt", resolved_by AS "resolvedBy"
     FROM alerts WHERE station_id = $1 AND ($2::boolean IS NULL OR resolved = $2) ORDER BY created_at DESC`,
    [req.params.id, resolved],
  );
  res.json(result.rows);
}));

app.post("/api/stations/:id/alerts/:alertId/resolve", requireAdmin, validateStation, asyncRoute(async (req, res) => {
  const alertId = z.coerce.number().int().positive().safeParse(req.params.alertId);
  if (!alertId.success) { res.status(400).json({ error: "Invalid alert id" }); return; }
  const email = res.locals.admin.email as string;
  const result = await pool.query(
    "UPDATE alerts SET resolved = true, resolved_at = now(), resolved_by = $1 WHERE id = $2 AND station_id = $3 RETURNING id",
    [email, alertId.data, String(req.params.id)],
  );
  if (!result.rowCount) { res.status(404).json({ error: "Alert not found" }); return; }
  await audit(email, "alert.resolve", String(req.params.id), { alertId: alertId.data });
  res.json({ ok: true });
}));

app.get("/api/stations/:id/schedule", validateStation, asyncRoute(async (req, res) => {
  const result = await pool.query(
    `SELECT id, station_id AS "stationId", time_of_day AS "timeOfDay",
      portion_grams AS "portionGrams", active FROM feeding_schedules WHERE station_id = $1 ORDER BY time_of_day`,
    [String(req.params.id)],
  );
  res.json(result.rows);
}));

app.put("/api/stations/:id/schedule", requireAdmin, validateStation, asyncRoute(async (req, res) => {
  const entries = z.array(z.object({
    timeOfDay: z.string().regex(/^\d{2}:\d{2}$/),
    portionGrams: z.number().int().positive().max(5000),
    active: z.boolean(),
  })).safeParse(req.body);
  if (!entries.success) { res.status(400).json({ error: "Invalid schedule" }); return; }
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("DELETE FROM feeding_schedules WHERE station_id = $1", [String(req.params.id)]);
    for (const entry of entries.data) {
      await client.query(
        "INSERT INTO feeding_schedules (station_id, time_of_day, portion_grams, active) VALUES ($1, $2, $3, $4)",
        [req.params.id, entry.timeOfDay, entry.portionGrams, entry.active],
      );
    }
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally { client.release(); }
  await audit(res.locals.admin.email as string, "schedule.edit", String(req.params.id), { entries: entries.data });
  res.json({ ok: true });
}));

app.get("/api/stations/:id/analytics", validateStation, asyncRoute(async (req, res) => {
  const result = await pool.query(
    `SELECT recorded_at AS "recordedAt", food_level AS "foodLevel", water_level AS "waterLevel",
      solar_voltage AS "solarVoltage", battery_percentage AS "batteryPercentage"
     FROM readings WHERE station_id = $1 AND recorded_at > now() - interval '7 days' ORDER BY recorded_at`,
    [req.params.id],
  );
  res.json({ trend: result.rows, dailyVisits: [] });
}));

app.get("/api/admin/overview", requireAdmin, asyncRoute(async (_req, res) => {
  await expireCommands();
  const result = await pool.query(
    `SELECT s.id, s.name, s.location, r.food_level AS "foodLevel", r.water_level AS "waterLevel",
      r.battery_percentage AS "batteryPercentage", r.solar_voltage AS "solarVoltage",
      r.recorded_at AS "lastSeen", r.recorded_at > now() - interval '10 minutes' AS online
     FROM stations s LEFT JOIN LATERAL
       (SELECT * FROM readings WHERE station_id = s.id ORDER BY recorded_at DESC LIMIT 1) r ON true
     ORDER BY s.name`,
  );
  res.json(result.rows);
}));

app.get("/api/admin/profile", requireAdmin, asyncRoute(async (_req, res) => {
  const email = (res.locals.admin as { email: string }).email;
  const result = await pool.query<{
    id: number;
    name: string;
    email: string;
    is_active: boolean;
  }>(
    "SELECT id, name, email, is_active FROM admins WHERE email = $1 LIMIT 1",
    [email],
  );
  const row = result.rows[0];
  if (!row) {
    res.status(404).json({ error: "Admin profile not found" });
    return;
  }
  res.json({
    id: row.id,
    name: row.name,
    email: row.email,
    isActive: row.is_active,
  });
}));

app.patch("/api/admin/profile", requireAdmin, asyncRoute(async (req, res) => {
  const parsed = updateAdminProfileSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message ?? "Invalid profile payload",
    });
    return;
  }

  const email = (res.locals.admin as { email: string }).email;
  const updated = await pool.query<{
    id: number;
    name: string;
    email: string;
    is_active: boolean;
  }>(
    `UPDATE admins
     SET name = $1
     WHERE email = $2 AND is_active = true
     RETURNING id, name, email, is_active`,
    [parsed.data.name, email],
  );

  const row = updated.rows[0];
  if (!row) {
    res.status(404).json({ error: "Active admin profile not found" });
    return;
  }

  await audit(email, "admin.profile.update", null, {
    adminId: row.id,
    name: row.name,
  });

  res.json({
    id: row.id,
    name: row.name,
    email: row.email,
    isActive: row.is_active,
  });
}));

app.get("/api/admin/stations/:id/history", requireAdmin, validateStation, asyncRoute(async (req, res) => {
  const page = Math.max(1, Number(req.query.page ?? 1));
  const limit = Math.min(100, Math.max(1, Number(req.query.limit ?? 25)));
  const offset = (page - 1) * limit;
  const result = await pool.query(
    `SELECT id, occurred_at AS "occurredAt", grams, triggered_by AS source, requested_by AS "requestedBy"
     FROM feeding_events WHERE station_id = $1 ORDER BY occurred_at DESC LIMIT $2 OFFSET $3`,
    [String(req.params.id), limit, offset],
  );
  res.json({ page, limit, items: result.rows });
}));

app.get("/api/admin/stations/:id/feeding-summary", requireAdmin, validateStation, asyncRoute(async (req, res) => {
  const result = await pool.query(
    `WITH bounds AS (
       SELECT (now() AT TIME ZONE 'Asia/Manila')::date AS today
     ),
     calendar AS (
       SELECT (bounds.today - days.day_offset)::date AS day
       FROM bounds
       CROSS JOIN generate_series(0, 6) AS days(day_offset)
     ),
     daily AS (
       SELECT (occurred_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Manila')::date AS day,
         SUM(grams)::int AS grams
       FROM feeding_events
       WHERE station_id = $1
         AND occurred_at >= (
           (((SELECT today FROM bounds) - 6)::timestamp AT TIME ZONE 'Asia/Manila')
           AT TIME ZONE 'UTC'
         )
       GROUP BY 1
     )
     SELECT to_char(calendar.day, 'YYYY-MM-DD') AS date,
       COALESCE(daily.grams, 0)::int AS grams
     FROM calendar
     LEFT JOIN daily USING (day)
     ORDER BY calendar.day`,
    [String(req.params.id)],
  );
  res.json(result.rows);
}));

app.get("/api/admin/alerts", requireAdmin, asyncRoute(async (req, res) => {
  const resolved = req.query.resolved === undefined ? null : req.query.resolved === "true";
  const type = typeof req.query.type === "string" ? req.query.type : null;
  const result = await pool.query(
    `SELECT id, station_id AS "stationId", type, message, resolved, created_at AS "createdAt",
      resolved_at AS "resolvedAt", resolved_by AS "resolvedBy"
     FROM alerts WHERE ($1::boolean IS NULL OR resolved = $1) AND ($2::text IS NULL OR type = $2)
     ORDER BY created_at DESC LIMIT 100`,
    [resolved, type],
  );
  res.json(result.rows);
}));

app.get("/api/admin/reports", requireAdmin, asyncRoute(async (req, res) => {
  const archived = req.query.archived === "true";
  const status =
    typeof req.query.status === "string" && reportStatusSchema.safeParse(req.query.status).success
      ? req.query.status
      : null;
  const severity =
    typeof req.query.severity === "string" && reportSeveritySchema.safeParse(req.query.severity).success
      ? req.query.severity
      : null;

  const result = await pool.query(
    `SELECT
       id,
       ticket_code AS "ticketCode",
       station_id AS "stationId",
       reporter_name AS "reporterName",
       contact_info AS "contactInfo",
       email,
       category,
       area_detail AS "areaDetail",
       severity,
       status,
       description,
       archived,
       archived_at AS "archivedAt",
       archived_by AS "archivedBy",
       resolved_at AS "resolvedAt",
       resolved_by AS "resolvedBy",
       resolved_emailed_at AS "resolvedEmailedAt",
       created_at AS "createdAt",
       updated_at AS "updatedAt"
     FROM student_reports
     WHERE archived = $1
       AND ($2::text IS NULL OR status = $2)
       AND ($3::text IS NULL OR severity = $3)
     ORDER BY created_at DESC
     LIMIT 200`,
    [archived, status, severity],
  );

  res.json(result.rows);
}));

app.patch("/api/admin/reports/:id", requireAdmin, asyncRoute(async (req, res) => {
  const reportId = z.coerce.number().int().positive().safeParse(req.params.id);
  if (!reportId.success) {
    res.status(400).json({ error: "Invalid report id" });
    return;
  }

  const parsed = updateStudentReportSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid report update payload" });
    return;
  }

  const adminEmail = (res.locals.admin as { email: string }).email;

  const updated = await pool.query(
    `UPDATE student_reports
     SET
       severity = COALESCE($1, severity),
       status = COALESCE($2, status),
       archived = COALESCE($3, archived),
       archived_at = CASE
         WHEN $3 = true THEN now()
         WHEN $3 = false THEN NULL
         ELSE archived_at
       END,
       archived_by = CASE
         WHEN $3 = true THEN $4
         WHEN $3 = false THEN NULL
         ELSE archived_by
       END,
       resolved_at = CASE
         WHEN $2 = 'resolved' THEN COALESCE(resolved_at, now())
         WHEN $2 IS NOT NULL AND $2 <> 'resolved' THEN NULL
         ELSE resolved_at
       END,
       resolved_by = CASE
         WHEN $2 = 'resolved' THEN COALESCE(resolved_by, $4)
         WHEN $2 IS NOT NULL AND $2 <> 'resolved' THEN NULL
         ELSE resolved_by
       END,
       updated_at = now()
     WHERE id = $5
     RETURNING
       id,
       ticket_code AS "ticketCode",
       station_id AS "stationId",
       reporter_name AS "reporterName",
       contact_info AS "contactInfo",
       email,
       category,
       area_detail AS "areaDetail",
       severity,
       status,
       description,
       archived,
       archived_at AS "archivedAt",
       archived_by AS "archivedBy",
       resolved_at AS "resolvedAt",
       resolved_by AS "resolvedBy",
       resolved_emailed_at AS "resolvedEmailedAt",
       created_at AS "createdAt",
       updated_at AS "updatedAt"`,
    [
      parsed.data.severity ?? null,
      parsed.data.status ?? null,
      parsed.data.archived ?? null,
      adminEmail,
      reportId.data,
    ],
  );

  if (!updated.rowCount) {
    res.status(404).json({ error: "Report not found" });
    return;
  }

  const row = updated.rows[0];
  const recipientEmail = extractRecipientEmail(row.email, row.contactInfo);

  if (
    parsed.data.status === "resolved" &&
    parsed.data.notifyReporter &&
    recipientEmail &&
    !row.resolvedEmailedAt
  ) {
    try {
      const sent = await sendBrevoEmail({
        toEmail: recipientEmail,
        toName: row.reporterName !== "Anonymous Supporter" ? row.reporterName : undefined,
        subject: `Stray Safe Update: Report ${row.ticketCode} Marked as Resolved`,
        htmlContent: `
          <p>Hi ${row.reporterName || "there"},</p>
          <p>Thank you for submitting a report for Stray Safe.</p>
          <p>Your report (<strong>${row.ticketCode}</strong> — ${row.category} at <strong>${row.areaDetail}</strong>) has been marked as <strong>Resolved</strong>.</p>
          <p>— Stray Safe Team</p>
        `,
        textContent: `Hi ${row.reporterName || "there"},\n\nYour report (${row.ticketCode} - ${row.category} at ${row.areaDetail}) has been marked as Resolved.\n\n— Stray Safe Team`,
      });

      if (sent) {
        await pool.query(
          "UPDATE student_reports SET resolved_emailed_at = now() WHERE id = $1",
          [reportId.data],
        );
        row.resolvedEmailedAt = new Date().toISOString();
      }
    } catch (err) {
      console.error("[Brevo] Error sending report resolution email:", err);
    }
  }

  await audit(adminEmail, "student_report.update", row.stationId ?? null, {
    reportId: reportId.data,
    updates: parsed.data,
  });

  res.json(row);
}));

app.post("/api/admin/stations/:id/commands", requireAdmin, validateStation, asyncRoute(async (req, res) => {
  const parsed = commandSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid command" }); return; }
  if (parsed.data.type === "water" && !WATER_PUMP_INSTALLED) {
    res.status(409).json({ error: "Water refill is unavailable because no pump or valve is installed." });
    return;
  }
  const maintenance = await pool.query(
    "SELECT value FROM settings WHERE key = 'maintenanceMode'",
  );
  if (maintenance.rows[0]?.value === "true") {
    res.status(409).json({ error: "Dispensing is blocked while Maintenance Mode is enabled." });
    return;
  }
  await expireCommands(String(req.params.id));
  const current = await pool.query(
    `SELECT r.food_level AS "foodLevel", r.recorded_at AS "recordedAt",
      (SELECT count(*) FROM device_commands WHERE station_id = $1 AND requested_by = $2
        AND created_at > now() - interval '1 hour') AS hourly_count,
      (SELECT count(*) FROM device_commands WHERE station_id = $1 AND status = 'pending') AS pending_count
     FROM readings r WHERE r.station_id = $1 ORDER BY r.recorded_at DESC LIMIT 1`,
    [String(req.params.id), res.locals.admin.email],
  );
  const row = current.rows[0];
  if (!row || new Date(row.recordedAt).getTime() < Date.now() - 10 * 60 * 1000) { res.status(409).json({ error: "Station is offline" }); return; }
  if (parsed.data.type === "food" && Number(row.foodLevel) <= 0) { res.status(409).json({ error: "Food hopper is empty" }); return; }
  if (Number(row.pending_count) > 0) { res.status(409).json({ error: "A command is already pending" }); return; }
  if (Number(row.hourly_count) >= Number(process.env.MAX_MANUAL_PER_HOUR ?? 5)) { res.status(429).json({ error: "Manual command limit reached" }); return; }
  const id = crypto.randomUUID();
  await pool.query(
    `INSERT INTO device_commands (id, station_id, type, grams, requested_by, expires_at)
     VALUES ($1, $2, $3, $4, $5, now() + interval '2 minutes')`,
    [id, String(req.params.id), parsed.data.type, parsed.data.grams, res.locals.admin.email],
  );
  await audit(res.locals.admin.email as string, "command.create", String(req.params.id), { id, ...parsed.data });
  res.status(201).json({ id, status: "pending", ...parsed.data });
}));

app.get("/api/admin/commands/:id", requireAdmin, validateStation, asyncRoute(async (req, res) => {
  await expireCommands(String(req.params.id));
  const result = await pool.query(
    `SELECT id, station_id AS "stationId", type, grams, status, requested_by AS "requestedBy",
      created_at AS "createdAt", expires_at AS "expiresAt", executed_at AS "executedAt", error
     FROM device_commands WHERE station_id = $1 ORDER BY created_at DESC LIMIT 20`,
    [String(req.params.id)],
  );
  res.json(result.rows);
}));

app.post("/api/admin/stations/:id/restocks", requireAdmin, validateStation, asyncRoute(async (req, res) => {
  const parsed = physicalRestockSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Restock amount must be a positive whole number of grams." });
    return;
  }

  const stationId = String(req.params.id);
  const station = await pool.query("SELECT id FROM stations WHERE id = $1", [stationId]);
  if (!station.rowCount) {
    res.status(404).json({ error: "Station not found" });
    return;
  }

  await audit(res.locals.admin.email as string, "station.restock", stationId, {
    gramsAdded: parsed.data.gramsAdded,
    unit: "g",
  });
  res.status(201).json({
    ok: true,
    stationId,
    gramsAdded: parsed.data.gramsAdded,
    recordedAt: new Date().toISOString(),
  });
}));

app.get("/api/stations/:id/commands/pending", requireStation, asyncRoute(async (req, res) => {
  await expireCommands(res.locals.stationId);
  const result = await pool.query(
    `SELECT id, type, grams, expires_at AS "expiresAt" FROM device_commands
     WHERE station_id = $1 AND status = 'pending' AND expires_at > now() ORDER BY created_at LIMIT 1`,
    [res.locals.stationId],
  );
  res.json(result.rows);
}));

app.post("/api/stations/:id/commands/:cmdId/ack", requireStation, asyncRoute(async (req, res) => {
  const parsed = ackSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Invalid acknowledgement" }); return; }
  const command = await pool.query(
    "SELECT * FROM device_commands WHERE id = $1 AND station_id = $2 AND status = 'pending' AND expires_at > now()",
    [req.params.cmdId, res.locals.stationId],
  );
  if (!command.rowCount) { res.status(404).json({ error: "Command is missing, expired, or already acknowledged" }); return; }
  const row = command.rows[0];
  await pool.query(
    "UPDATE device_commands SET status = $1, error = $2, executed_at = CASE WHEN $1 = 'executed' THEN now() ELSE NULL END WHERE id = $3",
    [parsed.data.status, parsed.data.error ?? null, req.params.cmdId],
  );
  if (parsed.data.status === "executed" && row.type === "food") {
    await pool.query(
      "INSERT INTO feeding_events (station_id, triggered_by, grams, requested_by) VALUES ($1, 'manual', $2, $3)",
      [res.locals.stationId, parsed.data.gramsDispensed ?? row.grams, row.requested_by],
    );
  }
  res.json({ ok: true });
}));

app.get("/api/admin/audit", requireAdmin, asyncRoute(async (_req, res) => {
  const result = await pool.query(
    `SELECT id, admin_email AS "adminEmail", action, station_id AS "stationId", details,
      created_at AS "createdAt" FROM admin_audit_log ORDER BY created_at DESC LIMIT 200`,
  );
  res.json(result.rows);
}));

app.get("/api/admin/settings", requireAdmin, asyncRoute(async (_req, res) => {
  const result = await pool.query("SELECT key, value, updated_at AS \"updatedAt\" FROM settings ORDER BY key");
  res.json(Object.fromEntries(result.rows.map((row) => [row.key, row.value])));
}));

app.put("/api/admin/settings", requireAdmin, asyncRoute(async (req, res) => {
  const parsed = z.record(z.string().min(1), z.string().min(1).max(100)).safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Settings must be non-empty strings" }); return; }
  for (const [key, value] of Object.entries(parsed.data)) {
    await pool.query(
      `INSERT INTO settings (key, value, updated_by) VALUES ($1, $2, $3)
       ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_by = EXCLUDED.updated_by, updated_at = now()`,
      [key, value, res.locals.admin.email],
    );
  }
  await audit(res.locals.admin.email as string, "settings.edit", null, parsed.data);
  res.json({ ok: true });
}));

app.post("/api/stations", requireAdmin, asyncRoute(async (req, res) => {
  const parsed = z.object({
    id: stationIdSchema, name: z.string().min(1).max(100), location: z.string().min(1).max(200),
    apiKey: z.string().min(16),
  }).safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Invalid station" }); return; }
  await pool.query(
    "INSERT INTO stations (id, name, location, api_key_hash) VALUES ($1, $2, $3, $4)",
    [parsed.data.id, parsed.data.name, parsed.data.location, crypto.createHash("sha256").update(parsed.data.apiKey).digest("hex")],
  );
  await audit(res.locals.admin.email as string, "station.create", parsed.data.id, { name: parsed.data.name });
  res.status(201).json({ id: parsed.data.id, name: parsed.data.name, location: parsed.data.location });
}));

app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error(error);
  res.status(500).json({ error: "Internal server error" });
});

if (process.env.NODE_ENV !== "production") {
  const port = Number(process.env.PORT ?? 3000);
  app.listen(port, "0.0.0.0", () =>
    console.log(`Server running locally on http://localhost:${port} and http://10.21.208.82:${port}`),
  );
}

app.post("/api/admin/auth/logout", (_req, res) => {
  clearSession(res);
  res.json({ ok: true });
});

export default app;
