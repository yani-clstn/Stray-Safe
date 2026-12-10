"use client";

import { getApiBase } from "@/lib/apiBase";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Great_Vibes, Syne } from "next/font/google";
import {
  Check,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  PackageCheck,
  RefreshCw,
  RotateCcw,
  Search,
} from "lucide-react";

const API_BASE = getApiBase();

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

type PledgeStatus = "pending" | "accepted" | "received" | "verified" | "restocked";
type StatusFilter = "pending" | "accepted" | "published" | "received" | "all";
type DateFilter = "all" | "today" | "7d" | "30d";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface PledgeRecord {
  id: number;
  contributorName: string;
  contributorContact?: string | null;
  email?: string | null;
  orgOrCourse: string;
  itemType: string;
  brandName: string;
  quantityLabel: string;
  dropOffDate: string | null;
  dropOffWindow: string;
  notes?: string | null;
  status: PledgeStatus;
  published: boolean;
  createdAt?: string;
  acceptedEmailedAt?: string | null;
  resolvedEmailedAt?: string | null;
}

function getPledgeEmail(pledge: PledgeRecord): string | null {
  const email = pledge.email?.trim();
  if (email) return email;
  const contact = pledge.contributorContact?.trim();
  return contact && EMAIL_PATTERN.test(contact) ? contact : null;
}

function isReceivedState(status: string): boolean {
  return status === "received" || status === "verified" || status === "restocked";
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

function formatRelativeTime(raw: string | null | undefined): string {
  if (!raw) return "";
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return "";
  const diffMs = Date.now() - parsed.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays <= 0) return "Today";
  if (diffDays === 1) return "1d ago";
  return `${diffDays}d ago`;
}

function normalizeFacebookUrl(raw: string | null | undefined): string | null {
  const trimmed = raw?.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.toLowerCase().includes("facebook.com") || trimmed.toLowerCase().includes("fb.com")) {
    return `https://${trimmed}`;
  }
  return null;
}

export default function AdminPledgesPage() {
  const [pledges, setPledges] = useState<PledgeRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [dateFilter, setDateFilter] = useState<DateFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const loadPledges = useCallback(async (isManualRefresh = false) => {
    if (isManualRefresh) setRefreshing(true);
    setErrorMessage(null);
    try {
      const res = await fetch(`${API_BASE}/api/admin/contributions`, {
        credentials: "include",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || data?.message || "Failed to load pledges.");
      }
      setPledges(Array.isArray(data) ? data : []);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Could not load pledges from server."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadPledges();
  }, [loadPledges]);

  const counts = useMemo(() => {
    const received = pledges.filter((p) => isReceivedState(p.status)).length;
    const pending = pledges.filter((p) => p.status === "pending").length;
    const published = pledges.filter((p) => p.published).length;
    return { pending, received, published, total: pledges.length };
  }, [pledges]);

  const filteredPledges = useMemo(() => {
    const now = Date.now();
    return pledges.filter((item) => {
      const received = isReceivedState(item.status);
      const matchesStatus =
        statusFilter === "all"
          ? true
          : statusFilter === "received"
            ? received
            : statusFilter === "accepted"
              ? item.status === "accepted"
              : statusFilter === "published"
                ? item.published
                : item.status === "pending";

      let matchesDate = true;
      if (dateFilter !== "all" && item.createdAt) {
        const createdMs = new Date(item.createdAt).getTime();
        if (!Number.isNaN(createdMs)) {
          const dayMs = 1000 * 60 * 60 * 24;
          if (dateFilter === "today") matchesDate = now - createdMs <= dayMs;
          if (dateFilter === "7d") matchesDate = now - createdMs <= 7 * dayMs;
          if (dateFilter === "30d") matchesDate = now - createdMs <= 30 * dayMs;
        }
      }

      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        item.contributorName.toLowerCase().includes(q) ||
        (getPledgeEmail(item) ?? "").toLowerCase().includes(q) ||
        (item.contributorContact ?? "").toLowerCase().includes(q) ||
        item.orgOrCourse.toLowerCase().includes(q) ||
        item.itemType.toLowerCase().includes(q) ||
        item.brandName.toLowerCase().includes(q) ||
        (item.notes ?? "").toLowerCase().includes(q) ||
        `PLG-${item.id}`.toLowerCase().includes(q);

      return matchesStatus && matchesDate && matchesQuery;
    });
  }, [pledges, statusFilter, dateFilter, searchQuery]);

  const allVisibleSelected =
    filteredPledges.length > 0 &&
    filteredPledges.every((item) => selectedIds.includes(item.id));

  const toggleSelectAll = () => {
    if (allVisibleSelected) {
      const visibleSet = new Set(filteredPledges.map((item) => item.id));
      setSelectedIds((prev) => prev.filter((id) => !visibleSet.has(id)));
    } else {
      const merged = new Set([...selectedIds, ...filteredPledges.map((item) => item.id)]);
      setSelectedIds(Array.from(merged));
    }
  };

  const toggleSelectRow = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const patchPledge = async (
    id: number,
    updates: { status?: PledgeStatus; published?: boolean }
  ) => {
    setUpdatingId(id);
    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      const res = await fetch(`${API_BASE}/api/admin/contributions/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(updates),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || data?.message || "Failed to update pledge.");
      }
      setPledges((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...data } : item))
      );
      if (updates.status === "accepted") {
        const updated: PledgeRecord = data;
        const email = getPledgeEmail(updated);
        setSuccessMessage(
          updated.acceptedEmailedAt
            ? email
              ? `Accepted. Email sent to ${email}`
              : "Accepted. Email sent."
            : email
              ? "Accepted. Email notification was not sent."
              : "Accepted. No email on file"
        );
      }
      if (updates.status === "received") {
        const updated: PledgeRecord = data;
        const email = getPledgeEmail(updated);
        setSuccessMessage(
          updated.resolvedEmailedAt
            ? email
              ? `Received. Email sent to ${email}`
              : "Received. Email sent."
            : email
              ? "Received. Email notification was not sent."
              : "Received. No email on file"
        );
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Could not update pledge."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div
      className={`${greatVibes.variable} ${syne.variable} min-w-0 flex-1 px-5 sm:px-8 py-6 sm:py-8 space-y-6 text-[#243024]`}
    >
      {/* Header */}
      <header>
          <h1 className="text-2xl sm:text-2xl font-regular tracking-tight text-[#243024]">
            Pledges
          </h1>
        <p className="text-xs sm:text-sm text-[#4F5E4F] mt-1">
          Accept student pledges, track received drop-offs, and publish them to the public dashboard.
        </p>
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

      {/* Summary Metric Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="rounded-2xl border border-[#756BAA]/15 bg-white/85 p-4 shadow-2xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#4F5E4F]">
            Total Pledges
          </p>
          <p className="mt-1 font-[family-name:var(--font-syne)] text-2xl font-extrabold text-[#243024]">
            {counts.total}
          </p>
        </div>
        <div className="rounded-2xl border border-[#756BAA]/15 bg-white/85 p-4 shadow-2xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#756BAA]">
            Awaiting Drop-Off
          </p>
          <p className="mt-1 font-[family-name:var(--font-syne)] text-2xl font-extrabold text-[#756BAA]">
            {counts.pending}
          </p>
        </div>
        <div className="rounded-2xl border border-[#608460]/20 bg-white/85 p-4 shadow-2xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#608460]">
            Accepted
          </p>
          <p className="mt-1 font-[family-name:var(--font-syne)] text-2xl font-extrabold text-[#608460]">
            {pledges.filter((pledge) => pledge.status === "accepted").length}
          </p>
        </div>
        <div className="rounded-2xl border border-[#608460]/20 bg-white/85 p-4 shadow-2xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#608460]">
            Received
          </p>
          <p className="mt-1 font-[family-name:var(--font-syne)] text-2xl font-extrabold text-[#608460]">
            {counts.received}
          </p>
        </div>
        <div className="rounded-2xl border border-[#608460]/20 bg-white/85 p-4 shadow-2xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#4F5E4F]">
            Published
          </p>
          <p className="mt-1 font-[family-name:var(--font-syne)] text-2xl font-extrabold text-[#243024]">
            {counts.published}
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
            placeholder="Search student food and water pledges..."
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
            onClick={() => void loadPledges(true)}
            disabled={refreshing}
            title="Refresh pledges"
            aria-label="Refresh pledges"
            className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[#756BAA]/20 bg-white/90 text-[#4F5E4F] hover:bg-[#FFFFEA] hover:text-[#756BAA] disabled:opacity-50 shadow-2xs transition cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
          </button>
        </div>
      </section>

      {/* Filter Pills with Count Badges */}
      <section className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: "pending", label: "Pending", count: counts.pending },
            {
              id: "accepted",
              label: "Accepted",
              count: pledges.filter((pledge) => pledge.status === "accepted").length,
            },
            { id: "published", label: "Published", count: counts.published },
            { id: "received", label: "Received", count: counts.received },
            { id: "all", label: "All", count: counts.total },
          ] as const
        ).map((tab) => {
          const active = statusFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                active
                  ? "bg-[#756BAA] text-[#FFFFEA] shadow-2xs"
                  : "bg-white/85 text-[#4F5E4F] border border-[#756BAA]/15 hover:bg-[#C0AAEA]/20"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-1.5 py-0.2 text-[10px] font-extrabold ${
                  active
                    ? "bg-[#FFFFEA]/20 text-[#FFFFEA]"
                    : "bg-[#FFFFEA] text-[#756BAA]"
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </section>

      {/* Structured Data Table Card */}
      <section className="rounded-3xl border border-[#756BAA]/15 bg-white/90 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#756BAA]/15 bg-[#FFFFEA]/70 text-[10px] font-extrabold uppercase tracking-wider text-[#4F5E4F]">
                <th className="py-3.5 pl-5 pr-2 w-10">
                  <input
                    type="checkbox"
                    aria-label="Select all visible pledges"
                    checked={allVisibleSelected}
                    onChange={toggleSelectAll}
                    className="h-3.5 w-3.5 rounded border-[#756BAA]/35 accent-[#756BAA] cursor-pointer"
                  />
                </th>
                <th className="py-3.5 px-3">Name</th>
                <th className="py-3.5 px-3">Email</th>
                <th className="py-3.5 px-3">Facebook Link</th>
                <th className="py-3.5 px-3">Donation Details</th>
                <th className="py-3.5 px-3 text-center">Drop-Off</th>
                <th className="py-3.5 px-3 text-center">Submitted</th>
                <th className="py-3.5 pl-3 pr-5 text-center">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#756BAA]/10 text-xs">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-xs text-[#4F5E4F]">
                    Loading pledges from database...
                  </td>
                </tr>
              ) : filteredPledges.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-xs text-[#4F5E4F]">
                    No pledges match your current filter.
                  </td>
                </tr>
              ) : (
                filteredPledges.map((pledge) => {
                  const received = isReceivedState(pledge.status);
                  const isBusy = updatingId === pledge.id;
                  const fbUrl = normalizeFacebookUrl(pledge.contributorContact);
                  const donorEmail = getPledgeEmail(pledge);
                  const isChecked = selectedIds.includes(pledge.id);
                  const statusLabel = received
                    ? "Received"
                    : pledge.status === "accepted"
                      ? "Accepted"
                      : "Pending";

                  return (
                    <tr
                      key={pledge.id}
                      className={`transition hover:bg-[#FFFFEA]/60 ${
                        isChecked ? "bg-[#C0AAEA]/10" : ""
                      }`}
                    >
                      {/* Checkbox */}
                      <td className="py-3.5 pl-5 pr-2 align-middle">
                        <input
                          type="checkbox"
                          aria-label={`Select pledge from ${pledge.contributorName}`}
                          checked={isChecked}
                          onChange={() => toggleSelectRow(pledge.id)}
                          className="h-3.5 w-3.5 rounded border-[#756BAA]/35 accent-[#756BAA] cursor-pointer"
                        />
                      </td>

                      {/* Name + Status Badges */}
                      <td className="py-3.5 px-3 align-middle">
                        <div className="font-bold text-[#243024]">
                          {pledge.contributorName}
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              received
                                ? "bg-[#C2D198]/55 text-[#243024]"
                                : pledge.status === "accepted"
                                  ? "bg-[#608460]/15 text-[#608460]"
                                  : "bg-[#C0AAEA]/30 text-[#756BAA]"
                            }`}
                          >
                            {statusLabel}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              pledge.published
                                ? "bg-[#608460]/15 text-[#608460]"
                                : "bg-stone-100 text-[#4F5E4F]"
                            }`}
                          >
                            {pledge.published ? "Published" : "Unpublished"}
                          </span>
                        </div>
                      </td>

                      {/* Donor Email */}
                      <td className="py-3.5 px-3 align-middle">
                        {donorEmail ? (
                          <span className="block max-w-[190px] truncate text-[#4F5E4F]" title={donorEmail}>
                            {donorEmail}
                          </span>
                        ) : (
                          <span className="text-[#4F5E4F]/50">—</span>
                        )}
                      </td>

                      {/* Facebook Link */}
                      <td className="py-3.5 px-3 align-middle">
                        {fbUrl ? (
                          <a
                            href={fbUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 max-w-[165px] font-semibold text-[#756BAA] hover:underline"
                          >
                            <span className="truncate">
                              {fbUrl.replace(/^https?:\/\/(www\.)?/i, "")}
                            </span>
                            <ExternalLink className="h-3 w-3 shrink-0" />
                          </a>
                        ) : pledge.contributorContact ? (
                          <span className="text-[#4F5E4F] truncate block max-w-[165px]">
                            {pledge.contributorContact}
                          </span>
                        ) : (
                          <span className="text-[#4F5E4F]/50">—</span>
                        )}
                      </td>

                      {/* Donation Details */}
                      <td className="py-3.5 px-3 align-middle">
                        <div className="font-bold text-[#243024]">
                          {pledge.itemType}{" "}
                          <span className="font-semibold text-[#4F5E4F]">
                            ({pledge.quantityLabel}, {pledge.brandName})
                          </span>
                        </div>
                        {pledge.notes && (
                          <p className="mt-0.5 text-[11px] italic text-[#4F5E4F] max-w-[230px] truncate">
                            &ldquo;{pledge.notes}&rdquo;
                          </p>
                        )}
                      </td>

                      {/* Drop-Off */}
                      <td className="py-3.5 px-3 align-middle text-center text-[#243024] font-medium whitespace-nowrap">
                        {formatDateLabel(pledge.dropOffDate || pledge.dropOffWindow)}
                      </td>

                      {/* Submitted */}
                      <td className="py-3.5 px-3 align-middle text-center whitespace-nowrap">
                        <div className="font-semibold text-[#243024]">
                          {formatDateLabel(pledge.createdAt)}
                        </div>
                        {pledge.createdAt && (
                          <div className="text-[10px] text-[#4F5E4F]">
                            {formatRelativeTime(pledge.createdAt)}
                          </div>
                        )}
                      </td>

                      {/* Compact Icon Actions (CSG Admin Style) */}
                      <td className="py-3.5 pl-3 pr-5 align-middle text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          {/* Publish / Unpublish Icon Button */}
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              void patchPledge(pledge.id, {
                                published: !pledge.published,
                              })
                            }
                            title={
                              pledge.published
                                ? "Unpublish from public dashboard"
                                : "Publish to public dashboard"
                            }
                            aria-label={
                              pledge.published ? "Unpublish pledge" : "Publish pledge"
                            }
                            className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition cursor-pointer disabled:opacity-50 ${
                              pledge.published
                                ? "border-[#756BAA]/30 bg-[#756BAA] text-[#FFFFEA] hover:bg-[#625896]"
                                : "border-[#756BAA]/20 bg-[#FFFFEA] text-[#756BAA] hover:bg-[#C0AAEA]/25"
                            }`}
                          >
                            {pledge.published ? (
                              <EyeOff className="h-3.5 w-3.5" />
                            ) : (
                              <Eye className="h-3.5 w-3.5" />
                            )}
                          </button>

                          {/* Accept Pending Pledge */}
                          {pledge.status === "pending" && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                void patchPledge(pledge.id, { status: "accepted" })
                              }
                              title="Accept pledge and email the donor"
                              aria-label={`Accept pledge from ${pledge.contributorName}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#608460]/25 bg-[#FFFFEA] text-[#608460] hover:bg-[#608460] hover:text-[#FFFFEA] transition cursor-pointer disabled:opacity-50"
                            >
                              <Check className="h-3.5 w-3.5" />
                            </button>
                          )}

                          {/* Mark Accepted Drop-Off Received */}
                          {pledge.status === "accepted" && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                void patchPledge(pledge.id, { status: "received" })
                              }
                              title="Mark drop-off as received"
                              aria-label="Mark drop-off as received"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#608460]/25 bg-[#FFFFEA] text-[#608460] hover:bg-[#608460] hover:text-[#FFFFEA] transition cursor-pointer disabled:opacity-50"
                            >
                              <PackageCheck className="h-3.5 w-3.5" />
                            </button>
                          )}

                          {received && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                void patchPledge(pledge.id, { status: "pending" })
                              }
                              title="Revert to pending drop-off"
                              aria-label="Revert to pending drop-off"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#608460]/30 bg-[#608460] text-[#FFFFEA] hover:bg-[#527252] transition cursor-pointer disabled:opacity-50"
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                            </button>
                          )}

                          {/* Verify & Publish Accepted Drop-Off */}
                          {pledge.status === "accepted" && !pledge.published && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                void patchPledge(pledge.id, {
                                  status: "received",
                                  published: true,
                                })
                              }
                              title="Verify received & publish"
                              aria-label="Verify received and publish"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#756BAA]/20 bg-white text-[#4F5E4F] hover:border-[#608460] hover:bg-[#C2D198]/40 hover:text-[#243024] transition cursor-pointer disabled:opacity-50"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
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
    </div>
  );
}