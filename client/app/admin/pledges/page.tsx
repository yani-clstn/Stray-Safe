"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Great_Vibes, Syne } from "next/font/google";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  PackageCheck,
  Search,
  Droplets,
  Package,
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

type PledgeStatus = "pending" | "received" | "verified" | "restocked";
type StatusFilter = "all" | "pending" | "received";

interface PledgeRecord {
  id: number;
  contributorName: string;
  orgOrCourse: string;
  itemType: string;
  brandName: string;
  quantityLabel: string;
  dropOffDate: string | null;
  dropOffWindow: string;
  status: PledgeStatus;
  published: boolean;
}

function isReceivedState(status: string): boolean {
  return status === "received" || status === "verified" || status === "restocked";
}

export default function AdminPledgesPage() {
  const [pledges, setPledges] = useState<PledgeRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadPledges = useCallback(async () => {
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
    }
  }, []);

  useEffect(() => {
    void loadPledges();
  }, [loadPledges]);

  const counts = useMemo(() => {
    const received = pledges.filter((p) => isReceivedState(p.status)).length;
    const pending = pledges.length - received;
    const published = pledges.filter((p) => p.published).length;
    return { pending, received, published, total: pledges.length };
  }, [pledges]);

  const filteredPledges = useMemo(() => {
    return pledges.filter((item) => {
      const received = isReceivedState(item.status);
      const matchesStatus =
        statusFilter === "all"
          ? true
          : statusFilter === "received"
            ? received
            : !received;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        item.contributorName.toLowerCase().includes(q) ||
        item.orgOrCourse.toLowerCase().includes(q) ||
        item.itemType.toLowerCase().includes(q) ||
        item.brandName.toLowerCase().includes(q) ||
        `PLG-${item.id}`.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [pledges, statusFilter, searchQuery]);

  const patchPledge = async (
    id: number,
    updates: { status?: PledgeStatus; published?: boolean }
  ) => {
    setUpdatingId(id);
    setErrorMessage(null);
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
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#608460]">
            Hi there,{" "}
            <span className="font-[family-name:var(--font-great-vibes)] text-3xl sm:text-4xl font-normal text-[#756BAA]">
              Althea!
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-[#4F5E4F] mt-0.5">
            Review student food &amp; water pledges, mark received drop-offs, and publish to /dashboard/pledges.
          </p>
        </div>

        <Link
          href="/dashboard/pledges"
          className="inline-flex items-center justify-center rounded-xl bg-[#608460] hover:bg-[#527252] px-4 py-2 text-xs font-bold text-[#FFFFEA] shadow-2xs transition w-fit"
        >
          View Recent Pledges
        </Link>
      </header>

      {errorMessage && (
        <div className="rounded-2xl border border-[#756BAA]/40 bg-[#C0AAEA]/35 px-4 py-2.5 text-xs font-bold text-[#243024]">
          {errorMessage}
        </div>
      )}

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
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
            Pending Drop-Off
          </p>
          <p className="mt-1 font-[family-name:var(--font-syne)] text-2xl font-extrabold text-[#756BAA]">
            {counts.pending}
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

      <section className="rounded-3xl border border-[#756BAA]/15 bg-white/88 p-5 sm:p-6 shadow-2xs space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: "all", label: "All" },
                { id: "pending", label: "Pending Drop-Off" },
                { id: "received", label: "Received" },
              ] as const
            ).map((tab) => {
              const active = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                    active
                      ? "bg-[#756BAA] text-[#FFFFEA]"
                      : "bg-[#FFFFEA] text-[#243024] border border-[#756BAA]/20 hover:bg-[#C0AAEA]/15"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-64">
            <Search className="h-3.5 w-3.5 text-[#4F5E4F] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search donor, brand, item..."
              className="w-full rounded-xl border border-[#756BAA]/20 bg-[#FFFFEA] pl-8 pr-3 py-1.5 text-xs text-[#243024] placeholder:text-[#4F5E4F]/60 focus:outline-none focus:border-[#756BAA]"
            />
          </div>
        </div>

        <div className="divide-y divide-[#756BAA]/12">
          {loading ? (
            <p className="py-8 text-center text-xs text-[#4F5E4F]">
              Loading pledges from database...
            </p>
          ) : filteredPledges.length === 0 ? (
            <p className="py-8 text-center text-xs text-[#4F5E4F]">
              No pledges match your current filter.
            </p>
          ) : (
            filteredPledges.map((pledge) => {
              const received = isReceivedState(pledge.status);
              const isWater = pledge.itemType.toLowerCase().includes("water");
              const isBusy = updatingId === pledge.id;
              return (
                <div
                  key={pledge.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-bold text-[#756BAA]">
                        PLG-{pledge.id}
                      </span>
                      <span className="text-xs sm:text-sm font-bold text-[#243024]">
                        {pledge.contributorName}
                      </span>
                      <span className="rounded-full bg-[#FFFFEA] border border-[#756BAA]/15 px-2.5 py-0.5 text-[10px] font-semibold text-[#4F5E4F]">
                        {pledge.brandName}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          pledge.published
                            ? "bg-[#C2D198]/50 text-[#243024]"
                            : "bg-stone-100 text-[#4F5E4F]"
                        }`}
                      >
                        {pledge.published ? "Published" : "Unpublished"}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-[#4F5E4F]">
                      <span className="inline-flex items-center gap-1 font-semibold text-[#243024]">
                        {isWater ? (
                          <Droplets className="h-3.5 w-3.5 text-[#608460]" />
                        ) : (
                          <Package className="h-3.5 w-3.5 text-[#756BAA]" />
                        )}
                        <span>
                          {pledge.itemType} · {pledge.quantityLabel}
                        </span>
                      </span>
                      <span>·</span>
                      <span>{pledge.dropOffDate || pledge.dropOffWindow}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                        received
                          ? "bg-[#C2D198]/50 text-[#243024]"
                          : "bg-[#C0AAEA]/30 text-[#756BAA]"
                      }`}
                    >
                      {received ? "Received" : "Pending Drop-Off"}
                    </span>

                    {!received ? (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          void patchPledge(pledge.id, { status: "received" })
                        }
                        className="inline-flex items-center gap-1 rounded-xl bg-[#608460] hover:bg-[#527252] disabled:opacity-50 px-3 py-1.5 text-xs font-bold text-[#FFFFEA] transition cursor-pointer"
                      >
                        <PackageCheck className="h-3.5 w-3.5" />
                        <span>Mark Received</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          void patchPledge(pledge.id, { status: "pending" })
                        }
                        className="inline-flex items-center gap-1 rounded-xl border border-[#756BAA]/25 bg-[#FFFFEA] hover:bg-[#C0AAEA]/20 disabled:opacity-50 px-3 py-1.5 text-xs font-bold text-[#756BAA] transition cursor-pointer"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Mark Pending</span>
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() =>
                        void patchPledge(pledge.id, {
                          published: !pledge.published,
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-xl bg-[#756BAA] hover:bg-[#625896] disabled:opacity-50 px-3 py-1.5 text-xs font-bold text-[#FFFFEA] transition cursor-pointer"
                    >
                      {pledge.published ? (
                        <>
                          <EyeOff className="h-3.5 w-3.5" />
                          <span>Unpublish</span>
                        </>
                      ) : (
                        <>
                          <Eye className="h-3.5 w-3.5" />
                          <span>Publish</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}