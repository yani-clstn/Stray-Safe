export type Severity = "critical" | "warning" | "info";
export type AlertState = "open" | "acknowledged" | "resolved";

export type IssueCategory =
  | "Empty / Jammed Feeder"
  | "Water Bowl / Pump Issue"
  | "Power / Solar / Sensor Alert"
  | "Stray Animal Care / Safety";

export interface StationAlertItem {
  id: string;
  dbId?: number;
  timestamp: string;
  severity: Severity;
  status: AlertState;
  archived?: boolean;
  title: string;
  stationNode: string;
  detail: string;
  reporterName?: string;
  contactInfo?: string;
  source?: "system" | "student-report";
}

export interface StudentReportPayload {
  reporterName?: string;
  contactInfo?: string;
  email?: string;
  category: IssueCategory;
  areaDetail: string;
  description: string;
  stationId?: string | null;
}

export interface BackendStudentReport {
  id: number;
  ticketCode: string;
  stationId: string | null;
  reporterName: string;
  contactInfo: string | null;
  email?: string | null;
  category: IssueCategory;
  areaDetail: string;
  severity: Severity;
  status: AlertState;
  description: string;
  archived: boolean;
  createdAt: string;
}

export const REPORTS_STORAGE_KEY = "straysafe_reports_v1";
export const REPORTS_UPDATED_EVENT = "straysafe:reports-updated";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/+$/, "");

function apiUrl(path: string): string {
  return API_BASE ? `${API_BASE}${path}` : path;
}

export const INITIAL_ALERTS: StationAlertItem[] = [
  {
    id: "ALT-204",
    timestamp: "12:18 PM",
    severity: "warning",
    status: "open",
    archived: false,
    title: "Water reservoir below 45% refill threshold",
    stationNode: "STN-CVSU-01 · Water Float Sensor",
    detail:
      "Bowl hydration dropped to 42% after midday heat. Auto-refill queued or manual pump available.",
    source: "system",
  },
  {
    id: "ALT-203",
    timestamp: "10:05 AM",
    severity: "info",
    status: "acknowledged",
    archived: false,
    title: "Morning kibble portion dispensed cleanly",
    stationNode: "STN-CVSU-01 · Servo Auger",
    detail:
      "100g scheduled portion delivered with normal motor current and zero jam.",
    source: "system",
  },
  {
    id: "ALT-202",
    timestamp: "08:40 AM",
    severity: "critical",
    status: "open",
    archived: false,
    title: "Solar charge dip under overcast sky",
    stationNode: "STN-CVSU-01 · Solar Charge Controller",
    detail:
      "Panel input dipped to 11.4V during cloud cover; battery reserve remains stable at 84%.",
    source: "system",
  },
  {
    id: "ALT-201",
    timestamp: "Yesterday · 06:10 PM",
    severity: "info",
    status: "resolved",
    archived: false,
    title: "PIR motion sensor heartbeat restored",
    stationNode: "STN-CVSU-01 · IR/PIR Node",
    detail:
      "Brief packet delay cleared automatically; live visitor detections resuming normally.",
    source: "system",
  },
];

function mapCategoryToSeverity(category: IssueCategory): Severity {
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

export function mapBackendReportToAlert(report: BackendStudentReport): StationAlertItem {
  const cleanReporter = report.reporterName?.trim() || "Anonymous Supporter";
  const contactPart = report.contactInfo?.trim() ? ` · Contact: ${report.contactInfo.trim()}` : "";
  const formattedTime = report.createdAt
    ? new Date(report.createdAt).toLocaleString([], {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "Just now";

  return {
    id: report.ticketCode || `RPT-${report.id}`,
    dbId: report.id,
    timestamp: formattedTime,
    severity: report.severity,
    status: report.status,
    archived: Boolean(report.archived),
    title: `${report.category} — ${report.areaDetail || "Campus Station"}`,
    stationNode: `Student Report · ${report.areaDetail || "CvSU Imus"}`,
    detail: `${report.description} (Reported by ${cleanReporter}${contactPart})`,
    reporterName: cleanReporter,
    contactInfo: report.contactInfo ?? undefined,
    source: "student-report",
  };
}

export function loadAlerts(): StationAlertItem[] {
  if (typeof window === "undefined") return INITIAL_ALERTS;
  try {
    const raw = window.localStorage.getItem(REPORTS_STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(REPORTS_STORAGE_KEY, JSON.stringify(INITIAL_ALERTS));
      return INITIAL_ALERTS;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return INITIAL_ALERTS;
    return parsed.map((item: StationAlertItem) => ({
      ...item,
      archived: Boolean(item.archived),
    }));
  } catch {
    return INITIAL_ALERTS;
  }
}

export function saveAlerts(items: StationAlertItem[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(REPORTS_STORAGE_KEY, JSON.stringify(items));
    window.dispatchEvent(new Event(REPORTS_UPDATED_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

export function submitStudentReport(payload: StudentReportPayload): StationAlertItem {
  const existing = loadAlerts();
  const ticketId = `RPT-${Math.floor(1000 + Math.random() * 9000)}`;
  const timeLabel = new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  const cleanReporter = payload.reporterName?.trim() || "Anonymous Supporter";
  const cleanContact = payload.contactInfo?.trim();
  const contactPart = cleanContact ? ` · Contact: ${cleanContact}` : "";

  const newAlert: StationAlertItem = {
    id: ticketId,
    timestamp: `Today · ${timeLabel}`,
    severity: mapCategoryToSeverity(payload.category),
    status: "open",
    archived: false,
    title: `${payload.category} — ${payload.areaDetail.trim() || "Campus Station"}`,
    stationNode: `Student Report · ${payload.areaDetail.trim() || "CvSU Imus"}`,
    detail: `${payload.description.trim()} (Reported by ${cleanReporter}${contactPart})`,
    reporterName: cleanReporter,
    contactInfo: cleanContact,
    source: "student-report",
  };

  saveAlerts([newAlert, ...existing]);
  return newAlert;
}

export async function submitStudentReportApi(
  payload: StudentReportPayload,
): Promise<StationAlertItem> {
  const res = await fetch(apiUrl("/api/reports"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(data.error || "Failed to submit student report");
  }

  const created = (await res.json()) as BackendStudentReport;
  const mapped = mapBackendReportToAlert(created);
  saveAlerts([mapped, ...loadAlerts()]);
  return mapped;
}

export async function fetchAdminStudentReports(options?: {
  archived?: boolean;
  status?: AlertState;
  severity?: Severity;
}): Promise<StationAlertItem[]> {
  const params = new URLSearchParams();
  if (options?.archived !== undefined) params.set("archived", String(options.archived));
  if (options?.status) params.set("status", options.status);
  if (options?.severity) params.set("severity", options.severity);

  const query = params.toString();
  const res = await fetch(apiUrl(`/api/admin/reports${query ? `?${query}` : ""}`), {
    credentials: "include",
    cache: "no-store",
  });

  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(data.error || "Failed to load student reports");
  }

  const rows = (await res.json()) as BackendStudentReport[];
  return rows.map(mapBackendReportToAlert);
}

export async function updateAdminStudentReport(
  dbId: number,
  updates: { severity?: Severity; status?: AlertState; archived?: boolean },
): Promise<StationAlertItem> {
  const res = await fetch(apiUrl(`/api/admin/reports/${dbId}`), {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(updates),
  });

  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(data.error || "Failed to update student report");
  }

  const updated = (await res.json()) as BackendStudentReport;
  return mapBackendReportToAlert(updated);
}