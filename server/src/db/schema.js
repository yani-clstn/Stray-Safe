"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.settings = exports.adminAuditLog = exports.admins = exports.deviceCommands = exports.feedingEvents = exports.feedingSchedules = exports.alerts = exports.readings = exports.stations = void 0;
const pg_core_1 = require("drizzle-orm/pg-core");

exports.stations = (0, pg_core_1.pgTable)("stations", {
    id: (0, pg_core_1.text)("id").primaryKey(), // e.g., "station-01"
    name: (0, pg_core_1.text)("name").notNull(),
    location: (0, pg_core_1.text)("location").notNull(),
    apiKeyHash: (0, pg_core_1.text)("api_key_hash").notNull(),
    createdAt: (0, pg_core_1.timestamp)("created_at").defaultNow(),
});
exports.readings = (0, pg_core_1.pgTable)("readings", {
    id: (0, pg_core_1.serial)("id").primaryKey(),
    stationId: (0, pg_core_1.text)("station_id").references(() => exports.stations.id),
    foodLevel: (0, pg_core_1.integer)("food_level").notNull(), // Percentage 0-100%
    waterLevel: (0, pg_core_1.integer)("water_level").notNull(), // Percentage 0-100%
    solarVoltage: (0, pg_core_1.integer)("solar_voltage").notNull(),
    batteryPercentage: (0, pg_core_1.real)("battery_percentage").notNull(),
    motionEvent: (0, pg_core_1.boolean)("motion_event").default(false),
    recordedAt: (0, pg_core_1.timestamp)("recorded_at").defaultNow(),
});
exports.alerts = (0, pg_core_1.pgTable)("alerts", {
    id: (0, pg_core_1.serial)("id").primaryKey(),
    stationId: (0, pg_core_1.text)("station_id").references(() => exports.stations.id),
    type: (0, pg_core_1.text)("type").notNull(),
    message: (0, pg_core_1.text)("message").notNull(),
    resolved: (0, pg_core_1.boolean)("resolved").default(false).notNull(),
    resolvedAt: (0, pg_core_1.timestamp)("resolved_at"),
    resolvedBy: (0, pg_core_1.text)("resolved_by"),
    createdAt: (0, pg_core_1.timestamp)("created_at").defaultNow().notNull(),
});
exports.feedingSchedules = (0, pg_core_1.pgTable)("feeding_schedules", {
    id: (0, pg_core_1.serial)("id").primaryKey(),
    stationId: (0, pg_core_1.text)("station_id").references(() => exports.stations.id),
    timeOfDay: (0, pg_core_1.text)("time_of_day").notNull(), // e.g., "08:00"
    portionGrams: (0, pg_core_1.integer)("portion_grams").notNull(),
    active: (0, pg_core_1.boolean)("active").default(true),
});
exports.feedingEvents = (0, pg_core_1.pgTable)("feeding_events", {
    id: (0, pg_core_1.serial)("id").primaryKey(),
    stationId: (0, pg_core_1.text)("station_id").references(() => exports.stations.id),
    triggeredBy: (0, pg_core_1.text)("triggered_by").notNull(), // "schedule" | "motion" | "manual"
    grams: (0, pg_core_1.integer)("grams"),
    requestedBy: (0, pg_core_1.text)("requested_by"),
    occurredAt: (0, pg_core_1.timestamp)("occurred_at").defaultNow(),
});
exports.deviceCommands = (0, pg_core_1.pgTable)("device_commands", {
    id: (0, pg_core_1.text)("id").primaryKey(),
    stationId: (0, pg_core_1.text)("station_id").references(() => exports.stations.id).notNull(),
    type: (0, pg_core_1.text)("type").notNull(), // "food" | "water"
    grams: (0, pg_core_1.integer)("grams").notNull(),
    status: (0, pg_core_1.text)("status").notNull().default("pending"),
    requestedBy: (0, pg_core_1.text)("requested_by").notNull(),
    createdAt: (0, pg_core_1.timestamp)("created_at").defaultNow().notNull(),
    expiresAt: (0, pg_core_1.timestamp)("expires_at").notNull(),
    executedAt: (0, pg_core_1.timestamp)("executed_at"),
    error: (0, pg_core_1.text)("error"),
});
exports.admins = (0, pg_core_1.pgTable)("admins", {
    id: (0, pg_core_1.serial)("id").primaryKey(),
    name: (0, pg_core_1.text)("name").notNull(),
    email: (0, pg_core_1.text)("email").notNull().unique(),
    passwordHash: (0, pg_core_1.text)("password_hash").notNull(),
    isActive: (0, pg_core_1.boolean)("is_active").default(true).notNull(),
    createdAt: (0, pg_core_1.timestamp)("created_at").defaultNow().notNull(),
});
exports.adminAuditLog = (0, pg_core_1.pgTable)("admin_audit_log", {
    id: (0, pg_core_1.serial)("id").primaryKey(),
    adminEmail: (0, pg_core_1.text)("admin_email").notNull(),
    action: (0, pg_core_1.text)("action").notNull(),
    stationId: (0, pg_core_1.text)("station_id").references(() => exports.stations.id),
    details: (0, pg_core_1.jsonb)("details").notNull().default({}),
    createdAt: (0, pg_core_1.timestamp)("created_at").defaultNow().notNull(),
});
exports.settings = (0, pg_core_1.pgTable)("settings", {
    key: (0, pg_core_1.text)("key").primaryKey(),
    value: (0, pg_core_1.text)("value").notNull(),
    updatedBy: (0, pg_core_1.text)("updated_by"),
    updatedAt: (0, pg_core_1.timestamp)("updated_at").defaultNow().notNull(),
});
