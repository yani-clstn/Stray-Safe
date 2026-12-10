import { getApiBase } from "./apiBase";

const API_URL = getApiBase("");

class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });

  if (!res.ok) {
    const body = await res.text();
    throw new ApiError(body || res.statusText, res.status);
  }

  return res.json() as Promise<T>;
}

export type Reading = {
  id: number;
  stationId: string;
  foodLevel: number;
  waterLevel: number;
  solarVoltage: number | null;
  batteryPercentage: number | null;
  motionEvent: boolean;
  recordedAt: string;
  status: "online" | "offline";
};

export type Station = {
  id: string;
  name: string;
  location: string | null;
  createdAt: string;
};

export type Alert = {
  id: number;
  stationId: string;
  type: "low_food" | "low_water" | "low_battery" | "offline";
  message: string;
  resolved: boolean;
  createdAt: string;
};

export type ScheduleEntry = {
  id: number;
  stationId: string;
  timeOfDay: string;
  portionGrams: number;
  active: boolean;
};

export type AnalyticsResponse = {
  dailyVisits: { day: string; visits: number }[];
  trend: {
    recordedAt: string;
    foodLevel: number;
    waterLevel: number;
    solarVoltage: number | null;
    batteryPercentage: number | null;
  }[];
};

export type AdminStation = {
  id: string;
  name: string;
  location: string;
  foodLevel: number | null;
  waterLevel: number | null;
  batteryPercentage: number | null;
  solarVoltage: number | null;
  lastSeen: string | null;
  online: boolean;
};

export type Command = {
  id: string;
  stationId?: string;
  type: "food" | "water";
  grams: number;
  status: "pending" | "executed" | "failed" | "expired";
  requestedBy: string;
  createdAt: string;
  expiresAt: string;
  executedAt?: string;
  error?: string;
};

export const api = {
  stations: {
    list: () => request<Station[]>("/api/stations", { cache: "no-store" }),
    get: (id: string) => request<Station>(`/api/stations/${id}`),
  },
  readings: {
    latest: (stationId: string) =>
      request<Reading>(`/api/stations/${stationId}/latest`, { cache: "no-store" }),
  },
  alerts: {
    list: (stationId: string, resolved?: boolean) =>
      request<Alert[]>(
        `/api/stations/${stationId}/alerts${resolved !== undefined ? `?resolved=${resolved}` : ""}`
      ),
    resolve: (stationId: string, alertId: number) =>
      request(`/api/stations/${stationId}/alerts/${alertId}/resolve`, { method: "POST" }),
  },
  schedule: {
    list: (stationId: string) => request<ScheduleEntry[]>(`/api/stations/${stationId}/schedule`),
    update: (stationId: string, entries: Omit<ScheduleEntry, "id" | "stationId">[]) =>
      request(`/api/stations/${stationId}/schedule`, {
        method: "PUT",
        body: JSON.stringify(entries),
      }),
  },
  analytics: {
    get: (stationId: string, range = "7d") =>
      request<AnalyticsResponse>(`/api/stations/${stationId}/analytics?range=${range}`),
  },
  auth: {
    session: () => request<{ user: { email: string } | null; isAdmin: boolean }>("/api/auth/session"),
    devLogin: (email: string) => request("/api/auth/dev-login", { method: "POST", body: JSON.stringify({ email }) }),
  },
  admin: {
    overview: () => request<AdminStation[]>("/api/admin/overview"),
    alerts: (resolved?: boolean) =>
      request<Alert[]>(`/api/admin/alerts${resolved === undefined ? "" : `?resolved=${resolved}`}`),
    resolveAlert: (stationId: string, alertId: number) =>
      request(`/api/stations/${stationId}/alerts/${alertId}/resolve`, { method: "POST" }),
    history: (stationId: string, page = 1) =>
      request<{ items: (FeedingEvent & { source: string })[]; page: number; limit: number }>(
        `/api/admin/stations/${stationId}/history?page=${page}`,
      ),
    command: (stationId: string, type: "food" | "water", grams: number) =>
      request<Command>(`/api/admin/stations/${stationId}/commands`, {
        method: "POST", body: JSON.stringify({ type, grams }),
      }),
    restock: (stationId: string, gramsAdded: number) =>
      request<{ ok: boolean; stationId: string; gramsAdded: number; recordedAt: string }>(
        `/api/admin/stations/${stationId}/restocks`,
        { method: "POST", body: JSON.stringify({ gramsAdded }) },
      ),
    commands: (stationId: string) =>
      request<Command[]>(`/api/admin/commands/${stationId}`, { cache: "no-store" }),
    audit: () => request<AuditEntry[]>("/api/admin/audit"),
    settings: () => request<Record<string, string>>("/api/admin/settings", { cache: "no-store" }),
    updateSettings: (settings: Record<string, string>) =>
      request("/api/admin/settings", { method: "PUT", body: JSON.stringify(settings) }),
  },
};

export type FeedingEvent = {
  id: number;
  occurredAt: string;
  grams: number | null;
  requestedBy: string | null;
};

export type AuditEntry = {
  id: number;
  adminEmail: string;
  action: string;
  stationId: string | null;
  details: Record<string, unknown>;
  createdAt: string;
};
