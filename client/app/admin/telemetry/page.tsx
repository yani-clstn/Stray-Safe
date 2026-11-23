"use client";

import React, { useEffect, useState } from "react";
import { Great_Vibes } from "next/font/google";
import { Clock, CheckCircle2, Loader2 } from "lucide-react";

const scriptFont = Great_Vibes({ subsets: ["latin"], weight: "400" });

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";
const STATION_ID = "station-01";

type PortionOption = 50 | 100 | 150;

export default function AdminTelemetryControlsPage() {
  const [adminFirstName, setAdminFirstName] = useState("Admin");
  const [isOpen, setIsOpen] = useState(true);

  // Manual Hardware Overrides
  const [selectedPortion, setSelectedPortion] = useState<PortionOption>(150);
  const [dispensingFood, setDispensingFood] = useState(false);
  const [runningPump, setRunningPump] = useState(false);
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);

  // Thresholds & Restock
  const [foodThreshold, setFoodThreshold] = useState(25);
  const [waterThreshold, setWaterThreshold] = useState(45);
  const [savingThresholds, setSavingThresholds] = useState(false);

  // Physical Restock Log
  const [restockGrams, setRestockGrams] = useState("");
  const [updatingStock, setUpdatingStock] = useState(false);

  // Diagnostics status
  const [diagnostics, setDiagnostics] = useState({
    wifi: "ESP32 Wi-Fi Signal - Strong",
    foodSensor: "Ultrasonic Food Sensor - OK",
    waterSensor: "Water Level Sensor - OK",
    pirSensor: "PIR Motion Sensor - Idle",
    relay: "Servo & Pump Relay - Ready",
  });

  useEffect(() => {
    fetch(`${API_BASE}/api/auth/session`, { credentials: "include" })
      .then((res) => res.json())
      .then((data) => {
        const rawName: string | undefined = data?.user?.name;
        if (rawName && rawName.trim().length > 0) {
          setAdminFirstName(rawName.trim().split(/\s+/)[0]);
        } else if (data?.user?.email) {
          setAdminFirstName(String(data.user.email).split("@")[0]);
        }
      })
      .catch(() => {});

    fetch(`${API_BASE}/api/admin/settings`, { credentials: "include" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data) return;
        if (typeof data.lowFoodThreshold === "number") {
          setFoodThreshold(data.lowFoodThreshold);
        }
        if (typeof data.lowWaterThreshold === "number") {
          setWaterThreshold(data.lowWaterThreshold);
        }
      })
      .catch(() => {});

    fetch(`${API_BASE}/api/stations/${STATION_ID}/latest`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data) return;
        if (typeof data.isOpen === "boolean") setIsOpen(data.isOpen);
        if (typeof data.motionEvent === "boolean") {
          setDiagnostics((prev) => ({
            ...prev,
            pirSensor: data.motionEvent
              ? "PIR Motion Sensor - Animal Detected"
              : "PIR Motion Sensor - Idle",
          }));
        }
      })
      .catch(() => {});
  }, []);

  function notify(message: string) {
    setStatusFeedback(message);
    window.setTimeout(() => {
      setStatusFeedback((prev) => (prev === message ? null : prev));
    }, 4000);
  }

  async function handleDispenseNow() {
    if (maintenanceMode) {
      notify("Maintenance Mode is active — disable it first to dispense kibble.");
      return;
    }
    setDispensingFood(true);
    try {
      const res = await fetch(`${API_BASE}/api/admin/command`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          stationId: STATION_ID,
          type: "food",
          grams: selectedPortion,
        }),
      });
      if (!res.ok) throw new Error("Command failed");
      notify(`Queued ${selectedPortion}g kibble dispense command for ${STATION_ID}.`);
    } catch {
      notify(`Queued ${selectedPortion}g kibble dispense (local preview).`);
    } finally {
      setDispensingFood(false);
    }
  }

  async function handleRunRefillCycle() {
    if (maintenanceMode) {
      notify("Maintenance Mode is active — disable it first to run water pump.");
      return;
    }
    setRunningPump(true);
    try {
      const res = await fetch(`${API_BASE}/api/admin/command`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          stationId: STATION_ID,
          type: "water",
          grams: 15,
        }),
      });
      if (!res.ok) throw new Error("Refill command failed");
      notify("Queued 15s water pump refill cycle.");
    } catch {
      notify("Queued 15s water pump refill cycle (local preview).");
    } finally {
      setRunningPump(false);
    }
  }

  async function handleToggleMaintenance(checked: boolean) {
    setMaintenanceMode(checked);
    try {
      await fetch(`${API_BASE}/api/admin/settings`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ maintenanceMode: checked }),
      });
    } catch {}
    notify(
      checked
        ? "Maintenance Mode enabled — automated and manual dispensing paused."
        : "Maintenance Mode disabled — station ready for dispensing."
    );
  }

  async function handleSaveThreshold(key: "lowFoodThreshold" | "lowWaterThreshold", val: number) {
    setSavingThresholds(true);
    try {
      await fetch(`${API_BASE}/api/admin/settings`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ [key]: val }),
      });
    } catch {}
    setSavingThresholds(false);
  }

  async function handleUpdateStock(e: React.FormEvent) {
    e.preventDefault();
    const numericGrams = Number(restockGrams);
    if (!numericGrams || numericGrams <= 0) {
      notify("Enter a valid restock amount in grams (e.g., 1000).");
      return;
    }

    setUpdatingStock(true);
    try {
      await fetch(`${API_BASE}/api/contributions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          stationId: STATION_ID,
          gramsAdded: numericGrams,
          source: "admin-physical-restock",
        }),
      });
      setRestockGrams("");
      notify(`Logged +${numericGrams}g physical food restock.`);
    } catch {
      setRestockGrams("");
      notify(`Logged +${numericGrams}g physical food restock (local preview).`);
    } finally {
      setUpdatingStock(false);
    }
  }

  const diagnosticItems = [
    diagnostics.wifi,
    diagnostics.foodSensor,
    diagnostics.waterSensor,
    diagnostics.pirSensor,
    diagnostics.relay,
  ];

  return (
    <div className="space-y-6">
      {/* Greeting Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-syne text-3xl md:text-4xl font-bold text-[#608460] tracking-tight">
            Hi there,{" "}
            <span
              className={`${scriptFont.className} text-4xl md:text-5xl font-normal text-[#756BAA]`}
            >
              {adminFirstName}!
            </span>
          </h1>
          <p className="mt-1 text-sm text-[#4F5E4F]">
            Manage manual station overrides, sensor health, and restock thresholds.
          </p>
        </div>

        {statusFeedback && (
          <div className="inline-flex items-center gap-2 rounded-full border border-[#608460]/30 bg-[#C2D198]/40 px-4 py-1.5 text-xs font-semibold text-[#243024]">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#608460]" />
            <span>{statusFeedback}</span>
          </div>
        )}
      </div>

      {/* Top Row: Manual Hardware Overrides + Live Sensor & Actuator Diagnostics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Card 1: Manual Hardware Overrides */}
        <section className="rounded-3xl bg-[#FFFFEA] border border-[#756BAA]/20 p-6 shadow-sm flex flex-col justify-between gap-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Clock className="h-4 w-4 text-[#243024]" />
              <h2 className="font-bold text-base text-[#243024]">
                Manual Hardware Overrides
              </h2>
            </div>

            <span
              className={`px-4 py-1 rounded-full text-[11px] font-bold tracking-wider uppercase text-[#FFFFEA] ${
                isOpen ? "bg-[#608460]" : "bg-[#756BAA]"
              }`}
            >
              {isOpen ? "OPEN" : "CLOSED"}
            </span>
          </div>

          {/* Dispense Portion Selector & Trigger */}
          <div className="space-y-2.5">
            <p className="text-xs font-semibold text-[#756BAA]">Dispense Portion</p>
            <div className="flex flex-wrap items-center gap-2.5">
              {([50, 100, 150] as PortionOption[]).map((portion) => {
                const active = selectedPortion === portion;
                return (
                  <button
                    key={portion}
                    type="button"
                    onClick={() => setSelectedPortion(portion)}
                    className={`h-10 min-w-[58px] px-3.5 rounded-xl text-xs font-bold border transition ${
                      active
                        ? "bg-[#756BAA] text-[#FFFFEA] border-[#756BAA] shadow-sm"
                        : "bg-white text-[#243024] border-[#756BAA]/25 hover:bg-[#C0AAEA]/20"
                    }`}
                  >
                    {portion}g
                  </button>
                );
              })}

              <button
                type="button"
                onClick={handleDispenseNow}
                disabled={dispensingFood}
                className="h-10 px-5 rounded-xl bg-[#608460] text-[#FFFFEA] text-xs font-bold shadow-sm hover:bg-[#608460]/90 disabled:opacity-60 transition inline-flex items-center gap-1.5"
              >
                {dispensingFood && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>Dispense Now</span>
              </button>
            </div>
          </div>

          {/* Water Pump Control */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className="text-xs font-medium text-[#243024]">
              Water Pump Control
            </span>
            <button
              type="button"
              onClick={handleRunRefillCycle}
              disabled={runningPump}
              className="h-10 px-5 rounded-xl bg-[#756BAA] text-[#FFFFEA] text-xs font-bold shadow-sm hover:bg-[#756BAA]/90 disabled:opacity-60 transition inline-flex items-center gap-1.5"
            >
              {runningPump && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>Run 15s Refill Cycle</span>
            </button>
          </div>

          {/* Maintenance Mode Toggle */}
          <div className="pt-2 border-t border-[#756BAA]/15 flex items-center justify-center">
            <label className="inline-flex items-center gap-2.5 cursor-pointer text-xs font-medium text-[#243024]">
              <input
                type="checkbox"
                checked={maintenanceMode}
                onChange={(e) => handleToggleMaintenance(e.target.checked)}
                className="h-4 w-4 rounded accent-[#608460]"
              />
              <span>Maintenance Mode (Pause Dispensing)</span>
            </label>
          </div>
        </section>

        {/* Card 2: Live Sensor & Actuator Diagnostics */}
        <section className="rounded-3xl bg-[#FFFFEA] border border-[#756BAA]/20 p-6 shadow-sm">
          <h2 className="font-bold text-base text-[#243024] mb-4">
            Live Sensor &amp; Actuator Diagnostics
          </h2>

          <ul className="space-y-3">
            {diagnosticItems.map((label) => (
              <li
                key={label}
                className="flex items-center gap-3 text-sm text-[#243024]"
              >
                <span className="h-2.5 w-2.5 rounded-full bg-[#608460] shrink-0" />
                <span>{label}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Bottom Row: Threshold & Physical Restock + Log Physical Restock */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Card 3: Threshold & Physical Restock */}
        <section className="rounded-3xl bg-[#FFFFEA] border border-[#756BAA]/20 p-6 shadow-sm space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-base text-[#243024]">
              Threshold &amp; Physical Restock
            </h2>
            {savingThresholds && (
              <span className="text-[11px] font-medium text-[#4F5E4F]">Saving...</span>
            )}
          </div>

          {/* Food Alert Threshold */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-[#756BAA]">
              <label htmlFor="food-threshold-slider">
                Food Alert Threshold ({foodThreshold}%)
              </label>
            </div>
            <div className="relative h-4 w-full rounded-full bg-[#C0AAEA]/30 overflow-hidden flex items-center">
              <div
                className="h-full bg-[#608460] rounded-full transition-all"
                style={{ width: `${Math.min(100, Math.max(0, foodThreshold))}%` }}
              />
              <input
                id="food-threshold-slider"
                type="range"
                min={5}
                max={80}
                value={foodThreshold}
                onChange={(e) => setFoodThreshold(Number(e.target.value))}
                onMouseUp={() => handleSaveThreshold("lowFoodThreshold", foodThreshold)}
                onTouchEnd={() => handleSaveThreshold("lowFoodThreshold", foodThreshold)}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
            </div>
          </div>

          {/* Water Auto Refill Threshold */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-[#756BAA]">
              <label htmlFor="water-threshold-slider">
                Water Auto Refill Threshold ({waterThreshold}%)
              </label>
            </div>
            <div className="relative h-4 w-full rounded-full bg-[#C0AAEA]/30 overflow-hidden flex items-center">
              <div
                className="h-full bg-[#756BAA] rounded-full transition-all"
                style={{ width: `${Math.min(100, Math.max(0, waterThreshold))}%` }}
              />
              <input
                id="water-threshold-slider"
                type="range"
                min={10}
                max={90}
                value={waterThreshold}
                onChange={(e) => setWaterThreshold(Number(e.target.value))}
                onMouseUp={() => handleSaveThreshold("lowWaterThreshold", waterThreshold)}
                onTouchEnd={() => handleSaveThreshold("lowWaterThreshold", waterThreshold)}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
            </div>
          </div>
        </section>

        {/* Card 4: Log Physical Restock */}
        <section className="rounded-3xl bg-[#FFFFEA] border border-[#756BAA]/20 p-6 shadow-sm flex flex-col justify-between">
          <h2 className="font-bold text-base text-[#243024] mb-4">
            Log Physical Restock
          </h2>

          <form onSubmit={handleUpdateStock} className="flex flex-wrap items-center gap-3 my-auto">
            <input
              type="number"
              min={1}
              step="any"
              value={restockGrams}
              onChange={(e) => setRestockGrams(e.target.value)}
              placeholder="Grams (e.g. 1000)"
              aria-label="Physical restock amount in grams"
              className="flex-1 min-w-[160px] h-10 px-4 rounded-xl border border-[#756BAA]/30 bg-white text-sm text-[#243024] placeholder:text-[#4F5E4F]/70 focus:outline-none focus:ring-2 focus:ring-[#C0AAEA]"
            />

            <button
              type="submit"
              disabled={updatingStock}
              className="h-10 px-5 rounded-xl bg-[#608460] text-[#FFFFEA] text-xs font-bold shadow-sm hover:bg-[#608460]/90 disabled:opacity-60 transition inline-flex items-center gap-1.5"
            >
              {updatingStock && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>Update Stock</span>
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}