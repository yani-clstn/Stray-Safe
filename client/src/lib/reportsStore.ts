export type Severity = "critical" | "warning" | "info";
export type AlertState = "open" | "acknowledged" | "resolved";

export type IssueCategory =
  | "Empty / Jammed Feeder"
  | "Water Bowl / Pump Issue"
  | "Power / Solar / Sensor Alert"
  | "Stray Animal Care / Safety";

export interface StationAlertItem {
  id: string;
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
  category: IssueCategory;
  areaDetail: string;
  description: string;
}

export const REPORTS_STORAGE_KEY = "straysafe_reports_v1";
export const REPORTS_UPDATED_EVENT = "straysafe:reports-updated";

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

export function loadAlerts(): StationAlertItem[] {
  if (typeof window === "undefined") return INITIAL_ALERTS;
  try {
    const raw = window.localStorage.getItem(REPORTS_STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(
        REPORTS_STORAGE_KEY,
        JSON.stringify(INITIAL_ALERTS)
      );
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

export function submitStudentReport(
  payload: StudentReportPayload
): StationAlertItem {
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