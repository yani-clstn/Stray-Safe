"use client";

import React, { useMemo, useState } from "react";
import { Great_Vibes, Syne } from "next/font/google";
import {
  Utensils,
  Droplets,
  ShieldCheck,
  Clock,
  Search,
  Sparkles,
  CheckCircle2,
} from "lucide-react";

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

type HistoryType = "Feeding" | "Water Refill" | "Station Log";

export interface HistoryEntry {
  id: string;
  type: HistoryType;
  title: string;
  detail: string;
  amountOrStatus: string;
  timestamp: string;
  verified?: boolean;
}

const SAMPLE_HISTORY: HistoryEntry[] = [
  {
    id: "h-1",
    type: "Feeding",
    title: "Automated Kibble Dispense",
    detail: "Scheduled morning cycle at CvSU Imus Station (beside CTMO Bldg.)",
    amountOrStatus: "180g dispensed",
    timestamp: "Nov 23, 2026 · 08:00 AM",
    verified: true,
  },
  {
    id: "h-2",
    type: "Water Refill",
    title: "Water Bowl Pump Top-Up",
    detail: "Replenished clean drinking water reservoir after bowl level dipped below 45%",
    amountOrStatus: "1.2L topped up",
    timestamp: "Nov 23, 2026 · 11:25 AM",
    verified: true,
  },
  {
    id: "h-3",
    type: "Station Log",
    title: "Solar & Battery Health Check",
    detail: "System reported 92% battery charge and 12.6V solar input in fair weather",
    amountOrStatus: "Nominal",
    timestamp: "Nov 23, 2026 · 03:15 PM",
    verified: true,
  },
  {
    id: "h-4",
    type: "Feeding",
    title: "Afternoon Feeding Cycle",
    detail: "Motion-verified kibble portion released for campus residents",
    amountOrStatus: "200g dispensed",
    timestamp: "Nov 22, 2026 · 04:30 PM",
    verified: true,
  },
];

export default function DashboardHistoryPage({
  entries = SAMPLE_HISTORY,
}: {
  entries?: HistoryEntry[];
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<"All" | HistoryType>("All");

  const filteredEntries = useMemo(() => {
    return entries.filter((entry) => {
      const matchesType = typeFilter === "All" || entry.type === typeFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        entry.title.toLowerCase().includes(q) ||
        entry.detail.toLowerCase().includes(q) ||
        entry.amountOrStatus.toLowerCase().includes(q);
      return matchesType && matchesSearch;
    });
  }, [entries, searchQuery, typeFilter]);

  const feedingCount = entries.filter((e) => e.type === "Feeding").length;
  const waterCount = entries.filter((e) => e.type === "Water Refill").length;

  const getTypeIcon = (type: HistoryType) => {
    switch (type) {
      case "Feeding":
        return <Utensils className="h-4 w-4 text-[#756BAA]" />;
      case "Water Refill":
        return <Droplets className="h-4 w-4 text-[#608460]" />;
      case "Station Log":
        return <ShieldCheck className="h-4 w-4 text-[#756BAA]" />;
    }
  };

  return (
    <div
      className={`${greatVibes.variable} ${syne.variable} min-h-full space-y-6`}
    >
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="ss-page-title font-[family-name:var(--font-syne)] text-2xl sm:text-4xl text-[var(--time-secondary)]">
            Station{" "}
            <span className="ss-page-script font-[family-name:var(--font-great-vibes)] text-4xl sm:text-5xl text-[var(--time-accent)]">
              History
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-[var(--time-muted)]">
            Recent automated feeding cycles, water refills, and station telemetry activity.
          </p>
        </div>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="ss-time-card rounded-2xl border border-[#756BAA]/20 bg-white/95 p-4 shadow-xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#4F5E4F]">
            Logged Events
          </p>
          <p className="mt-1 text-2xl font-extrabold text-[#756BAA]">{entries.length}</p>
        </div>
        <div className="ss-time-card rounded-2xl border border-[#756BAA]/20 bg-white/95 p-4 shadow-xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#4F5E4F]">
            Feeding Cycles
          </p>
          <p className="mt-1 text-2xl font-extrabold text-[#243024]">{feedingCount}</p>
        </div>
        <div className="ss-time-card rounded-2xl border border-[#756BAA]/20 bg-white/95 p-4 shadow-xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#4F5E4F]">
            Water Refills
          </p>
          <p className="mt-1 text-2xl font-extrabold text-[#608460]">{waterCount}</p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="ss-time-card rounded-2xl border border-[#756BAA]/20 bg-white/95 p-3.5 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(["All", "Feeding", "Water Refill", "Station Log"] as const).map((tab) => {
            const active = typeFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setTypeFilter(tab)}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                  active
                    ? "bg-[#608460] text-[#FFFFEA]"
                    : "bg-[#FFFFEA] text-[#4F5E4F] hover:bg-[#C0AAEA]/20"
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="h-3.5 w-3.5 text-[#4F5E4F] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search logs, volume, status..."
            className="w-full rounded-xl border border-[#756BAA]/20 bg-[#FFFFEA]/70 pl-8 pr-3 py-1.5 text-xs text-[#243024] placeholder:text-[#4F5E4F]/60 focus:border-[#756BAA] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* History Timeline / Cards */}
      {filteredEntries.length === 0 ? (
        <div className="ss-time-card rounded-3xl border border-[#756BAA]/20 bg-white/95 p-8 text-center space-y-2">
          <Sparkles className="h-6 w-6 text-[#756BAA] mx-auto" />
          <p className="text-sm font-bold text-[#243024]">No matching history logs</p>
          <p className="text-xs text-[#4F5E4F]">
            Try adjusting your category filter or search keyword.
          </p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {filteredEntries.map((item) => (
            <article
              key={item.id}
              className="ss-time-card rounded-3xl border border-[#756BAA]/20 bg-white/95 p-4 sm:p-5 shadow-xs hover:border-[#756BAA]/45 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#C0AAEA]/25">
                  {getTypeIcon(item.type)}
                </span>

                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-bold text-[#243024]">{item.title}</h2>
                    <span className="rounded-full bg-[#C0AAEA]/30 px-2.5 py-0.5 text-[10px] font-bold text-[#756BAA]">
                      {item.type}
                    </span>
                    {item.verified && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#C2D198]/50 px-2 py-0.5 text-[10px] font-bold text-[#243024]">
                        <CheckCircle2 className="h-3 w-3 text-[#608460]" />
                        Logged
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-[#4F5E4F]">{item.detail}</p>

                  <div className="flex items-center gap-1.5 text-[11px] text-[#4F5E4F]/85 pt-0.5">
                    <Clock className="h-3 w-3 text-[#608460]" />
                    <span>{item.timestamp}</span>
                  </div>
                </div>
              </div>

              <div className="sm:text-right shrink-0 rounded-2xl bg-[#FFFFEA] border border-[#756BAA]/10 px-3.5 py-2">
                <span className="text-xs font-extrabold text-[#608460]">
                  {item.amountOrStatus}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}