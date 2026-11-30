"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Great_Vibes, Syne } from "next/font/google";
import {
  Box,
  Calendar,
  ExternalLink,
  Heart,
  Plus,
  Search,
  X,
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

function formatShortDate(rawDate: string | null | undefined, fallbackIso: string): string {
  const candidate = rawDate || fallbackIso;
  const parsed = new Date(candidate);
  if (Number.isNaN(parsed.getTime())) return "Recent";
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function DashboardPledgesPage() {
  const [pledges, setPledges] = useState<ApiContributionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [filter, setFilter] = useState<PledgeFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [noticeMessage, setNoticeMessage] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [contributorName, setContributorName] = useState("");
  const [orgOrCourse, setOrgOrCourse] = useState("");
  const [itemType, setItemType] = useState("Dry Cat Kibble");
  const [brandName, setBrandName] = useState("");
  const [quantityLabel, setQuantityLabel] = useState("");
  const [dropOffDate, setDropOffDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [notes, setNotes] = useState("");

  const loadPublishedPledges = useCallback(async () => {
    setErrorMessage(null);
    try {
      const res = await fetch(`${API_BASE}/api/contributions`);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || "Failed to load recent pledges.");
      }
      setPledges(Array.isArray(data) ? data : []);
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
        (item.notes ?? "").toLowerCase().includes(q)
      );
    });
  }, [pledges, filter, searchQuery]);

  const handleCreatePledge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quantityLabel.trim()) {
      setErrorMessage("Please enter a quantity or item amount (for example, 1kg or 4L).");
      return;
    }

    setSubmitting(true);
    setErrorMessage(null);
    setNoticeMessage(null);

    const isWater = itemType.toLowerCase().includes("water");
    const contributionType = isWater ? "water" : "food";

    try {
      const res = await fetch(`${API_BASE}/api/contributions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contributorName: contributorName.trim() || "Campus Supporter",
          orgOrCourse: orgOrCourse.trim() || "Campus Supporter",
          contributionType,
          itemType,
          brandName: brandName.trim() || "Campus Station Supply",
          quantityLabel: quantityLabel.trim(),
          dropOffDate: dropOffDate || undefined,
          notes: notes.trim() || undefined,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || "Failed to submit pledge.");
      }

      setContributorName("");
      setOrgOrCourse("");
      setBrandName("");
      setQuantityLabel("");
      setNotes("");
      setIsModalOpen(false);
      setNoticeMessage(
        "Pledge submitted! It will appear on the public feed once published by an administrator."
      );
      await loadPublishedPledges();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Could not submit pledge."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className={`${greatVibes.variable} ${syne.variable} min-w-0 flex-1 px-5 sm:px-8 py-6 sm:py-8 space-y-6 text-[#243024]`}
    >
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#608460]">
            Recent{" "}
            <span className="font-[family-name:var(--font-great-vibes)] text-4xl sm:text-5xl font-normal text-[#756BAA]">
              Pledges
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-[#4F5E4F] mt-1">
            Transparent food and water commitments from student supporters for the station.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#756BAA] hover:bg-[#625896] px-4 py-2.5 text-xs font-bold text-[#FFFFEA] shadow-2xs transition cursor-pointer w-fit"
        >
          <Plus className="h-4 w-4" />
          <span>Add a Pledge</span>
        </button>
      </header>

      {errorMessage && (
        <div className="rounded-2xl border border-red-300 bg-red-50 px-4 py-2.5 text-xs font-bold text-red-700">
          {errorMessage}
        </div>
      )}

      {noticeMessage && (
        <div className="rounded-2xl border border-[#608460]/30 bg-[#C2D198]/40 px-4 py-2.5 text-xs font-bold text-[#243024]">
          {noticeMessage}
        </div>
      )}

      {/* Summary Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-[#756BAA]/15 bg-white/90 p-5 shadow-2xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#4F5E4F]">
            Total Pledges
          </p>
          <p className="mt-2 font-[family-name:var(--font-syne)] text-3xl font-extrabold text-[#756BAA]">
            {loading ? "—" : stats.total}
          </p>
        </div>

        <div className="rounded-2xl border border-[#756BAA]/15 bg-white/90 p-5 shadow-2xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#4F5E4F]">
            Expected Drop-Offs
          </p>
          <p className="mt-2 font-[family-name:var(--font-syne)] text-3xl font-extrabold text-[#243024]">
            {loading ? "—" : stats.expected}
          </p>
        </div>

        <div className="rounded-2xl border border-[#608460]/20 bg-white/90 p-5 shadow-2xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#4F5E4F]">
            Received at Station
          </p>
          <p className="mt-2 font-[family-name:var(--font-syne)] text-3xl font-extrabold text-[#608460]">
            {loading ? "—" : stats.received}
          </p>
        </div>
      </section>

      {/* Filter Tabs & Search */}
      <section className="rounded-2xl border border-[#756BAA]/15 bg-white/90 p-4 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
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
        <div className="rounded-3xl border border-[#756BAA]/15 bg-white/85 p-8 text-center text-xs font-semibold text-[#4F5E4F]">
          Loading recent pledges...
        </div>
      ) : filteredPledges.length === 0 ? (
        <div className="rounded-3xl border border-[#756BAA]/15 bg-white/85 p-8 text-center text-xs font-semibold text-[#4F5E4F]">
          No published pledges match your current filter.
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredPledges.map((pledge) => {
            const received = isReceivedStatus(pledge.status);
            const displayDate = formatShortDate(pledge.dropOffDate, pledge.createdAt);

            return (
              <article
                key={pledge.id}
                className="rounded-3xl border border-[#756BAA]/15 bg-white/90 p-5 shadow-2xs flex flex-col justify-between gap-4"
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
                          : "bg-[#C0AAEA]/30 text-[#756BAA]"
                      }`}
                    >
                      {received ? "Received" : "Pending Drop-Off"}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#FFFFEA] px-3.5 py-2.5 text-xs text-[#243024]">
                    <span className="inline-flex items-center gap-1.5 font-semibold">
                      <Box className="h-3.5 w-3.5 text-[#756BAA]" />
                      <span>{pledge.brandName}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[#4F5E4F] font-medium">
                      <Calendar className="h-3.5 w-3.5 text-[#4F5E4F]" />
                      <span>{displayDate}</span>
                    </span>
                  </div>

                  {pledge.notes && (
                    <p className="text-xs italic text-[#4F5E4F]">
                      &ldquo;{pledge.notes}&rdquo;
                    </p>
                  )}
                </div>

                <div className="flex justify-end pt-1">
                  <Link
                    href="/donate"
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#756BAA] hover:underline"
                  >
                    <span>Donor Profile</span>
                    <ExternalLink className="h-3 w-3" />
                  </Link>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Add a Pledge Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-3xl border border-[#756BAA]/20 bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-[family-name:var(--font-syne)] text-base font-bold text-[#243024]">
                Add a Pledge
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Close modal"
                className="rounded-lg p-1 text-[#4F5E4F] hover:bg-[#FFFFEA] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreatePledge} className="space-y-3">
              <div className="space-y-1">
                <label className="block text-[11px] font-bold text-[#4F5E4F]">
                  Donor Name
                </label>
                <input
                  type="text"
                  value={contributorName}
                  onChange={(e) => setContributorName(e.target.value)}
                  placeholder="Althea"
                  className="w-full rounded-xl border border-[#756BAA]/20 bg-[#FFFFEA] px-3 py-2 text-xs text-[#243024]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-[#4F5E4F]">
                    Item Type
                  </label>
                  <select
                    value={itemType}
                    onChange={(e) => setItemType(e.target.value)}
                    className="w-full rounded-xl border border-[#756BAA]/20 bg-[#FFFFEA] px-3 py-2 text-xs text-[#243024]"
                  >
                    <option value="Dry Cat Kibble">Dry Cat Kibble</option>
                    <option value="Clean Drinking Water">Clean Drinking Water</option>
                    <option value="Wet Food / Pouches">Wet Food / Pouches</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-[#4F5E4F]">
                    Quantity *
                  </label>
                  <input
                    type="text"
                    required
                    value={quantityLabel}
                    onChange={(e) => setQuantityLabel(e.target.value)}
                    placeholder="1kg or 4L"
                    className="w-full rounded-xl border border-[#756BAA]/20 bg-[#FFFFEA] px-3 py-2 text-xs text-[#243024]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-[#4F5E4F]">
                    Brand
                  </label>
                  <input
                    type="text"
                    value={brandName}
                    onChange={(e) => setBrandName(e.target.value)}
                    placeholder="Monello"
                    className="w-full rounded-xl border border-[#756BAA]/20 bg-[#FFFFEA] px-3 py-2 text-xs text-[#243024]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-[#4F5E4F]">
                    Drop-Off Date
                  </label>
                  <input
                    type="date"
                    value={dropOffDate}
                    onChange={(e) => setDropOffDate(e.target.value)}
                    className="w-full rounded-xl border border-[#756BAA]/20 bg-[#FFFFEA] px-3 py-2 text-xs text-[#243024]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-bold text-[#4F5E4F]">
                  Note (Optional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="For the campus kitties near CTMO!"
                  className="w-full rounded-xl border border-[#756BAA]/20 bg-[#FFFFEA] px-3 py-2 text-xs text-[#243024]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl border border-[#756BAA]/20 px-4 py-2 text-xs font-bold text-[#4F5E4F] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-[#756BAA] hover:bg-[#625896] disabled:opacity-60 px-4 py-2 text-xs font-bold text-[#FFFFEA] cursor-pointer"
                >
                  {submitting ? "Submitting..." : "Submit Pledge"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}