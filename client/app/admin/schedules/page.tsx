"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Great_Vibes, Syne } from "next/font/google";
import {
  CalendarClock,
  Clock,
  Droplets,
  Plus,
  Sliders,
  Utensils,
  Wrench,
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

type ScheduleCategory = "feeding" | "water" | "maintenance";

interface ScheduleSlot {
  id: string;
  label: string;
  timeOfDay: string;
  category: ScheduleCategory;
  detail: string;
  daysLabel: string;
  enabled: boolean;
}

const INITIAL_SCHEDULES: ScheduleSlot[] = [
  {
    id: "SCH-01",
    label: "Morning Campus Feed",
    timeOfDay: "07:00 AM",
    category: "feeding",
    detail: "100g kibble portion · Servo auger cycle",
    daysLabel: "Daily",
    enabled: true,
  },
  {
    id: "SCH-02",
    label: "Midday Hydration Check",
    timeOfDay: "12:00 PM",
    category: "water",
    detail: "Top up bowl if below 45% · Float sensor check",
    daysLabel: "Daily",
    enabled: true,
  },
  {
    id: "SCH-03",
    label: "Afternoon Feed",
    timeOfDay: "04:30 PM",
    category: "feeding",
    detail: "100g kibble portion · Post-class stray window",
    daysLabel: "Daily",
    enabled: true,
  },
  {
    id: "SCH-04",
    label: "Evening Twilight Feed",
    timeOfDay: "08:00 PM",
    category: "feeding",
    detail: "80g kibble portion · Low-light quiet mode",
    daysLabel: "Daily",
    enabled: false,
  },
  {
    id: "SCH-05",
    label: "Sensor & Solar Inspection",
    timeOfDay: "09:00 AM",
    category: "maintenance",
    detail: "Clean ultrasonic & PIR lens, check solar panel & reservoir",
    daysLabel: "Mon / Wed / Fri",
    enabled: true,
  },
];

export default function AdminSchedulesPage() {
  const [schedules, setSchedules] = useState<ScheduleSlot[]>(INITIAL_SCHEDULES);
  const [categoryFilter, setCategoryFilter] = useState<"all" | ScheduleCategory>("all");
  const [showAddForm, setShowAddForm] = useState(false);

  const [newLabel, setNewLabel] = useState("");
  const [newTime, setNewTime] = useState("02:15 PM");
  const [newCategory, setNewCategory] = useState<ScheduleCategory>("feeding");
  const [newDetail, setNewDetail] = useState("");
  const [newDays, setNewDays] = useState("Daily");

  const stats = useMemo(() => {
    const activeCount = schedules.filter((s) => s.enabled).length;
    const feedingCount = schedules.filter((s) => s.category === "feeding").length;
    const waterCount = schedules.filter((s) => s.category === "water").length;
    return {
      total: schedules.length,
      activeCount,
      feedingCount,
      waterCount,
    };
  }, [schedules]);

  const visibleSchedules = useMemo(() => {
    if (categoryFilter === "all") return schedules;
    return schedules.filter((s) => s.category === categoryFilter);
  }, [schedules, categoryFilter]);

  const toggleSchedule = (id: string) => {
    setSchedules((prev) =>
      prev.map((slot) =>
        slot.id === id ? { ...slot, enabled: !slot.enabled } : slot
      )
    );
  };

  const handleAddSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLabel.trim()) return;

    const created: ScheduleSlot = {
      id: `SCH-0${schedules.length + 1}`,
      label: newLabel.trim(),
      timeOfDay: newTime.trim() || "03:00 PM",
      category: newCategory,
      detail:
        newDetail.trim() ||
        (newCategory === "feeding"
          ? "100g kibble portion · Automated dispense"
          : newCategory === "water"
            ? "Bowl level top-up & float sensor verify"
            : "Routine hardware & telemetry check"),
      daysLabel: newDays.trim() || "Daily",
      enabled: true,
    };

    setSchedules((prev) => [...prev, created]);
    setNewLabel("");
    setNewDetail("");
    setShowAddForm(false);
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
            Configure feeding intervals, water refill windows, and station maintenance routines.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowAddForm((open) => !open)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#608460] hover:bg-[#527252] px-4 py-2 text-xs font-bold text-[#FFFFEA] shadow-2xs transition cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{showAddForm ? "Close Form" : "New Schedule"}</span>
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

      {/* Add Schedule Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddSchedule}
          className="rounded-3xl border border-[#756BAA]/20 bg-white/92 p-5 sm:p-6 shadow-2xs space-y-4"
        >
          <div className="flex items-center gap-2">
            <CalendarClock className="h-4 w-4 text-[#756BAA]" />
            <h2 className="font-[family-name:var(--font-syne)] text-sm font-bold text-[#243024]">
              Add Station Schedule Slot
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-[#4F5E4F]">
                Schedule Title
              </label>
              <input
                type="text"
                required
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                placeholder="e.g. Afternoon Kibble Run"
                className="w-full rounded-xl border border-[#756BAA]/20 bg-[#FFFFEA] px-3 py-2 text-xs text-[#243024] focus:outline-none focus:border-[#756BAA]"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-[#4F5E4F]">
                Time of Day
              </label>
              <input
                type="text"
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                placeholder="02:15 PM"
                className="w-full rounded-xl border border-[#756BAA]/20 bg-[#FFFFEA] px-3 py-2 text-xs text-[#243024] focus:outline-none focus:border-[#756BAA]"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-[#4F5E4F]">
                Routine Type
              </label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as ScheduleCategory)}
                className="w-full rounded-xl border border-[#756BAA]/20 bg-[#FFFFEA] px-3 py-2 text-xs text-[#243024] focus:outline-none focus:border-[#756BAA]"
              >
                <option value="feeding">Feeding</option>
                <option value="water">Water Refill</option>
                <option value="maintenance">Maintenance</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-[#4F5E4F]">
                Cadence
              </label>
              <input
                type="text"
                value={newDays}
                onChange={(e) => setNewDays(e.target.value)}
                placeholder="Daily"
                className="w-full rounded-xl border border-[#756BAA]/20 bg-[#FFFFEA] px-3 py-2 text-xs text-[#243024] focus:outline-none focus:border-[#756BAA]"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="flex-1 space-y-1">
              <label className="block text-[11px] font-bold text-[#4F5E4F]">
                Notes / Portion Details
              </label>
              <input
                type="text"
                value={newDetail}
                onChange={(e) => setNewDetail(e.target.value)}
                placeholder="e.g. 100g portion · Servo auger check"
                className="w-full rounded-xl border border-[#756BAA]/20 bg-[#FFFFEA] px-3 py-2 text-xs text-[#243024] focus:outline-none focus:border-[#756BAA]"
              />
            </div>

            <button
              type="submit"
              className="rounded-xl bg-[#756BAA] hover:bg-[#625896] px-5 py-2 text-xs font-bold text-[#FFFFEA] transition cursor-pointer w-fit"
            >
              Save Schedule
            </button>
          </div>
        </form>
      )}

      {/* KPI Summary Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-[#756BAA]/15 bg-white/88 p-4 shadow-2xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#4F5E4F]">
            Total Slots
          </p>
          <p className="mt-1 font-[family-name:var(--font-syne)] text-2xl font-extrabold text-[#243024]">
            {stats.total}
          </p>
        </div>
        <div className="rounded-2xl border border-[#608460]/20 bg-white/88 p-4 shadow-2xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#608460]">
            Active Routines
          </p>
          <p className="mt-1 font-[family-name:var(--font-syne)] text-2xl font-extrabold text-[#608460]">
            {stats.activeCount}
          </p>
        </div>
        <div className="rounded-2xl border border-[#756BAA]/15 bg-white/88 p-4 shadow-2xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#756BAA]">
            Feeding Windows
          </p>
          <p className="mt-1 font-[family-name:var(--font-syne)] text-2xl font-extrabold text-[#756BAA]">
            {stats.feedingCount}
          </p>
        </div>
        <div className="rounded-2xl border border-[#756BAA]/15 bg-white/88 p-4 shadow-2xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#4F5E4F]">
            Water Checks
          </p>
          <p className="mt-1 font-[family-name:var(--font-syne)] text-2xl font-extrabold text-[#243024]">
            {stats.waterCount}
          </p>
        </div>
      </section>

      {/* Schedules List Card */}
      <section className="rounded-3xl border border-[#756BAA]/15 bg-white/90 p-5 sm:p-6 shadow-2xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: "all", label: "All Routines" },
                { id: "feeding", label: "Feeding" },
                { id: "water", label: "Water Refill" },
                { id: "maintenance", label: "Maintenance" },
              ] as const
            ).map((tab) => {
              const active = categoryFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategoryFilter(tab.id)}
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

          <span className="text-[11px] font-semibold text-[#4F5E4F]">
            {stats.activeCount} of {stats.total} routines enabled
          </span>
        </div>

        <div className="divide-y divide-[#756BAA]/12">
          {visibleSchedules.map((slot) => {
            const CatIcon =
              slot.category === "feeding"
                ? Utensils
                : slot.category === "water"
                  ? Droplets
                  : Wrench;

            return (
              <div
                key={slot.id}
                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div
                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      slot.category === "feeding"
                        ? "bg-[#C0AAEA]/30 text-[#756BAA]"
                        : slot.category === "water"
                          ? "bg-[#C2D198]/45 text-[#608460]"
                          : "bg-[#756BAA]/15 text-[#756BAA]"
                    }`}
                  >
                    <CatIcon className="h-4 w-4" />
                  </div>

                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-lg bg-[#FFFFEA] border border-[#756BAA]/20 px-2.5 py-0.5 text-xs font-extrabold text-[#756BAA] tabular-nums">
                        <Clock className="h-3 w-3" />
                        <span>{slot.timeOfDay}</span>
                      </span>
                      <span className="text-xs sm:text-sm font-bold text-[#243024]">
                        {slot.label}
                      </span>
                      <span className="rounded-full bg-[#C2D198]/35 px-2.5 py-0.5 text-[10px] font-bold text-[#243024]">
                        {slot.daysLabel}
                      </span>
                    </div>

                    <p className="text-xs text-[#4F5E4F]">{slot.detail}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span
                    className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                      slot.enabled
                        ? "bg-[#608460]/18 text-[#608460]"
                        : "bg-[#4F5E4F]/12 text-[#4F5E4F]"
                    }`}
                  >
                    {slot.enabled ? "Active" : "Paused"}
                  </span>

                  <button
                    type="button"
                    onClick={() => toggleSchedule(slot.id)}
                    className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                      slot.enabled
                        ? "border border-[#756BAA]/25 bg-[#FFFFEA] text-[#243024] hover:bg-[#C0AAEA]/15"
                        : "bg-[#608460] text-[#FFFFEA] hover:bg-[#527252]"
                    }`}
                  >
                    {slot.enabled ? "Pause" : "Enable"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}