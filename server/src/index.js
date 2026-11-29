"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
const node_path_1 = __importDefault(require("node:path"));
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const node_crypto_1 = __importDefault(require("node:crypto"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const pg_1 = require("pg");
const zod_1 = require("zod");
const auth_js_1 = require("./auth.js");
dotenv_1.default.config({ path: node_path_1.default.resolve(process.cwd(), "server/.env") });
dotenv_1.default.config();
if (process.env.NODE_ENV === "production" && !process.env.BETTER_AUTH_SECRET?.trim()) {
    throw new Error("BETTER_AUTH_SECRET must be configured in production.");
}
const app = (0, express_1.default)();
const clientOrigin = process.env.CLIENT_ORIGIN ?? "http://localhost:3001";
app.use((0, cors_1.default)({ origin: [clientOrigin, "http://localhost:3001"], credentials: true }));
app.use(express_1.default.json());
const pool = new pg_1.Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.NODE_ENV === "production" || process.env.DATABASE_URL?.includes("neon.tech")
        ? { rejectUnauthorized: false } : false,
});
const stationIdSchema = zod_1.z.string().regex(/^[a-zA-Z0-9_-]+$/);
const commandSchema = zod_1.z.object({
    type: zod_1.z.enum(["food", "water"]),
    grams: zod_1.z.number().int().positive().max(Number(process.env.MAX_MANUAL_PORTION_GRAMS ?? 300)),
});
const ackSchema = zod_1.z.object({
    status: zod_1.z.enum(["executed", "failed"]),
    gramsDispensed: zod_1.z.number().int().nonnegative().optional(),
    error: zod_1.z.string().max(500).optional(),
});
const readingSchema = zod_1.z.object({
    stationId: stationIdSchema,
    foodLevel: zod_1.z.number().int().min(0).max(100),
    waterLevel: zod_1.z.number().int().min(0).max(100),
    solarVoltage: zod_1.z.number().nonnegative(),
    batteryPercentage: zod_1.z.number().min(0).max(100),
    motionEvent: zod_1.z.boolean().optional().default(false),
});
function asyncRoute(handler) {
    return (req, res, next) => handler(req, res).catch(next);
}
function stationApiKey(req) {
    const authorization = req.header("authorization");
    return authorization?.startsWith("Bearer ") ? authorization.slice(7) : req.header("x-api-key") ?? null;
}
const requireStation = (req, res, next) => {
    void (async () => {
        const key = stationApiKey(req);
        const id = stationIdSchema.safeParse(req.params.id);
        if (!key || !id.success) {
            res.status(401).json({ error: "Station API key required" });
            return;
        }
        const hash = node_crypto_1.default.createHash("sha256").update(key).digest("hex");
        const result = await pool.query("SELECT id FROM stations WHERE id = $1 AND api_key_hash = $2", [id.data, hash]);
        if (!result.rowCount) {
            res.status(401).json({ error: "Invalid station API key" });
            return;
        }
        res.locals.stationId = id.data;
        next();
    })().catch(next);
};
function validateStation(req, res, next) {
    const parsed = stationIdSchema.safeParse(req.params.id);
    if (!parsed.success) {
        res.status(400).json({ error: "Invalid station id" });
        return;
    }
    next();
}
async function audit(adminEmail, action, stationId, details) {
    await pool.query("INSERT INTO admin_audit_log (admin_email, action, station_id, details) VALUES ($1, $2, $3, $4)", [adminEmail, action, stationId, JSON.stringify(details)]);
}
async function expireCommands(stationId) {
    const params = stationId ? [stationId] : [];
    await pool.query(`UPDATE device_commands SET status = 'expired', error = 'Command expired'
     WHERE status = 'pending' AND expires_at <= now()${stationId ? " AND station_id = $1" : ""}`, params);
}
async function settingThreshold(keys, fallback) {
    const result = await pool.query("SELECT value FROM settings WHERE key = ANY($1::text[]) ORDER BY CASE WHEN key = $2 THEN 0 ELSE 1 END LIMIT 1", [keys, keys[0]]);
    const value = Number(result.rows[0]?.value);
    return Number.isFinite(value) ? value : fallback;
}
async function createAlertIfNeeded(stationId, type, message) {
    await pool.query(`INSERT INTO alerts (station_id, type, message)
     SELECT $1, $2, $3
     WHERE NOT EXISTS (
       SELECT 1 FROM alerts
       WHERE station_id = $1 AND type = $2 AND resolved = false
     )`, [stationId, type, message]);
}
app.get("/api/auth/session", asyncRoute(async (req, res) => {
    const session = (0, auth_js_1.getSession)(req);
    if (!session) {
        res.json({ user: null, isAdmin: false });
        return;
    }
    const result = await pool.query("SELECT name, is_active FROM admins WHERE email = $1 LIMIT 1", [session.email]);
    const admin = result.rows[0];
    const isAdmin = (0, auth_js_1.isAuthorizedAdmin)(session.email, Boolean(admin?.is_active));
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
app.post("/api/auth/dev-login", (req, res) => {
    if (process.env.NODE_ENV === "production") {
        res.status(404).json({ error: "Development login is disabled" });
        return;
    }
    const parsed = zod_1.z.object({ email: zod_1.z.string().email() }).safeParse(req.body);
    if (!parsed.success || !parsed.data.email.toLowerCase().endsWith(`@${(process.env.ALLOWED_EMAIL_DOMAIN ?? "cvsu.edu.ph").toLowerCase()}`)) {
        res.status(400).json({ error: "A verified CvSU email is required" });
        return;
    }
    const email = parsed.data.email.toLowerCase();
    if (!(0, auth_js_1.isAllowedEmail)(email)) {
        res.status(403).json({ error: "This account is not on the admin allowlist. Add its exact email to server/.env ADMIN_EMAILS." });
        return;
    }
    (0, auth_js_1.setSession)(res, email);
    res.json({ ok: true });
});
app.post("/api/admin/auth/login", asyncRoute(async (req, res) => {
    const parsed = zod_1.z
        .object({
        email: zod_1.z.string().email(),
        password: zod_1.z.string().min(1),
    })
        .safeParse(req.body);
    if (!parsed.success) {
        res.status(400).json({ message: "Please provide a valid email and password." });
        return;
    }
    const email = parsed.data.email.trim().toLowerCase();
    const allowedDomain = (process.env.ALLOWED_EMAIL_DOMAIN ?? "cvsu.edu.ph").toLowerCase();
    if (!email.endsWith(`@${allowedDomain}`)) {
        res.status(403).json({ message: `Please use your authorized @${allowedDomain} administrator email.` });
        return;
    }
    const result = await pool.query("SELECT id, name, email, password_hash, is_active FROM admins WHERE email = $1 LIMIT 1", [email]);
    const admin = result.rows[0];
    if (!admin || !admin.is_active) {
        res.status(401).json({ message: "Invalid administrator credentials." });
        return;
    }
    const passwordMatches = await bcryptjs_1.default.compare(parsed.data.password, admin.password_hash);
    if (!passwordMatches) {
        res.status(401).json({ message: "Invalid administrator credentials." });
        return;
    }
    (0, auth_js_1.setSession)(res, admin.email);
    await audit(admin.email, "admin.login", null, { adminId: admin.id });
    res.json({
        ok: true,
        admin: { id: admin.id, name: admin.name, email: admin.email },
    });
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
    const apiKeyHash = node_crypto_1.default.createHash("sha256").update(key).digest("hex");
    const station = await pool.query("SELECT id FROM stations WHERE id = $1 AND api_key_hash = $2", [parsed.data.stationId, apiKeyHash]);
    if (!station.rowCount) {
        res.status(401).json({ error: "Invalid station API key" });
        return;
    }
    await pool.query(`INSERT INTO readings
      (station_id, food_level, water_level, solar_voltage, battery_percentage, motion_event)
     VALUES ($1, $2, $3, $4, $5, $6)`, [
        parsed.data.stationId,
        parsed.data.foodLevel,
        parsed.data.waterLevel,
        parsed.data.solarVoltage,
        parsed.data.batteryPercentage,
        parsed.data.motionEvent,
    ]);
    const [foodThreshold, waterThreshold] = await Promise.all([
        settingThreshold(["lowFoodThreshold", "low_food_threshold"], 20),
        settingThreshold(["lowWaterThreshold", "low_water_threshold"], 20),
    ]);
    const alertsToCreate = [];
    if (parsed.data.foodLevel < foodThreshold) {
        alertsToCreate.push(createAlertIfNeeded(parsed.data.stationId, "low_food", `Food level is below ${foodThreshold}% (${parsed.data.foodLevel}%).`));
    }
    if (parsed.data.waterLevel < waterThreshold) {
        alertsToCreate.push(createAlertIfNeeded(parsed.data.stationId, "low_water", `Water level is below ${waterThreshold}% (${parsed.data.waterLevel}%).`));
    }
    if (parsed.data.batteryPercentage < 20) {
        alertsToCreate.push(createAlertIfNeeded(parsed.data.stationId, "low_battery", `Battery level is below 20% (${parsed.data.batteryPercentage}%).`));
    }
    await Promise.all(alertsToCreate);
    res.status(201).json({ ok: true });
}));
app.get("/api/stations", asyncRoute(async (_req, res) => {
    const result = await pool.query("SELECT id, name, location, created_at AS \"createdAt\" FROM stations ORDER BY name");
    res.json(result.rows);
}));
app.get("/api/stations/:id", validateStation, asyncRoute(async (req, res) => {
    const result = await pool.query("SELECT id, name, location, created_at AS \"createdAt\" FROM stations WHERE id = $1", [req.params.id]);
    if (!result.rowCount) {
        res.status(404).json({ error: "Station not found" });
        return;
    }
    res.json(result.rows[0]);
}));
app.get("/api/stations/:id/latest", validateStation, asyncRoute(async (req, res) => {
    const result = await pool.query(`SELECT id, station_id AS "stationId", food_level AS "foodLevel", water_level AS "waterLevel",
      solar_voltage AS "solarVoltage", battery_percentage AS "batteryPercentage",
      motion_event AS "motionEvent", recorded_at AS "recordedAt",
      recorded_at > now() - interval '10 minutes' AS online
     FROM readings WHERE station_id = $1 ORDER BY recorded_at DESC LIMIT 1`, [req.params.id]);
    if (!result.rowCount) {
        res.status(404).json({ error: "No reading available" });
        return;
    }
    res.json({ ...result.rows[0], status: result.rows[0].online ? "online" : "offline" });
}));
app.get("/api/stations/:id/alerts", validateStation, asyncRoute(async (req, res) => {
    const resolved = req.query.resolved === undefined ? null : req.query.resolved === "true";
    const result = await pool.query(`SELECT id, station_id AS "stationId", type, message, resolved, created_at AS "createdAt",
      resolved_at AS "resolvedAt", resolved_by AS "resolvedBy"
     FROM alerts WHERE station_id = $1 AND ($2::boolean IS NULL OR resolved = $2) ORDER BY created_at DESC`, [req.params.id, resolved]);
    res.json(result.rows);
}));
app.post("/api/stations/:id/alerts/:alertId/resolve", auth_js_1.requireAdmin, validateStation, asyncRoute(async (req, res) => {
    const alertId = zod_1.z.coerce.number().int().positive().safeParse(req.params.alertId);
    if (!alertId.success) {
        res.status(400).json({ error: "Invalid alert id" });
        return;
    }
    const email = res.locals.admin.email;
    const result = await pool.query("UPDATE alerts SET resolved = true, resolved_at = now(), resolved_by = $1 WHERE id = $2 AND station_id = $3 RETURNING id", [email, alertId.data, String(req.params.id)]);
    if (!result.rowCount) {
        res.status(404).json({ error: "Alert not found" });
        return;
    }
    await audit(email, "alert.resolve", String(req.params.id), { alertId: alertId.data });
    res.json({ ok: true });
}));
app.get("/api/stations/:id/schedule", validateStation, asyncRoute(async (req, res) => {
    const result = await pool.query(`SELECT id, station_id AS "stationId", time_of_day AS "timeOfDay",
      portion_grams AS "portionGrams", active FROM feeding_schedules WHERE station_id = $1 ORDER BY time_of_day`, [String(req.params.id)]);
    res.json(result.rows);
}));
app.put("/api/stations/:id/schedule", auth_js_1.requireAdmin, validateStation, asyncRoute(async (req, res) => {
    const entries = zod_1.z.array(zod_1.z.object({
        timeOfDay: zod_1.z.string().regex(/^\d{2}:\d{2}$/),
        portionGrams: zod_1.z.number().int().positive().max(5000),
        active: zod_1.z.boolean(),
    })).safeParse(req.body);
    if (!entries.success) {
        res.status(400).json({ error: "Invalid schedule" });
        return;
    }
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        await client.query("DELETE FROM feeding_schedules WHERE station_id = $1", [String(req.params.id)]);
        for (const entry of entries.data) {
            await client.query("INSERT INTO feeding_schedules (station_id, time_of_day, portion_grams, active) VALUES ($1, $2, $3, $4)", [req.params.id, entry.timeOfDay, entry.portionGrams, entry.active]);
        }
        await client.query("COMMIT");
    }
    catch (error) {
        await client.query("ROLLBACK");
        throw error;
    }
    finally {
        client.release();
    }
    await audit(res.locals.admin.email, "schedule.edit", String(req.params.id), { entries: entries.data });
    res.json({ ok: true });
}));
app.get("/api/stations/:id/analytics", validateStation, asyncRoute(async (req, res) => {
    const result = await pool.query(`SELECT recorded_at AS "recordedAt", food_level AS "foodLevel", water_level AS "waterLevel",
      solar_voltage AS "solarVoltage", battery_percentage AS "batteryPercentage"
     FROM readings WHERE station_id = $1 AND recorded_at > now() - interval '7 days' ORDER BY recorded_at`, [req.params.id]);
    res.json({ trend: result.rows, dailyVisits: [] });
}));
app.get("/api/admin/overview", auth_js_1.requireAdmin, asyncRoute(async (_req, res) => {
    await expireCommands();
    const result = await pool.query(`SELECT s.id, s.name, s.location, r.food_level AS "foodLevel", r.water_level AS "waterLevel",
      r.battery_percentage AS "batteryPercentage", r.solar_voltage AS "solarVoltage",
      r.recorded_at AS "lastSeen", r.recorded_at > now() - interval '10 minutes' AS online
     FROM stations s LEFT JOIN LATERAL
       (SELECT * FROM readings WHERE station_id = s.id ORDER BY recorded_at DESC LIMIT 1) r ON true
     ORDER BY s.name`);
    res.json(result.rows);
}));
app.get("/api/admin/stations/:id/history", auth_js_1.requireAdmin, validateStation, asyncRoute(async (req, res) => {
    const page = Math.max(1, Number(req.query.page ?? 1));
    const limit = Math.min(100, Math.max(1, Number(req.query.limit ?? 25)));
    const offset = (page - 1) * limit;
    const result = await pool.query(`SELECT id, occurred_at AS "occurredAt", grams, triggered_by AS source, requested_by AS "requestedBy"
     FROM feeding_events WHERE station_id = $1 ORDER BY occurred_at DESC LIMIT $2 OFFSET $3`, [String(req.params.id), limit, offset]);
    res.json({ page, limit, items: result.rows });
}));
app.get("/api/admin/alerts", auth_js_1.requireAdmin, asyncRoute(async (req, res) => {
    const resolved = req.query.resolved === undefined ? null : req.query.resolved === "true";
    const type = typeof req.query.type === "string" ? req.query.type : null;
    const result = await pool.query(`SELECT id, station_id AS "stationId", type, message, resolved, created_at AS "createdAt",
      resolved_at AS "resolvedAt", resolved_by AS "resolvedBy"
     FROM alerts WHERE ($1::boolean IS NULL OR resolved = $1) AND ($2::text IS NULL OR type = $2)
     ORDER BY created_at DESC LIMIT 100`, [resolved, type]);
    res.json(result.rows);
}));
app.post("/api/admin/stations/:id/commands", auth_js_1.requireAdmin, validateStation, asyncRoute(async (req, res) => {
    const parsed = commandSchema.safeParse(req.body);
    if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid command" });
        return;
    }
    await expireCommands(String(req.params.id));
    const current = await pool.query(`SELECT r.food_level AS "foodLevel", r.recorded_at AS "recordedAt",
      (SELECT count(*) FROM device_commands WHERE station_id = $1 AND requested_by = $2
        AND created_at > now() - interval '1 hour') AS hourly_count,
      (SELECT count(*) FROM device_commands WHERE station_id = $1 AND status = 'pending') AS pending_count
     FROM readings r WHERE r.station_id = $1 ORDER BY r.recorded_at DESC LIMIT 1`, [String(req.params.id), res.locals.admin.email]);
    const row = current.rows[0];
    if (!row || new Date(row.recordedAt).getTime() < Date.now() - 10 * 60 * 1000) {
        res.status(409).json({ error: "Station is offline" });
        return;
    }
    if (parsed.data.type === "food" && Number(row.foodLevel) <= 0) {
        res.status(409).json({ error: "Food hopper is empty" });
        return;
    }
    if (Number(row.pending_count) > 0) {
        res.status(409).json({ error: "A command is already pending" });
        return;
    }
    if (Number(row.hourly_count) >= Number(process.env.MAX_MANUAL_PER_HOUR ?? 5)) {
        res.status(429).json({ error: "Manual command limit reached" });
        return;
    }
    const id = node_crypto_1.default.randomUUID();
    await pool.query(`INSERT INTO device_commands (id, station_id, type, grams, requested_by, expires_at)
     VALUES ($1, $2, $3, $4, $5, now() + interval '2 minutes')`, [id, String(req.params.id), parsed.data.type, parsed.data.grams, res.locals.admin.email]);
    await audit(res.locals.admin.email, "command.create", String(req.params.id), { id, ...parsed.data });
    res.status(201).json({ id, status: "pending", ...parsed.data });
}));
app.get("/api/admin/commands/:id", auth_js_1.requireAdmin, validateStation, asyncRoute(async (req, res) => {
    await expireCommands(String(req.params.id));
    const result = await pool.query(`SELECT id, station_id AS "stationId", type, grams, status, requested_by AS "requestedBy",
      created_at AS "createdAt", expires_at AS "expiresAt", executed_at AS "executedAt", error
     FROM device_commands WHERE station_id = $1 ORDER BY created_at DESC LIMIT 20`, [String(req.params.id)]);
    res.json(result.rows);
}));
app.get("/api/stations/:id/commands/pending", requireStation, asyncRoute(async (req, res) => {
    await expireCommands(res.locals.stationId);
    const result = await pool.query(`SELECT id, type, grams, expires_at AS "expiresAt" FROM device_commands
     WHERE station_id = $1 AND status = 'pending' AND expires_at > now() ORDER BY created_at LIMIT 1`, [res.locals.stationId]);
    res.json(result.rows);
}));
app.post("/api/stations/:id/commands/:cmdId/ack", requireStation, asyncRoute(async (req, res) => {
    const parsed = ackSchema.safeParse(req.body);
    if (!parsed.success) {
        res.status(400).json({ error: "Invalid acknowledgement" });
        return;
    }
    const command = await pool.query("SELECT * FROM device_commands WHERE id = $1 AND station_id = $2 AND status = 'pending' AND expires_at > now()", [req.params.cmdId, res.locals.stationId]);
    if (!command.rowCount) {
        res.status(404).json({ error: "Command is missing, expired, or already acknowledged" });
        return;
    }
    const row = command.rows[0];
    await pool.query("UPDATE device_commands SET status = $1, error = $2, executed_at = CASE WHEN $1 = 'executed' THEN now() ELSE NULL END WHERE id = $3", [parsed.data.status, parsed.data.error ?? null, req.params.cmdId]);
    if (parsed.data.status === "executed" && row.type === "food") {
        await pool.query("INSERT INTO feeding_events (station_id, triggered_by, grams, requested_by) VALUES ($1, 'manual', $2, $3)", [res.locals.stationId, parsed.data.gramsDispensed ?? row.grams, row.requested_by]);
    }
    res.json({ ok: true });
}));
app.get("/api/admin/audit", auth_js_1.requireAdmin, asyncRoute(async (_req, res) => {
    const result = await pool.query(`SELECT id, admin_email AS "adminEmail", action, station_id AS "stationId", details,
      created_at AS "createdAt" FROM admin_audit_log ORDER BY created_at DESC LIMIT 200`);
    res.json(result.rows);
}));
app.get("/api/admin/settings", auth_js_1.requireAdmin, asyncRoute(async (_req, res) => {
    const result = await pool.query("SELECT key, value, updated_at AS \"updatedAt\" FROM settings ORDER BY key");
    res.json(Object.fromEntries(result.rows.map((row) => [row.key, row.value])));
}));
app.put("/api/admin/settings", auth_js_1.requireAdmin, asyncRoute(async (req, res) => {
    const parsed = zod_1.z.record(zod_1.z.string().min(1), zod_1.z.string().min(1).max(100)).safeParse(req.body);
    if (!parsed.success) {
        res.status(400).json({ error: "Settings must be non-empty strings" });
        return;
    }
    for (const [key, value] of Object.entries(parsed.data)) {
        await pool.query(`INSERT INTO settings (key, value, updated_by) VALUES ($1, $2, $3)
       ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_by = EXCLUDED.updated_by, updated_at = now()`, [key, value, res.locals.admin.email]);
    }
    await audit(res.locals.admin.email, "settings.edit", null, parsed.data);
    res.json({ ok: true });
}));
app.post("/api/stations", auth_js_1.requireAdmin, asyncRoute(async (req, res) => {
    const parsed = zod_1.z.object({
        id: stationIdSchema, name: zod_1.z.string().min(1).max(100), location: zod_1.z.string().min(1).max(200),
        apiKey: zod_1.z.string().min(16),
    }).safeParse(req.body);
    if (!parsed.success) {
        res.status(400).json({ error: "Invalid station" });
        return;
    }
    await pool.query("INSERT INTO stations (id, name, location, api_key_hash) VALUES ($1, $2, $3, $4)", [parsed.data.id, parsed.data.name, parsed.data.location, node_crypto_1.default.createHash("sha256").update(parsed.data.apiKey).digest("hex")]);
    await audit(res.locals.admin.email, "station.create", parsed.data.id, { name: parsed.data.name });
    res.status(201).json({ id: parsed.data.id, name: parsed.data.name, location: parsed.data.location });
}));
app.use((error, _req, res, _next) => {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
});
if (process.env.NODE_ENV !== "production") {
    const port = process.env.PORT ?? 3000;
    app.listen(port, () => console.log(`Server running locally on port ${port}`));
}
app.post("/api/admin/auth/logout", (_req, res) => {
    (0, auth_js_1.clearSession)(res);
    res.json({ ok: true });
});
exports.default = app;
