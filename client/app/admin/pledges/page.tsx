"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Great_Vibes, Syne } from "next/font/google";
import {
  CheckCircle2,
  PackageCheck,
  Search,
  Droplets,
  Package,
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

type PledgeStatus = "pending" | "verified" | "restocked";
type StatusFilter = "all" | PledgeStatus;

interface PledgeRecord {
  id: string;
  donorName: string;
  orgOrCourse: string;
  itemType: "Dry Cat Kibble" | "Clean Drinking Water";
  quantityLabel: string;
  dropOffWindow: string;
  status: PledgeStatus;
}

const INITIAL_PLEDGES: PledgeRecord[] = [
  {
    id: "PLG-104",
    donorName: "Mikaela Santos",
    orgOrCourse: "BSCS 3A",
    itemType: "Dry Cat Kibble",
    quantityLabel: "2.5 kg",
    dropOffWindow: "Today · 02:00 PM",
    status: "pending",
  },
  {
    id: "PLG-103",
    donorName: "Paolo Mendoza",
    orgOrCourse: "CvSU Animal Club",
    itemType: "Clean Drinking Water",
    quantityLabel: "10 L (2 jugs)",
    dropOffWindow: "Today · 10:30 AM",
    status: "verified",
  },
  {
    id: "PLG-102",
    donorName: "Trisha Reyes",
    orgOrCourse: "BSIT 2B",
    itemType: "Dry Cat Kibble",
    quantityLabel: "1.5 kg",
    dropOffWindow: "Yesterday",
    status: "restocked",
  },
  {
    id: "PLG-101",
    donorName: "Devon Cruz",
    orgOrCourse: "BSHM 4A",
    itemType: "Clean Drinking Water",
    quantityLabel: "5 L",
    dropOffWindow: "Yesterday",
    status: "restocked",
  },
];

export default function AdminPledgesPage() {
  const [pledges, setPledges] = useState<PledgeRecord[]>(INITIAL_PLEDGES);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const counts = useMemo(() => {
    const pending = pledges.filter((p) => p.status === "pending").length;
    const verified = pledges.filter((p) => p.status === "verified").length;
    const restocked = pledges.filter((p) => p.status === "restocked").length;
    return { pending, verified, restocked, total: pledges.length };
  }, [pledges]);

  const filteredPledges = useMemo(() => {
    return pledges.filter((item) => {
      const matchesStatus =
        statusFilter === "all" ? true : item.status === statusFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        item.donorName.toLowerCase().includes(q) ||
        item.orgOrCourse.toLowerCase().includes(q) ||
        item.itemType.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [pledges, statusFilter, searchQuery]);

  const updateStatus = (id: string, nextStatus: PledgeStatus) => {
    setPledges((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: nextStatus } : item))
    );
  };

  return (
    <div
      className={`${greatVibes.variable} ${syne.variable} min-w-0 flex-1 px-5 sm:px-8 py-6 sm:py-8 space-y-6 text-[#243024]`}
    >
      {/* Top Greeting Header */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#608460]">
            Hi there,{" "}
            <span className="font-[family-name:var(--font-great-vibes)] text-3xl sm:text-4xl font-normal text-[#756BAA]">
              Althea!
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-[#4F5E4F] mt-0.5">
            Review student food &amp; water pledges, verify drop-offs, and log restocks.
          </p>
        </div>

        <Link
          href="/donate"
          className="inline-flex items-center justify-center rounded-xl bg-[#608460] hover:bg-[#527252] px-4 py-2 text-xs font-bold text-[#FFFFEA] shadow-2xs transition w-fit"
        >
          + Public Pledge Form
        </Link>
      </header>

      {/* Summary KPI Strip */}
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
            Verified
          </p>
          <p className="mt-1 font-[family-name:var(--font-syne)] text-2xl font-extrabold text-[#608460]">
            {counts.verified}
          </p>
        </div>
        <div className="rounded-2xl border border-[#608460]/20 bg-white/85 p-4 shadow-2xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#4F5E4F]">
            Restocked
          </p>
          <p className="mt-1 font-[family-name:var(--font-syne)] text-2xl font-extrabold text-[#243024]">
            {counts.restocked}
          </p>
        </div>
      </section>

      {/* Pledges Management Card */}
      <section className="rounded-3xl border border-[#756BAA]/15 bg-white/88 p-5 sm:p-6 shadow-2xs space-y-5">
        {/* Filter Tabs & Search */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: "all", label: "All" },
                { id: "pending", label: "Pending" },
                { id: "verified", label: "Verified" },
                { id: "restocked", label: "Restocked" },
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
              placeholder="Search donor, section, item..."
              className="w-full rounded-xl border border-[#756BAA]/20 bg-[#FFFFEA] pl-8 pr-3 py-1.5 text-xs text-[#243024] placeholder:text-[#4F5E4F]/60 focus:outline-none focus:border-[#756BAA]"
            />
          </div>
        </div>

        {/* Pledge Rows */}
        <div className="divide-y divide-[#756BAA]/12">
          {filteredPledges.length === 0 ? (
            <p className="py-8 text-center text-xs text-[#4F5E4F]">
              No pledges match your current filter.
            </p>
          ) : (
            filteredPledges.map((pledge) => {
              const isWater = pledge.itemType === "Clean Drinking Water";
              return (
                <div
                  key={pledge.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-bold text-[#756BAA]">
                        {pledge.id}
                      </span>
                      <span className="text-xs sm:text-sm font-bold text-[#243024]">
                        {pledge.donorName}
                      </span>
                      <span className="rounded-full bg-[#FFFFEA] border border-[#756BAA]/15 px-2.5 py-0.5 text-[10px] font-semibold text-[#4F5E4F]">
                        {pledge.orgOrCourse}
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
                      <span>{pledge.dropOffWindow}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-3 py-1 text-[11px] font-bold capitalize ${
                        pledge.status === "restocked"
                          ? "bg-[#C2D198]/50 text-[#243024]"
                          : pledge.status === "verified"
                            ? "bg-[#608460]/18 text-[#608460]"
                            : "bg-[#C0AAEA]/30 text-[#756BAA]"
                      }`}
                    >
                      {pledge.status}
                    </span>

                    {pledge.status === "pending" && (
                      <button
                        type="button"
                        onClick={() => updateStatus(pledge.id, "verified")}
                        className="inline-flex items-center gap-1 rounded-xl bg-[#756BAA] hover:bg-[#625896] px-3 py-1.5 text-xs font-bold text-[#FFFFEA] transition cursor-pointer"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Verify</span>
                      </button>
                    )}

                    {pledge.status !== "restocked" && (
                      <button
                        type="button"
                        onClick={() => updateStatus(pledge.id, "restocked")}
                        className="inline-flex items-center gap-1 rounded-xl bg-[#608460] hover:bg-[#527252] px-3 py-1.5 text-xs font-bold text-[#FFFFEA] transition cursor-pointer"
                      >
                        <PackageCheck className="h-3.5 w-3.5" />
                        <span>Mark Restocked</span>
                      </button>
                    )}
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