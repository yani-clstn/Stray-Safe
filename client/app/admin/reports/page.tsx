"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Great_Vibes, Syne } from "next/font/google";
import {
  Archive,
  CheckCircle2,
  Download,
  Eye,
  RefreshCw,
  RotateCcw,
  Search,
} from "lucide-react";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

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

type ReportSeverity = "critical" | "warning" | "info";
type ReportStatus = "open" | "acknowledged" | "resolved";
type SeverityFilter = "all" | ReportSeverity;
type StatusFilter = "all" | ReportStatus;
type DateFilter = "all" | "today" | "7d" | "30d";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface StudentReportRecord {
  id: number;
  ticketCode: string;
  stationId: string | null;
  reporterName: string;
  contactInfo?: string | null;
  email?: string | null;
  category: string;
  areaDetail: string;
  severity: ReportSeverity;
  status: ReportStatus;
  description: string;
  archived: boolean;
  createdAt: string;
  resolvedEmailedAt?: string | null;
}

function getReportEmail(report: StudentReportRecord): string | null {
  const email = report.email?.trim();
  if (email) return email;
  const contactInfo = report.contactInfo?.trim();
  return contactInfo && EMAIL_PATTERN.test(contactInfo) ? contactInfo : null;
}

function formatDateLabel(raw: string | null | undefined): string {
  if (!raw) return "—";
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return raw;
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatTimeAgo(raw: string | null | undefined): string {
  if (!raw) return "";
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return "";
  const diffMs = Math.max(0, Date.now() - parsed.getTime());
  const diffMins = Math.floor(diffMs / (1000 * 60));
  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return "1d ago";
  return `${diffDays}d ago`;
}

function severityBadgeClasses(severity: ReportSeverity): string {
  switch (severity) {
    case "critical":
      return "bg-red-100 text-red-700";
    case "warning":
      return "bg-[#C0AAEA]/35 text-[#756BAA]";
    case "info":
    default:
      return "bg-[#C2D198]/45 text-[#243024]";
  }
}

function statusBadgeClasses(status: ReportStatus): string {
  switch (status) {
    case "resolved":
      return "bg-[#608460]/15 text-[#608460]";
    case "acknowledged":
      return "bg-[#C0AAEA]/25 text-[#756BAA]";
    case "open":
    default:
      return "bg-amber-100 text-amber-800";
  }
}

export default function AdminReportsPage() {
  const [activeReports, setActiveReports] = useState<StudentReportRecord[]>([]);
  const [archivedReports, setArchivedReports] = useState<StudentReportRecord[]>([]);
  const [viewArchived, setViewArchived] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [reportToResolve, setReportToResolve] = useState<StudentReportRecord | null>(null);
  const [notifyReporter, setNotifyReporter] = useState(true);

  const [severityFilter, setSeverityFilter] = useState<SeverityFilter>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [dateFilter, setDateFilter] = useState<DateFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const loadReports = useCallback(async (isManualRefresh = false) => {
    if (isManualRefresh) setRefreshing(true);
    setErrorMessage(null);
    try {
      const [activeRes, archivedRes] = await Promise.all([
        fetch(`${API_BASE}/api/admin/reports?archived=false`, {
          credentials: "include",
        }),
        fetch(`${API_BASE}/api/admin/reports?archived=true`, {
          credentials: "include",
        }),
      ]);

      const activeData = await activeRes.json().catch(() => ({}));
      const archivedData = await archivedRes.json().catch(() => ({}));

      if (!activeRes.ok) {
        throw new Error(activeData?.error || activeData?.message || "Failed to load reports.");
      }
      if (!archivedRes.ok) {
        throw new Error(
          archivedData?.error || archivedData?.message || "Failed to load archived reports."
        );
      }

      setActiveReports(Array.isArray(activeData) ? activeData : []);
      setArchivedReports(Array.isArray(archivedData) ? archivedData : []);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Could not load reports from server."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadReports();
  }, [loadReports]);

  const currentSourceList = viewArchived ? archivedReports : activeReports;

  const counts = useMemo(() => {
    const totalLogs = activeReports.length;
    const openAlerts = activeReports.filter((r) => r.status === "open").length;
    const activeCritical = activeReports.filter(
      (r) => r.severity === "critical" && r.status !== "resolved"
    ).length;
    const resolved = activeReports.filter((r) => r.status === "resolved").length;
    const archivedCount = archivedReports.length;
    return { totalLogs, openAlerts, activeCritical, resolved, archivedCount };
  }, [activeReports, archivedReports]);

  const filteredReports = useMemo(() => {
    const now = Date.now();
    const q = searchQuery.trim().toLowerCase();

    return currentSourceList.filter((item) => {
      if (severityFilter !== "all" && item.severity !== severityFilter) {
        return false;
      }
      if (statusFilter !== "all" && item.status !== statusFilter) {
        return false;
      }

      if (dateFilter !== "all" && item.createdAt) {
        const createdMs = new Date(item.createdAt).getTime();
        if (!Number.isNaN(createdMs)) {
          const dayMs = 1000 * 60 * 60 * 24;
          if (dateFilter === "today" && now - createdMs > dayMs) return false;
          if (dateFilter === "7d" && now - createdMs > 7 * dayMs) return false;
          if (dateFilter === "30d" && now - createdMs > 30 * dayMs) return false;
        }
      }

      if (!q) return true;
      return (
        item.ticketCode.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.areaDetail.toLowerCase().includes(q) ||
        item.reporterName.toLowerCase().includes(q) ||
        (getReportEmail(item) ?? "").toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        (item.stationId ?? "").toLowerCase().includes(q)
      );
    });
  }, [currentSourceList, severityFilter, statusFilter, dateFilter, searchQuery]);

  const allVisibleSelected =
    filteredReports.length > 0 &&
    filteredReports.every((item) => selectedIds.includes(item.id));

  const toggleSelectAll = () => {
    if (allVisibleSelected) {
      const visibleSet = new Set(filteredReports.map((item) => item.id));
      setSelectedIds((prev) => prev.filter((id) => !visibleSet.has(id)));
    } else {
      const merged = new Set([...selectedIds, ...filteredReports.map((item) => item.id)]);
      setSelectedIds(Array.from(merged));
    }
  };

  const toggleSelectRow = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const patchReport = async (
    id: number,
    updates: {
      severity?: ReportSeverity;
      status?: ReportStatus;
      archived?: boolean;
      notifyReporter?: boolean;
    }
  ): Promise<StudentReportRecord | null> => {
    setUpdatingId(id);
    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      const res = await fetch(`${API_BASE}/api/admin/reports/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(updates),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || data?.message || "Failed to update report.");
      }

      const updated: StudentReportRecord = data;
      setActiveReports((prev) => {
        const without = prev.filter((item) => item.id !== id);
        return updated.archived ? without : [updated, ...without];
      });
      setArchivedReports((prev) => {
        const without = prev.filter((item) => item.id !== id);
        return updated.archived ? [updated, ...without] : without;
      });
      return updated;
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Could not update report."
      );
      return null;
    } finally {
      setUpdatingId(null);
    }
  };

  const resolveSelectedReport = async () => {
    if (!reportToResolve) return;
    const updated = await patchReport(reportToResolve.id, {
      status: "resolved",
      notifyReporter,
    });
    if (!updated) return;

    const email = getReportEmail(updated);
    setSuccessMessage(
      updated.resolvedEmailedAt
        ? `Report resolved. Email sent${email ? ` to ${email}` : ""}.`
        : "Report resolved. No email was sent."
    );
    setReportToResolve(null);
  };

  const handleExportCsv = () => {
    const rowsToExport =
      selectedIds.length > 0
        ? filteredReports.filter((r) => selectedIds.includes(r.id))
        : filteredReports;

    const headers = [
      "Ticket Code",
      "Category",
      "Area Detail",
      "Station ID",
      "Reporter",
      "Severity",
      "Status",
      "Archived",
      "Description",
      "Submitted At",
    ];

    const escapeCsv = (val: unknown) => {
      const str = String(val ?? "");
      return `"${str.replace(/"/g, '""')}"`;
    };

    const lines = [
      headers.map(escapeCsv).join(","),
      ...rowsToExport.map((r) =>
        [
          r.ticketCode,
          r.category,
          r.areaDetail,
          r.stationId ?? "",
          r.reporterName,
          r.severity,
          r.status,
          r.archived ? "true" : "false",
          r.description,
          r.createdAt,
        ]
          .map(escapeCsv)
          .join(",")
      ),
    ];

    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `stray-safe-reports-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className={`${greatVibes.variable} ${syne.variable} min-w-0 flex-1 px-5 sm:px-8 py-6 sm:py-8 space-y-6 text-[#243024]`}
    >
      {/* Header + Export CSV */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#243024]">
            Reports &amp; Alerts
          </h1>
          <p className="text-xs sm:text-sm text-[#4F5E4F] mt-1">
            Monitor station alerts, triage student reports, and export incident logs.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center justify-center gap-2 self-start sm:self-auto rounded-xl bg-[#608460] hover:bg-[#527252] px-4 py-2.5 text-xs font-bold text-[#FFFFEA] shadow-2xs transition cursor-pointer"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Export CSV</span>
        </button>
      </header>

      {errorMessage && (
        <div className="rounded-2xl border border-[#756BAA]/40 bg-[#C0AAEA]/35 px-4 py-2.5 text-xs font-bold text-[#243024]">
          {errorMessage}
        </div>
      )}
      {successMessage && (
        <div className="rounded-2xl border border-[#608460]/30 bg-[#C2D198]/30 px-4 py-2.5 text-xs font-bold text-[#243024]">
          {successMessage}
        </div>
      )}

      {/* 4 Summary Metric Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-[#756BAA]/15 bg-white/85 p-4 shadow-2xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#4F5E4F]">
            Total Logs
          </p>
          <p className="mt-1 font-[family-name:var(--font-syne)] text-2xl font-extrabold text-[#243024]">
            {counts.totalLogs}
          </p>
        </div>
        <div className="rounded-2xl border border-[#756BAA]/15 bg-white/85 p-4 shadow-2xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#756BAA]">
            Open Alerts
          </p>
          <p className="mt-1 font-[family-name:var(--font-syne)] text-2xl font-extrabold text-[#756BAA]">
            {counts.openAlerts}
          </p>
        </div>
        <div className="rounded-2xl border border-[#756BAA]/15 bg-white/85 p-4 shadow-2xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-red-700">
            Active Critical
          </p>
          <p className="mt-1 font-[family-name:var(--font-syne)] text-2xl font-extrabold text-red-700">
            {counts.activeCritical}
          </p>
        </div>
        <div className="rounded-2xl border border-[#608460]/20 bg-white/85 p-4 shadow-2xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#608460]">
            Resolved
          </p>
          <p className="mt-1 font-[family-name:var(--font-syne)] text-2xl font-extrabold text-[#608460]">
            {counts.resolved}
          </p>
        </div>
      </section>

      {/* Search Bar + Date Filter + Refresh Row */}
      <section className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        <div className="relative flex-1">
          <Search className="h-3.5 w-3.5 text-[#4F5E4F] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search ticket, category, area, reporter..."
            className="w-full rounded-xl border border-[#756BAA]/20 bg-white/90 pl-9 pr-3.5 py-2 text-xs text-[#243024] placeholder:text-[#4F5E4F]/60 shadow-2xs focus:outline-none focus:border-[#756BAA]"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            aria-label="Filter by date range"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value as DateFilter)}
            className="rounded-xl border border-[#756BAA]/20 bg-white/90 px-3 py-2 text-xs font-semibold text-[#243024] shadow-2xs focus:outline-none focus:border-[#756BAA] cursor-pointer"
          >
            <option value="all">All dates</option>
            <option value="today">Today</option>
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
          </select>

          <button
            type="button"
            onClick={() => void loadReports(true)}
            disabled={refreshing}
            title="Refresh reports"
            aria-label="Refresh reports"
            className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[#756BAA]/20 bg-white/90 text-[#4F5E4F] hover:bg-[#FFFFEA] hover:text-[#756BAA] disabled:opacity-50 shadow-2xs transition cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
          </button>
        </div>
      </section>

      {/* Severity + Status + Archived Filter Pills */}
      <section className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: "all", label: "All Severity" },
              { id: "critical", label: "Critical" },
              { id: "warning", label: "Warning" },
              { id: "info", label: "Info" },
            ] as const
          ).map((sev) => {
            const active = severityFilter === sev.id;
            return (
              <button
                key={sev.id}
                type="button"
                onClick={() => setSeverityFilter(sev.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                  active
                    ? "bg-[#756BAA] text-[#FFFFEA] shadow-2xs"
                    : "bg-white/85 text-[#4F5E4F] border border-[#756BAA]/15 hover:bg-[#C0AAEA]/20"
                }`}
              >
                {sev.label}
              </button>
            );
          })}

          <span className="h-4 w-px bg-[#756BAA]/20 mx-1 hidden sm:inline-block" />

          {(
            [
              { id: "all", label: "Any Status" },
              { id: "open", label: "Open" },
              { id: "acknowledged", label: "Acknowledged" },
              { id: "resolved", label: "Resolved" },
            ] as const
          ).map((st) => {
            const active = statusFilter === st.id;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => setStatusFilter(st.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                  active
                    ? "bg-[#608460] text-[#FFFFEA] shadow-2xs"
                    : "bg-white/85 text-[#4F5E4F] border border-[#756BAA]/15 hover:bg-[#C2D198]/30"
                }`}
              >
                {st.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => {
            setViewArchived((prev) => !prev);
            setSelectedIds([]);
          }}
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
            viewArchived
              ? "bg-[#243024] text-[#FFFFEA]"
              : "bg-white/85 text-[#4F5E4F] border border-[#756BAA]/15 hover:bg-[#FFFFEA]"
          }`}
        >
          <span>{viewArchived ? "Active Reports" : `Archived (${counts.archivedCount})`}</span>
        </button>
      </section>

      {/* Structured Data Table Card (Matching Pledges Table UI) */}
      <section className="rounded-3xl border border-[#756BAA]/15 bg-white/90 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#756BAA]/15 bg-[#FFFFEA]/70 text-[10px] font-extrabold uppercase tracking-wider text-[#4F5E4F]">
                <th className="py-3.5 pl-5 pr-2 w-10">
                  <input
                    type="checkbox"
                    aria-label="Select all visible reports"
                    checked={allVisibleSelected}
                    onChange={toggleSelectAll}
                    className="h-3.5 w-3.5 rounded border-[#756BAA]/35 accent-[#756BAA] cursor-pointer"
                  />
                </th>
                <th className="py-3.5 px-3">Ticket &amp; Reporter</th>
                <th className="py-3.5 px-3">Email</th>
                <th className="py-3.5 px-3">Severity</th>
                <th className="py-3.5 px-3">Report Details</th>
                <th className="py-3.5 px-3">Area / Station</th>
                <th className="py-3.5 px-3 text-center">Submitted</th>
                <th className="py-3.5 pl-3 pr-5 text-center">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#756BAA]/10 text-xs">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-xs text-[#4F5E4F]">
                    Loading reports from database...
                  </td>
                </tr>
              ) : filteredReports.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-xs text-[#4F5E4F]">
                    No reports match your current filter.
                  </td>
                </tr>
              ) : (
                filteredReports.map((report) => {
                  const isBusy = updatingId === report.id;
                  const isChecked = selectedIds.includes(report.id);
                  const reporterEmail = getReportEmail(report);

                  return (
                    <tr
                      key={report.id}
                      className={`transition hover:bg-[#FFFFEA]/60 ${
                        isChecked ? "bg-[#C0AAEA]/10" : ""
                      }`}
                    >
                      {/* Checkbox */}
                      <td className="py-3.5 pl-5 pr-2 align-middle">
                        <input
                          type="checkbox"
                          aria-label={`Select report ${report.ticketCode}`}
                          checked={isChecked}
                          onChange={() => toggleSelectRow(report.id)}
                          className="h-3.5 w-3.5 rounded border-[#756BAA]/35 accent-[#756BAA] cursor-pointer"
                        />
                      </td>

                      {/* Ticket, Reporter & Status Badge */}
                      <td className="py-3.5 px-3 align-middle">
                        <div className="font-bold text-[#243024]">
                          {report.ticketCode} · {report.reporterName}
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold capitalize ${statusBadgeClasses(
                              report.status
                            )}`}
                          >
                            {report.status}
                          </span>
                          {report.archived && (
                            <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-bold text-[#4F5E4F]">
                              Archived
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Reporter Email */}
                      <td className="py-3.5 px-3 align-middle">
                        {reporterEmail ? (
                          <span className="block max-w-[190px] truncate text-[#4F5E4F]" title={reporterEmail}>
                            {reporterEmail}
                          </span>
                        ) : (
                          <span className="text-[#4F5E4F]/50">—</span>
                        )}
                      </td>

                      {/* Severity */}
                      <td className="py-3.5 px-3 align-middle">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold capitalize ${severityBadgeClasses(
                            report.severity
                          )}`}
                        >
                          {report.severity}
                        </span>
                      </td>

                      {/* Category & Description */}
                      <td className="py-3.5 px-3 align-middle">
                        <div className="font-bold text-[#243024]">{report.category}</div>
                        <p className="mt-0.5 text-[11px] text-[#4F5E4F] max-w-[260px] truncate">
                          {report.description}
                        </p>
                      </td>

                      {/* Area / Station */}
                      <td className="py-3.5 px-3 align-middle">
                        <div className="font-semibold text-[#243024]">{report.areaDetail}</div>
                        {report.stationId && (
                          <div className="text-[10px] text-[#4F5E4F]">{report.stationId}</div>
                        )}
                      </td>

                      {/* Submitted Date + Time Ago */}
                      <td className="py-3.5 px-3 align-middle text-center whitespace-nowrap">
                        <div className="font-semibold text-[#243024]">
                          {formatDateLabel(report.createdAt)}
                        </div>
                        {report.createdAt && (
                          <div className="text-[10px] text-[#4F5E4F]">
                            {formatTimeAgo(report.createdAt)}
                          </div>
                        )}
                      </td>

                      {/* Compact Icon Actions (Matching Pledges Actions Column) */}
                      <td className="py-3.5 pl-3 pr-5 align-middle text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          {/* Acknowledge */}
                          <button
                            type="button"
                            disabled={isBusy || report.status === "acknowledged"}
                            onClick={() =>
                              void patchReport(report.id, { status: "acknowledged" })
                            }
                            title="Acknowledge report"
                            aria-label={`Acknowledge ${report.ticketCode}`}
                            className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition cursor-pointer disabled:opacity-50 ${
                              report.status === "acknowledged"
                                ? "border-[#756BAA]/30 bg-[#756BAA] text-[#FFFFEA]"
                                : "border-[#756BAA]/20 bg-[#FFFFEA] text-[#756BAA] hover:bg-[#C0AAEA]/25"
                            }`}
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>

                          {/* Resolve */}
                          <button
                            type="button"
                            disabled={isBusy || report.status === "resolved"}
                            onClick={() => {
                              setNotifyReporter(true);
                              setReportToResolve(report);
                            }}
                            title="Resolve report"
                            aria-label={`Resolve ${report.ticketCode}`}
                            className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition cursor-pointer disabled:opacity-50 ${
                              report.status === "resolved"
                                ? "border-[#608460]/30 bg-[#608460] text-[#FFFFEA]"
                                : "border-[#608460]/25 bg-[#FFFFEA] text-[#608460] hover:bg-[#608460] hover:text-[#FFFFEA]"
                            }`}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          </button>

                          {/* Archive / Restore */}
                          {!report.archived ? (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                void patchReport(report.id, { archived: true })
                              }
                              title="Archive report"
                              aria-label={`Archive ${report.ticketCode}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#756BAA]/20 bg-white text-[#4F5E4F] hover:border-[#756BAA] hover:bg-[#FFFFEA] hover:text-[#243024] transition cursor-pointer disabled:opacity-50"
                            >
                              <Archive className="h-3.5 w-3.5" />
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                void patchReport(report.id, { archived: false })
                              }
                              title="Restore report"
                              aria-label={`Restore ${report.ticketCode}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#608460]/30 bg-[#608460] text-[#FFFFEA] hover:bg-[#527252] transition cursor-pointer disabled:opacity-50"
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {reportToResolve && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="resolve-report-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#243024]/45 px-4 py-6"
        >
          <div className="w-full max-w-sm rounded-2xl border border-[#756BAA]/20 bg-[#FFFFEA] p-5 shadow-xl text-[#243024]">
            <h2 id="resolve-report-title" className="text-base font-bold">
              Mark report resolved?
            </h2>
            <p className="mt-1 text-xs text-[#4F5E4F]">
              {reportToResolve.ticketCode} · {reportToResolve.reporterName}
            </p>
            <label className="mt-4 flex items-start gap-2 text-xs font-semibold">
              <input
                type="checkbox"
                checked={notifyReporter}
                disabled={!getReportEmail(reportToResolve)}
                onChange={(event) => setNotifyReporter(event.target.checked)}
                className="mt-0.5 h-3.5 w-3.5 accent-[#608460]"
              />
              <span>
                Email the reporter that this is resolved
                {!getReportEmail(reportToResolve) && (
                  <span className="mt-1 block font-normal text-[#4F5E4F]">
                    No email on file
                  </span>
                )}
              </span>
            </label>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReportToResolve(null)}
                className="rounded-lg border border-[#756BAA]/20 px-3 py-2 text-xs font-bold text-[#4F5E4F] hover:bg-white"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={updatingId === reportToResolve.id}
                onClick={() => void resolveSelectedReport()}
                className="rounded-lg bg-[#608460] px-3 py-2 text-xs font-bold text-[#FFFFEA] hover:bg-[#527252] disabled:opacity-50"
              >
                {updatingId === reportToResolve.id ? "Resolving..." : "Resolve"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}