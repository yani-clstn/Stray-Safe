"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Great_Vibes, Syne } from "next/font/google";
import {
  AlertTriangle,
  Archive,
  ArchiveRestore,
  CheckCircle2,
  Download,
  Info,
  Search,
  ShieldAlert,
  Sliders,
} from "lucide-react";
import {
  type AlertState,
  type Severity,
  type StationAlertItem,
  fetchAdminStudentReports,
  loadAlerts,
  REPORTS_UPDATED_EVENT,
  saveAlerts,
  updateAdminStudentReport,
} from "@/lib/reportsStore";

const greatVibes = Great_Vibes({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-great-vibes",
});

const syne = Syne({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-syne",
});

type StatusTab = "all" | AlertState | "archived";

function mergeAlertsWithDbReports(
  localItems: StationAlertItem[],
  dbReports: StationAlertItem[]
): StationAlertItem[] {
  const nonReportLocal = localItems.filter(
    (item) => item.source !== "student-report"
  );
  const byId = new Map<string, StationAlertItem>();
  for (const item of [...dbReports, ...nonReportLocal]) {
    byId.set(item.id, item);
  }
  return Array.from(byId.values());
}

export default function AdminReportsPage() {
  const [alerts, setAlerts] = useState<StationAlertItem[]>(() => loadAlerts());
  const [severityFilter, setSeverityFilter] = useState<"all" | Severity>("all");
  const [statusFilter, setStatusFilter] = useState<StatusTab>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [exportNotice, setExportNotice] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);

  const syncFromStoreAndApi = useCallback(async () => {
    const localItems = loadAlerts();
    setAlerts(localItems);

    try {
      const [activeReports, archivedReports] = await Promise.all([
        fetchAdminStudentReports({ archived: false }),
        fetchAdminStudentReports({ archived: true }),
      ]);
      const merged = mergeAlertsWithDbReports(localItems, [
        ...activeReports,
        ...archivedReports,
      ]);
      setAlerts(merged);
      setSyncError(null);
    } catch (err) {
      setSyncError(
        err instanceof Error
          ? err.message
          : "Showing cached items; live database sync unavailable."
      );
    }
  }, []);

  useEffect(() => {
    void syncFromStoreAndApi();

    const handleLocalEvent = () => {
      void syncFromStoreAndApi();
    };

    window.addEventListener(REPORTS_UPDATED_EVENT, handleLocalEvent);
    window.addEventListener("storage", handleLocalEvent);

    return () => {
      window.removeEventListener(REPORTS_UPDATED_EVENT, handleLocalEvent);
      window.removeEventListener("storage", handleLocalEvent);
    };
  }, [syncFromStoreAndApi]);

  const stats = useMemo(() => {
    const activeItems = alerts.filter((a) => !a.archived);
    const openCount = activeItems.filter((a) => a.status === "open").length;
    const criticalCount = activeItems.filter(
      (a) => a.severity === "critical" && a.status !== "resolved"
    ).length;
    const resolvedCount = activeItems.filter(
      (a) => a.status === "resolved"
    ).length;
    return {
      total: activeItems.length,
      openCount,
      criticalCount,
      resolvedCount,
    };
  }, [alerts]);

  const archivedCount = useMemo(
    () => alerts.filter((a) => Boolean(a.archived)).length,
    [alerts]
  );

  const filteredAlerts = useMemo(() => {
    return alerts.filter((item) => {
      const isArchived = Boolean(item.archived);

      if (statusFilter === "archived") {
        if (!isArchived) return false;
      } else {
        if (isArchived) return false;
        if (statusFilter !== "all" && item.status !== statusFilter) {
          return false;
        }
      }

      const matchesSev =
        severityFilter === "all" ? true : item.severity === severityFilter;
      if (!matchesSev) return false;

      const q = searchQuery.trim().toLowerCase();
      if (!q) return true;

      return (
        item.title.toLowerCase().includes(q) ||
        item.stationNode.toLowerCase().includes(q) ||
        item.detail.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q)
      );
    });
  }, [alerts, severityFilter, statusFilter, searchQuery]);

  const applyItemPatch = async (
    id: string,
    patch: { status?: AlertState; severity?: Severity; archived?: boolean }
  ) => {
    const target = alerts.find((item) => item.id === id);
    if (!target) return;

    const optimistic = alerts.map((item) =>
      item.id === id ? { ...item, ...patch } : item
    );
    setAlerts(optimistic);
    saveAlerts(
      optimistic.filter((item) => item.source !== "student-report" || !item.dbId)
    );

    if (target.dbId !== undefined) {
      try {
        const updated = await updateAdminStudentReport(target.dbId, patch);
        setAlerts((prev) =>
          prev.map((item) => (item.id === id ? updated : item))
        );
        setSyncError(null);
      } catch (err) {
        setSyncError(
          err instanceof Error
            ? err.message
            : "Failed to save report update to database."
        );
        void syncFromStoreAndApi();
      }
    }
  };

  const updateAlertStatus = (id: string, nextStatus: AlertState) => {
    void applyItemPatch(id, { status: nextStatus });
  };

  const updateAlertSeverity = (id: string, nextSeverity: Severity) => {
    void applyItemPatch(id, { severity: nextSeverity });
  };

  const toggleArchiveAlert = (id: string, archived: boolean) => {
    void applyItemPatch(id, { archived });
  };

  const handleExportCsv = () => {
    const headers = [
      "ID",
      "Timestamp",
      "Severity",
      "Status",
      "Archived",
      "Title",
      "Node",
      "Detail",
    ];
    const rows = filteredAlerts.map((a) =>
      [
        a.id,
        a.timestamp,
        a.severity,
        a.status,
        a.archived ? "yes" : "no",
        a.title,
        a.stationNode,
        a.detail,
      ]
        .map((cell) => `"${String(cell).replaceAll('"', '""')}"`)
        .join(",")
    );
    const csvContent = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "stray-safe-alerts-report.csv";
    link.click();
    URL.revokeObjectURL(url);
    setExportNotice(`Exported ${filteredAlerts.length} alert record(s) to CSV.`);
    window.setTimeout(() => setExportNotice(null), 3500);
  };

  return (
    <div
      className={`${greatVibes.variable} ${syne.variable} min-w-0 flex-1 px-5 sm:px-8 py-6 sm:py-8 space-y-6 text-[#243024]`}
    >
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#608460]">
            Hi there,{" "}
            <span className="font-[family-name:var(--font-great-vibes)] text-3xl sm:text-4xl font-normal text-[#756BAA]">
              Althea!
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-[#4F5E4F] mt-0.5">
            Monitor station alerts, triage sensor notices, and export incident
            reports.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#608460] hover:bg-[#527252] px-4 py-2 text-xs font-bold text-[#FFFFEA] shadow-2xs transition cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV</span>
          </button>

          <Link
            href="/admin/telemetry"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#756BAA]/25 bg-white/85 hover:bg-[#C0AAEA]/15 px-3.5 py-2 text-xs font-bold text-[#756BAA] transition"
          >
            <Sliders className="h-3.5 w-3.5" />
            <span>Telemetry Controls</span>
          </Link>
        </div>
      </header>

      {exportNotice && (
        <div className="rounded-2xl border border-[#608460]/30 bg-[#C2D198]/35 px-4 py-2.5 text-xs font-bold text-[#243024]">
          {exportNotice}
        </div>
      )}

      {syncError && (
        <div className="rounded-2xl border border-[#756BAA]/30 bg-[#C0AAEA]/20 px-4 py-2.5 text-xs font-semibold text-[#243024]">
          {syncError}
        </div>
      )}

      {/* KPI Summary Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-[#756BAA]/15 bg-white/88 p-4 shadow-2xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#4F5E4F]">
            Total Logs
          </p>
          <p className="mt-1 font-[family-name:var(--font-syne)] text-2xl font-extrabold text-[#243024]">
            {stats.total}
          </p>
        </div>
        <div className="rounded-2xl border border-[#756BAA]/15 bg-white/88 p-4 shadow-2xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#756BAA]">
            Open Alerts
          </p>
          <p className="mt-1 font-[family-name:var(--font-syne)] text-2xl font-extrabold text-[#756BAA]">
            {stats.openCount}
          </p>
        </div>
        <div className="rounded-2xl border border-[#756BAA]/15 bg-white/88 p-4 shadow-2xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#756BAA]">
            Active Critical
          </p>
          <p className="mt-1 font-[family-name:var(--font-syne)] text-2xl font-extrabold text-[#243024]">
            {stats.criticalCount}
          </p>
        </div>
        <div className="rounded-2xl border border-[#608460]/20 bg-white/88 p-4 shadow-2xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#608460]">
            Resolved
          </p>
          <p className="mt-1 font-[family-name:var(--font-syne)] text-2xl font-extrabold text-[#608460]">
            {stats.resolvedCount}
          </p>
        </div>
      </section>

      {/* Alert Feed & Filters */}
      <section className="rounded-3xl border border-[#756BAA]/15 bg-white/90 p-5 sm:p-6 shadow-2xs space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Severity & State Filters */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: "all", label: "All Severity" },
                { id: "critical", label: "Critical" },
                { id: "warning", label: "Warning" },
                { id: "info", label: "Info" },
              ] as const
            ).map((tab) => {
              const active = severityFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSeverityFilter(tab.id)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                    active
                      ? "bg-[#756BAA] text-[#FFFFEA]"
                      : "bg-[#FFFFEA] text-[#243024] border border-[#756BAA]/20 hover:bg-[#C0AAEA]/15"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}

            <span className="mx-1 text-[#756BAA]/30">|</span>

            {(
              [
                { id: "all", label: "Any Status" },
                { id: "open", label: "Open" },
                { id: "acknowledged", label: "Acknowledged" },
                { id: "resolved", label: "Resolved" },
                { id: "archived", label: `Archived (${archivedCount})` },
              ] as const
            ).map((st) => {
              const active = statusFilter === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setStatusFilter(st.id)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                    active
                      ? "bg-[#608460] text-[#FFFFEA]"
                      : "bg-[#FFFFEA] text-[#4F5E4F] border border-[#608460]/20 hover:bg-[#C2D198]/25"
                  }`}
                >
                  {st.label}
                </button>
              );
            })}
          </div>

          {/* Search Input */}
          <div className="relative w-full lg:w-64">
            <Search className="h-3.5 w-3.5 text-[#4F5E4F] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search alert, sensor, ID..."
              className="w-full rounded-xl border border-[#756BAA]/20 bg-[#FFFFEA] pl-8 pr-3 py-1.5 text-xs text-[#243024] placeholder:text-[#4F5E4F]/60 focus:outline-none focus:border-[#756BAA]"
            />
          </div>
        </div>

        {/* Alert Rows */}
        <div className="divide-y divide-[#756BAA]/12">
          {filteredAlerts.length === 0 ? (
            <p className="py-8 text-center text-xs text-[#4F5E4F]">
              {statusFilter === "archived"
                ? "No archived reports or alerts yet."
                : "No reports or alerts match your current filters."}
            </p>
          ) : (
            filteredAlerts.map((alert) => {
              const SevIcon =
                alert.severity === "critical"
                  ? ShieldAlert
                  : alert.severity === "warning"
                    ? AlertTriangle
                    : Info;

              return (
                <article
                  key={alert.id}
                  className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div
                      className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        alert.severity === "critical"
                          ? "bg-[#756BAA] text-[#FFFFEA]"
                          : alert.severity === "warning"
                            ? "bg-[#C0AAEA]/35 text-[#756BAA]"
                            : "bg-[#C2D198]/45 text-[#608460]"
                      }`}
                    >
                      <SevIcon className="h-4 w-4" />
                    </div>

                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-bold text-[#756BAA]">
                          {alert.id}
                        </span>
                        <span className="text-xs sm:text-sm font-bold text-[#243024]">
                          {alert.title}
                        </span>
                        <span className="text-[11px] text-[#4F5E4F]">
                          · {alert.timestamp}
                        </span>
                      </div>

                      <p className="text-[11px] font-semibold text-[#608460]">
                        {alert.stationNode}
                      </p>
                      <p className="text-xs leading-relaxed text-[#4F5E4F]">
                        {alert.detail}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <label className="sr-only" htmlFor={`severity-${alert.id}`}>
                      Severity for {alert.id}
                    </label>
                    <select
                      id={`severity-${alert.id}`}
                      value={alert.severity}
                      onChange={(e) =>
                        updateAlertSeverity(
                          alert.id,
                          e.target.value as Severity
                        )
                      }
                      aria-label={`Severity for ${alert.id}`}
                      className="rounded-xl border border-[#756BAA]/25 bg-[#FFFFEA] px-2.5 py-1.5 text-[11px] font-bold text-[#243024] focus:outline-none focus:border-[#756BAA] cursor-pointer"
                    >
                      <option value="critical">Critical</option>
                      <option value="warning">Warning</option>
                      <option value="info">Info</option>
                    </select>

                    <span
                      className={`rounded-full px-3 py-1 text-[11px] font-bold capitalize ${
                        alert.archived
                          ? "bg-[#756BAA]/15 text-[#756BAA]"
                          : alert.status === "resolved"
                            ? "bg-[#C2D198]/50 text-[#243024]"
                            : alert.status === "acknowledged"
                              ? "bg-[#C0AAEA]/30 text-[#756BAA]"
                              : "bg-[#608460]/18 text-[#608460]"
                      }`}
                    >
                      {alert.archived ? "Archived" : alert.status}
                    </span>

                    {!alert.archived && alert.status === "open" && (
                      <button
                        type="button"
                        onClick={() =>
                          updateAlertStatus(alert.id, "acknowledged")
                        }
                        className="rounded-xl border border-[#756BAA]/30 bg-[#FFFFEA] hover:bg-[#C0AAEA]/20 px-3 py-1.5 text-xs font-bold text-[#756BAA] transition cursor-pointer"
                      >
                        Acknowledge
                      </button>
                    )}

                    {!alert.archived && alert.status !== "resolved" && (
                      <button
                        type="button"
                        onClick={() => updateAlertStatus(alert.id, "resolved")}
                        className="inline-flex items-center gap-1 rounded-xl bg-[#608460] hover:bg-[#527252] px-3 py-1.5 text-xs font-bold text-[#FFFFEA] transition cursor-pointer"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Resolve</span>
                      </button>
                    )}

                    {alert.archived ? (
                      <button
                        type="button"
                        onClick={() => toggleArchiveAlert(alert.id, false)}
                        className="inline-flex items-center gap-1 rounded-xl border border-[#756BAA]/30 bg-[#FFFFEA] hover:bg-[#C0AAEA]/20 px-3 py-1.5 text-xs font-bold text-[#756BAA] transition cursor-pointer"
                      >
                        <ArchiveRestore className="h-3.5 w-3.5" />
                        <span>Restore</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => toggleArchiveAlert(alert.id, true)}
                        className="inline-flex items-center gap-1 rounded-xl border border-[#756BAA]/25 bg-white hover:bg-[#C0AAEA]/15 px-3 py-1.5 text-xs font-bold text-[#4F5E4F] hover:text-[#243024] transition cursor-pointer"
                      >
                        <Archive className="h-3.5 w-3.5" />
                        <span>Archive</span>
                      </button>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}