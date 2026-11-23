import { pgTable, text, timestamp, integer, real, boolean, serial, jsonb } from "drizzle-orm/pg-core";

export const stations = pgTable("stations", {
  id: text("id").primaryKey(), // e.g., "station-01"
  name: text("name").notNull(),
  location: text("location").notNull(),
  apiKeyHash: text("api_key_hash").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const readings = pgTable("readings", {
  id: serial("id").primaryKey(),
  stationId: text("station_id").references(() => stations.id),
  foodLevel: integer("food_level").notNull(), // Percentage 0-100%
  waterLevel: integer("water_level").notNull(), // Percentage 0-100%
  solarVoltage: integer("solar_voltage").notNull(),
  batteryPercentage: real("battery_percentage").notNull(),
  motionEvent: boolean("motion_event").default(false),
  recordedAt: timestamp("recorded_at").defaultNow(),
});

export const alerts = pgTable("alerts", {
  id: serial("id").primaryKey(),
  stationId: text("station_id").references(() => stations.id),
  type: text("type").notNull(),
  message: text("message").notNull(),
  resolved: boolean("resolved").default(false).notNull(),
  resolvedAt: timestamp("resolved_at"),
  resolvedBy: text("resolved_by"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const feedingSchedules = pgTable("feeding_schedules", {
  id: serial("id").primaryKey(),
  stationId: text("station_id").references(() => stations.id),
  timeOfDay: text("time_of_day").notNull(), // e.g., "08:00"
  portionGrams: integer("portion_grams").notNull(),
  active: boolean("active").default(true),
});

export const feedingEvents = pgTable("feeding_events", {
  id: serial("id").primaryKey(),
  stationId: text("station_id").references(() => stations.id),
  triggeredBy: text("triggered_by").notNull(), // "schedule" | "motion" | "manual"
  grams: integer("grams"),
  requestedBy: text("requested_by"),
  occurredAt: timestamp("occurred_at").defaultNow(),
});

export const deviceCommands = pgTable("device_commands", {
  id: text("id").primaryKey(),
  stationId: text("station_id").references(() => stations.id).notNull(),
  type: text("type").notNull(), // "food" | "water"
  grams: integer("grams").notNull(),
  status: text("status").notNull().default("pending"),
  requestedBy: text("requested_by").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  executedAt: timestamp("executed_at"),
  error: text("error"),
});

export const admins = pgTable("admins", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const adminAuditLog = pgTable("admin_audit_log", {
  id: serial("id").primaryKey(),
  adminEmail: text("admin_email").notNull(),
  action: text("action").notNull(),
  stationId: text("station_id").references(() => stations.id),
  details: jsonb("details").notNull().default({}),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  updatedBy: text("updated_by"),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});