"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Great_Vibes, Syne } from "next/font/google";
import {
  Heart,
  Package,
  Calendar,
  Search,
  ExternalLink,
  PlusCircle,
  Sparkles,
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

export interface PledgeItem {
  id: string;
  donorName: string;
  facebookLink?: string;
  foodCategory: string;
  weight: string;
  brandName: string;
  dropOffDate: string;
  notes?: string;
  status: "Pending Drop-Off" | "Received";
}

const SAMPLE_PLEDGES: PledgeItem[] = [
  {
    id: "1",
    donorName: "Althea",
    facebookLink: "https://facebook.com/luvryani",
    foodCategory: "Dry Cat Kibble",
    weight: "1kg",
    brandName: "Monello",
    dropOffDate: "2026-11-27",
    notes: "For the campus kitties near CTMO!",
    status: "Pending Drop-Off",
  },
  {
    id: "2",
    donorName: "Campus Supporter",
    foodCategory: "Clean Drinking Water",
    weight: "4L",
    brandName: "Nature's Spring",
    dropOffDate: "2026-11-25",
    notes: "Sealed gallon jugs ready for station refill.",
    status: "Received",
  },
  {
    id: "3",
    donorName: "Mikaela R.",
    facebookLink: "https://facebook.com",
    foodCategory: "Dry Cat Kibble",
    weight: "2kg",
    brandName: "Cuties Catz",
    dropOffDate: "2026-11-29",
    status: "Pending Drop-Off",
  },
];

export default function DashboardPledgesPage({
  pledges = SAMPLE_PLEDGES,
}: {
  pledges?: PledgeItem[];
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | "Pending Drop-Off" | "Received">("All");

  const filteredPledges = useMemo(() => {
    return pledges.filter((item) => {
      const matchesStatus = statusFilter === "All" || item.status === statusFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.donorName.toLowerCase().includes(q) ||
        item.brandName.toLowerCase().includes(q) ||
        item.foodCategory.toLowerCase().includes(q) ||
        (item.notes && item.notes.toLowerCase().includes(q));
      return matchesStatus && matchesSearch;
    });
  }, [pledges, searchQuery, statusFilter]);

  const pendingCount = pledges.filter((p) => p.status === "Pending Drop-Off").length;
  const receivedCount = pledges.filter((p) => p.status === "Received").length;

  return (
    <div
      className={`${greatVibes.variable} ${syne.variable} min-h-full bg-[#FFFFEA] text-[#243024] px-4 sm:px-8 py-7`}
    >
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Header Row */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <h1 className="font-[family-name:var(--font-syne)] text-2xl sm:text-4xl font-bold text-[#608460]">
              Recent{" "}
              <span className="font-[family-name:var(--font-great-vibes)] text-4xl sm:text-5xl font-normal text-[#756BAA]">
                Pledges
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-[#4F5E4F]">
              Transparent food and water commitments from student supporters for the station.
            </p>
          </div>

          <Link
            href="/donate"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#756BAA] hover:bg-[#625896] px-4 py-2.5 text-xs sm:text-sm font-bold text-[#FFFFEA] shadow-sm transition self-start sm:self-auto"
          >
            <PlusCircle className="h-4 w-4" />
            <span>Add a Pledge</span>
          </Link>
        </div>

        {/* Mini Stats Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-[#756BAA]/20 bg-white/95 p-4 shadow-xs">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#4F5E4F]">
              Total Pledges
            </p>
            <p className="mt-1 text-2xl font-extrabold text-[#756BAA]">{pledges.length}</p>
          </div>
          <div className="rounded-2xl border border-[#756BAA]/20 bg-white/95 p-4 shadow-xs">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#4F5E4F]">
              Expected Drop-Offs
            </p>
            <p className="mt-1 text-2xl font-extrabold text-[#243024]">{pendingCount}</p>
          </div>
          <div className="rounded-2xl border border-[#756BAA]/20 bg-white/95 p-4 shadow-xs">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#4F5E4F]">
              Received at Station
            </p>
            <p className="mt-1 text-2xl font-extrabold text-[#608460]">{receivedCount}</p>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="rounded-2xl border border-[#756BAA]/20 bg-white/95 p-3.5 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {(["All", "Pending Drop-Off", "Received"] as const).map((tab) => {
              const active = statusFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusFilter(tab)}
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
              placeholder="Search donor, brand, item..."
              className="w-full rounded-xl border border-[#756BAA]/20 bg-[#FFFFEA]/70 pl-8 pr-3 py-1.5 text-xs text-[#243024] placeholder:text-[#4F5E4F]/60 focus:border-[#756BAA] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {/* Pledges Cards Grid */}
        {filteredPledges.length === 0 ? (
          <div className="rounded-3xl border border-[#756BAA]/20 bg-white/95 p-8 text-center space-y-2">
            <Sparkles className="h-6 w-6 text-[#756BAA] mx-auto" />
            <p className="text-sm font-bold text-[#243024]">No matching pledges found</p>
            <p className="text-xs text-[#4F5E4F]">
              Try clearing your search or switching status filters.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredPledges.map((pledge) => {
              const formattedDate = new Date(
                `${pledge.dropOffDate}T00:00:00`
              ).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              });

              return (
                <article
                  key={pledge.id}
                  className="rounded-3xl border border-[#756BAA]/20 bg-white/95 p-5 shadow-xs hover:border-[#756BAA]/45 transition flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-[#C0AAEA]/30 text-[#756BAA]">
                          <Heart className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <h2 className="text-sm font-bold text-[#243024] truncate">
                            {pledge.donorName || "Campus Supporter"}
                          </h2>
                          <p className="text-[11px] font-semibold text-[#608460]">
                            {pledge.foodCategory} · {pledge.weight}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${
                          pledge.status === "Received"
                            ? "bg-[#C2D198]/55 text-[#243024]"
                            : "bg-[#C0AAEA]/35 text-[#756BAA]"
                        }`}
                      >
                        {pledge.status}
                      </span>
                    </div>

                    <div className="rounded-2xl bg-[#FFFFEA] border border-[#756BAA]/10 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-[#243024]">
                        <Package className="h-3.5 w-3.5 text-[#756BAA]" />
                        {pledge.brandName}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[#4F5E4F]">
                        <Calendar className="h-3.5 w-3.5 text-[#608460]" />
                        {formattedDate}
                      </span>
                    </div>

                    {pledge.notes && (
                      <p className="text-xs italic text-[#4F5E4F] line-clamp-2">
                        &ldquo;{pledge.notes}&rdquo;
                      </p>
                    )}
                  </div>

                  {pledge.facebookLink && (
                    <div className="pt-2 border-t border-[#756BAA]/10 flex justify-end">
                      <a
                        href={
                          pledge.facebookLink.startsWith("http")
                            ? pledge.facebookLink
                            : `https://${pledge.facebookLink}`
                        }
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#756BAA] hover:text-[#608460] transition"
                      >
                        <span>Donor Profile</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}