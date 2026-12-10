"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Great_Vibes, Syne } from "next/font/google";
import { Box, Calendar, Heart, Search } from "lucide-react";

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

type PledgeFilter = "all" | "pending" | "received";

interface ApiContributionItem {
  id: number;
  contributorName: string;
  orgOrCourse: string;
  contributionType: string;
  itemType: string;
  brandName: string;
  quantityLabel: string;
  dropOffDate: string | null;
  dropOffWindow: string | null;
  notes: string | null;
  status: string;
  published: boolean;
  createdAt: string;
}

function isReceivedStatus(status: string): boolean {
  return status === "received" || status === "verified" || status === "restocked";
}

function formatTime12Hour(time24: string): string {
  const [hoursStr, minutesStr] = time24.split(":");
  const hours = Number(hoursStr);
  const minutes = Number(minutesStr);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return time24;
  const suffix = hours >= 12 ? "PM" : "AM";
  const hours12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${hours12}:${String(minutes).padStart(2, "0")} ${suffix}`;
}

function formatDropOffSchedule(
  rawDate: string | null | undefined,
  rawWindow: string | null | undefined,
  fallbackIso: string
): string {
  const windowStr = rawWindow?.trim() || "";
  if (windowStr.includes("·")) {
    const [datePart, timePart] = windowStr.split("·").map((s) => s.trim());
    const parsedDate = new Date(datePart);
    const formattedDate = Number.isNaN(parsedDate.getTime())
      ? datePart
      : parsedDate.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        });
    const formattedTime = /^\d{2}:\d{2}$/.test(timePart) ? formatTime12Hour(timePart) : timePart;
    return formattedTime ? `${formattedDate} · ${formattedTime}` : formattedDate;
  }

  const candidate = rawDate || windowStr || fallbackIso;
  const parsed = new Date(candidate);
  if (Number.isNaN(parsed.getTime())) return windowStr || "Recent";
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function DashboardPledgesPage() {
  const [pledges, setPledges] = useState<ApiContributionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<PledgeFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadPublishedPledges = useCallback(async () => {
    setErrorMessage(null);
    try {
      const res = await fetch(`${API_BASE}/api/contributions`);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || "Failed to load recent pledges.");
      }
      const list: ApiContributionItem[] = Array.isArray(data) ? data : [];
      setPledges(list.filter((item) => Boolean(item.published)));
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Could not load pledges from server."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPublishedPledges();
  }, [loadPublishedPledges]);

  const stats = useMemo(() => {
    const total = pledges.length;
    const received = pledges.filter((item) => isReceivedStatus(item.status)).length;
    const expected = total - received;
    return { total, expected, received };
  }, [pledges]);

  const filteredPledges = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return pledges.filter((item) => {
      const received = isReceivedStatus(item.status);
      if (filter === "pending" && received) return false;
      if (filter === "received" && !received) return false;

      if (!q) return true;
      return (
        item.contributorName.toLowerCase().includes(q) ||
        item.brandName.toLowerCase().includes(q) ||
        item.itemType.toLowerCase().includes(q) ||
        item.quantityLabel.toLowerCase().includes(q) ||
        (item.dropOffWindow ?? "").toLowerCase().includes(q) ||
        (item.notes ?? "").toLowerCase().includes(q)
      );
    });
  }, [pledges, filter, searchQuery]);

  return (
    <div
      className={`${greatVibes.variable} ${syne.variable} min-w-0 flex-1 px-5 sm:px-8 py-6 sm:py-8 space-y-6`}
    >
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="ss-page-title text-3xl sm:text-4xl text-[var(--time-secondary)]">
            Recent{" "}
            <span className="ss-page-script font-[family-name:var(--font-great-vibes)] text-4xl sm:text-5xl text-[var(--time-accent)]">
              Pledges
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-[var(--time-muted)] mt-1">
            Transparent food and water commitments from student supporters for the station.
          </p>
        </div>
      </header>

      {errorMessage && (
        <div className="rounded-2xl border border-red-300 bg-red-50 px-4 py-2.5 text-xs font-bold text-red-700">
          {errorMessage}
        </div>
      )}

      {/* Summary Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="ss-time-card rounded-2xl border border-[#756BAA]/15 bg-white/90 p-5 shadow-2xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#4F5E4F]">
            Total Pledges
          </p>
          <p className="mt-2 font-[family-name:var(--font-syne)] text-3xl font-bold tabular-nums tracking-tight text-[#756BAA]">
            {loading ? "—" : stats.total}
          </p>
        </div>

        <div className="ss-time-card rounded-2xl border border-[#756BAA]/15 bg-white/90 p-5 shadow-2xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#4F5E4F]">
            Expected Drop-Offs
          </p>
          <p className="mt-2 font-[family-name:var(--font-syne)] text-3xl font-bold tabular-nums tracking-tight text-[#243024]">
            {loading ? "—" : stats.expected}
          </p>
        </div>

        <div className="ss-time-card rounded-2xl border border-[#608460]/20 bg-white/90 p-5 shadow-2xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#4F5E4F]">
            Received at Station
          </p>
          <p className="mt-2 font-[family-name:var(--font-syne)] text-3xl font-bold tabular-nums tracking-tight text-[#608460]">
            {loading ? "—" : stats.received}
          </p>
        </div>
      </section>

      {/* Filter Tabs & Search */}
      <section className="ss-time-card rounded-2xl border border-[#756BAA]/15 bg-white/90 p-4 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: "all", label: "All" },
              { id: "pending", label: "Pending Drop-Off" },
              { id: "received", label: "Received" },
            ] as const
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition cursor-pointer ${
                  active
                    ? "bg-[#608460] text-[#FFFFEA]"
                    : "bg-[#FFFFEA] text-[#4F5E4F] hover:bg-[#C0AAEA]/20"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="h-3.5 w-3.5 text-[#4F5E4F] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search donor, brand, item..."
            className="w-full rounded-xl border border-[#756BAA]/20 bg-[#FFFFEA] pl-8 pr-3 py-1.5 text-xs text-[#243024] placeholder:text-[#4F5E4F]/60 focus:outline-none focus:border-[#756BAA]"
          />
        </div>
      </section>

      {/* Pledge Cards Grid */}
      {loading ? (
        <div className="ss-time-card rounded-3xl border border-[#756BAA]/15 bg-white/85 p-8 text-center text-xs font-semibold text-[#4F5E4F]">
          Loading recent pledges...
        </div>
      ) : filteredPledges.length === 0 ? (
        <div className="ss-time-card rounded-3xl border border-[#756BAA]/15 bg-white/85 p-8 text-center text-xs font-semibold text-[#4F5E4F]">
          No published pledges match your current filter.
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredPledges.map((pledge) => {
            const received = isReceivedStatus(pledge.status);
            const accepted = pledge.status === "accepted";
            const displaySchedule = formatDropOffSchedule(
              pledge.dropOffDate,
              pledge.dropOffWindow,
              pledge.createdAt
            );

            return (
              <article
                key={pledge.id}
                className="ss-time-card rounded-3xl border border-[#756BAA]/15 bg-white/90 p-5 shadow-2xs flex flex-col justify-between gap-4"
              >
                <div className="space-y-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#C0AAEA]/25 text-[#756BAA]">
                        <Heart className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <h2 className="text-sm font-extrabold text-[#243024] truncate">
                          {pledge.contributorName}
                        </h2>
                        <p className="text-xs font-semibold text-[#4F5E4F] truncate">
                          {pledge.itemType} · {pledge.quantityLabel}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-bold ${
                        received
                          ? "bg-[#C2D198]/55 text-[#243024]"
                          : accepted
                            ? "bg-[#608460]/15 text-[#608460]"
                            : "bg-[#C0AAEA]/30 text-[#756BAA]"
                      }`}
                    >
                      {received
                        ? "Received"
                        : accepted
                          ? "Accepted — Drop-Off Approved"
                          : "Pending Drop-Off"}
                    </span>
                  </div>

                  <div className="ss-time-card flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#FFFFEA] px-3.5 py-2.5 text-xs text-[#243024]">
                    <span className="inline-flex items-center gap-1.5 font-semibold">
                      <Box className="h-3.5 w-3.5 text-[#756BAA]" />
                      <span>{pledge.brandName}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[#4F5E4F] font-medium">
                      <Calendar className="h-3.5 w-3.5 text-[#4F5E4F]" />
                      <span>{displaySchedule}</span>
                    </span>
                  </div>

                  {pledge.notes && (
                    <p className="text-xs italic text-[#4F5E4F]">
                      &ldquo;{pledge.notes}&rdquo;
                    </p>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}