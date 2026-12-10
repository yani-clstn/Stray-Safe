"use client";

import React, { useEffect, useState } from "react";
import {
  Clock,
  Utensils,
  Droplet,
  BatteryCharging,
  Sun,
  Bell,
} from "lucide-react";
import { Area, AreaChart } from "@/components/charts/area-chart";
import { Grid } from "@/components/charts/grid";
import { ChartTooltip } from "@/components/charts/tooltip";
import { XAxis } from "@/components/charts/x-axis";
import { YAxis } from "@/components/charts/y-axis";
import { AdminCameraFeed } from "@/components/AdminCameraFeed";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";
const STORAGE_KEY = "straysafe_admin_prefs";
const PROFILE_UPDATED_EVENT = "straysafe:profile-updated";

function formatGreetingName(rawName: string): string {
  const clean = rawName.trim();
  if (!clean) return "";
  const parts = clean.split(/\s+/);
  // Keep dual first names (e.g., "Althea Nicole" from "Althea Nicole Kabigting")
  return parts.length >= 3 ? `${parts[0]} ${parts[1]}` : clean;
}

function getStoredFirstName(): string {
  if (typeof window === "undefined") return "";
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return "";
    const parsed = JSON.parse(raw) as { fullName?: string };
    return formatGreetingName(parsed?.fullName ?? "");
  } catch {
    return "";
  }
}

interface StationOverview {
  id: string;
  name: string;
  location: string;
  foodLevel: number | null;
  waterLevel: number | null;
  batteryPercentage: number | null;
  solarVoltage: number | null;
  lastSeen: string | null;
  online: boolean | null;
}

interface AlertItem {
  id: number;
  stationId: string;
  type: string;
  message: string;
  resolved: boolean;
  createdAt: string;
}

interface TrendPoint {
  recordedAt: string;
  foodLevel: number;
  waterLevel: number;
  solarVoltage: number;
  batteryPercentage: number;
}

export default function AdminOverviewPage() {
  const [adminFirstName, setAdminFirstName] = useState("Admin");
  const [station, setStation] = useState<StationOverview | null>(null);
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [trend, setTrend] = useState<TrendPoint[]>([]);
  const [loading, setLoading] = useState(true);

  // Sync greeting name immediately when updated in Settings or another tab
  useEffect(() => {
    const applyStoredName = () => {
      const savedName = getStoredFirstName();
      if (savedName) {
        setAdminFirstName(savedName);
      }
    };

    applyStoredName();
    window.addEventListener(PROFILE_UPDATED_EVENT, applyStoredName);
    window.addEventListener("storage", applyStoredName);

    return () => {
      window.removeEventListener(PROFILE_UPDATED_EVENT, applyStoredName);
      window.removeEventListener("storage", applyStoredName);
    };
  }, []);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const [sessionRes, overviewRes, alertsRes] = await Promise.all([
          fetch(`${API_BASE}/api/auth/session`, { credentials: "include" }),
          fetch(`${API_BASE}/api/admin/overview`, { credentials: "include" }),
          fetch(`${API_BASE}/api/admin/alerts?resolved=false`, { credentials: "include" }),
        ]);

        const savedName = getStoredFirstName();
        if (savedName) {
          setAdminFirstName(savedName);
        } else if (sessionRes.ok) {
          const sessionData = await sessionRes.json();
          const fullName: string = (sessionData?.user?.name ?? "").trim();
          if (fullName) {
            setAdminFirstName(formatGreetingName(fullName));
          }
        }

        if (overviewRes.ok) {
          const stations: StationOverview[] = await overviewRes.json();
          const primary = stations[0] ?? null;
          setStation(primary);

          if (primary?.id) {
            const analyticsRes = await fetch(
              `${API_BASE}/api/stations/${primary.id}/analytics`,
              { credentials: "include" }
            );
            if (analyticsRes.ok) {
              const analyticsData = await analyticsRes.json();
              setTrend(analyticsData.trend ?? []);
            }
          }
        }

        if (alertsRes.ok) {
          const alertList: AlertItem[] = await alertsRes.json();
          setAlerts(alertList.slice(0, 4));
        }
      } catch (err) {
        console.error("Failed to load overview telemetry:", err);
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  // Campus Operation Hours: 6:00 AM - 6:00 PM PHT
  const currentHour = new Date().getHours();
  const isCampusOpen = currentHour >= 6 && currentHour < 18;

  // Live telemetry values with fallbacks if no station reading exists yet
  const foodLevel = station?.foodLevel ?? 67;
  const waterLevel = station?.waterLevel ?? 51;
  const batteryPct = station?.batteryPercentage ?? 92;
  const solarVoltage =
    station?.solarVoltage !== null && station?.solarVoltage !== undefined
      ? Number(station.solarVoltage).toFixed(1)
      : "12.6";

  // Build 7-day chart points (uses live analytics if available, otherwise sample curve from design)
  const days = ["Sun", "Mon", "Tue", "Wed", "Thur", "Fri", "Sat"];
  const chartValues =
    trend.length >= 7
      ? trend.slice(-7).map((t) => Math.max(200, t.foodLevel * 18))
      : [1220, 1120, 1480, 1360, 1510, 1240, 1620];
  const chartData = days.map((day, index) => ({
    date: new Date(Date.UTC(2025, 0, 5 + index)),
    day,
    amount: chartValues[index] ?? 0,
  }));

  return (
    <div className="space-y-6">
      {/* Greeting Header */}
      <div>
        <h1 className="text-2xl font-syne md:text-3xl font-bold text-ss-olive tracking-tight">
          Hi there,{" "}
          <span className="font-great-vibes md:text-4xl font-medium text-ss-grape">
            {adminFirstName}!
          </span>
        </h1>
        <p className="text-sm text-[#4a3219] mt-1">
          Live status from the automated Stray Safe feeding station.
        </p>
      </div>

      {/* Row 1: Campus Operation Hours & Campus Weather Risk Monitor */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Operation Hours Card */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-black/5 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-[#2b1808] font-bold text-sm">
                <Clock className="w-4 h-4 text-[#6b4f3a]" />
                <span>Campus Operation Hours:</span>
              </div>
              <p className="text-xs font-semibold text-[#8c4a1c] mt-1">
                (6:00 A.M. - 6:00 P.M.)
              </p>
            </div>
            <span
              className={`px-5 py-1.5 rounded-full text-xs font-bold tracking-wide text-white ${
                isCampusOpen ? "bg-[#3d7a56]" : "bg-[#8c4a1c]"
              }`}
            >
              {isCampusOpen ? "OPEN" : "CLOSED"}
            </span>
          </div>
          <p className="text-xs text-[#3a2618] mt-5 leading-relaxed">
            {isCampusOpen
              ? "Station is currently active and open for automated dispensing & student access."
              : "Station is in after-hours monitoring mode until 6:00 A.M."}
          </p>
        </div>

        {/* Weather Risk Monitor Card */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-black/5 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-4">
            <div className="font-bold text-sm text-[#2b1808] leading-snug">
              Campus Weather
              <br />
              Risk Monitor
            </div>
            <span className="px-4 py-2 rounded-2xl bg-[#f7e79c] text-[#3b2e08] text-xs font-semibold leading-tight">
              Clear / Fair Weather •
              <br />
              30°C
            </span>
          </div>
          <p className="text-xs text-[#3a2618] mt-5 leading-relaxed">
            Weather conditions at CvSU Imus are optimal. Feeder station operating normally.
          </p>
        </div>
      </div>

      {/* Row 2: 4 Telemetry Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Food Stock */}
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-black/5 flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <span className="text-xs font-bold uppercase tracking-wide text-[#2b1808]">
              FOOD STOCK
            </span>
            <Utensils className="w-5 h-5 text-[#6b4f3a]" />
          </div>
          <p className="text-3xl font-extrabold text-[#8c4a1c] my-3">
            {loading ? "—" : `${foodLevel}%`}
          </p>
          <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#3ec483] rounded-full transition-all"
              style={{ width: `${Math.min(100, Math.max(0, foodLevel))}%` }}
            />
          </div>
        </div>

        {/* Water Level */}
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-black/5 flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <span className="text-xs font-bold uppercase tracking-wide text-[#2b1808]">
              WATER LEVEL
            </span>
            <Droplet className="w-5 h-5 text-[#6b4f3a]" />
          </div>
          <p className="text-3xl font-extrabold text-[#8c4a1c] my-3">
            {loading ? "—" : `${waterLevel}%`}
          </p>
          <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#d4d925] rounded-full transition-all"
              style={{ width: `${Math.min(100, Math.max(0, waterLevel))}%` }}
            />
          </div>
        </div>

        {/* Battery Percentage */}
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-black/5 flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <span className="text-xs font-bold uppercase tracking-wide text-[#2b1808] leading-tight">
              BATTERY
              <br />
              PERCENTAGE
            </span>
            <BatteryCharging className="w-5 h-5 text-[#6b4f3a]" />
          </div>
          <p className="text-3xl font-extrabold text-[#8c4a1c] my-3">
            {loading ? "—" : `${batteryPct}%`}
          </p>
          <p className="text-[11px] font-medium text-[#8c4a1c]">
            {batteryPct >= 50 ? "Optimal Charge State" : "Low Battery Reserve"}
          </p>
        </div>

        {/* Solar Energy */}
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-black/5 flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <span className="text-xs font-bold uppercase tracking-wide text-[#2b1808] leading-tight">
              SOLAR
              <br />
              ENERGY
            </span>
            <Sun className="w-5 h-5 text-[#6b4f3a]" />
          </div>
          <p className="text-3xl font-extrabold text-[#8c4a1c] my-3">
            {loading ? "—" : `${solarVoltage}V`}
          </p>
          <p className="text-[11px] font-medium text-[#8c4a1c]">
            {Number(solarVoltage) >= 11 ? "Generating Power" : "Standby / Low Light"}
          </p>
        </div>
      </div>

      {/* Row 3: Weekly Food Consumption & Station Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Weekly Food Amount Consumption */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 shadow-sm border border-black/5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-bold text-sm text-[#2b1808]">
                Weekly Food Amount Consumption
              </h2>
              <p className="text-xs text-[#8c4a1c] mt-0.5">
                Estimated amount of pet food dispensed
              </p>
            </div>
            <span className="px-4 py-1.5 rounded-full bg-ss-grape text-white text-[10px] font-bold tracking-wider uppercase">
              7-DAY OVERVIEW
            </span>
          </div>

          <div className="mt-4 bg-[#fafafa] rounded-2xl p-4">
            <AreaChart
              data={chartData}
              aspectRatio="2.15 / 1"
              margin={{ top: 12, right: 16, bottom: 40, left: 52 }}
              status={loading ? "loading" : "ready"}
              loadingLabel="Loading food trend"
            >
              <Grid
                horizontal
                fadeHorizontal={false}
                stroke="#e5e7eb"
                strokeDasharray="0"
                strokeOpacity={0.7}
              />
              <Area
                dataKey="amount"
                fill="#2bb673"
                fillOpacity={0.28}
                stroke="#2bb673"
                strokeWidth={2.2}
              />
              <YAxis
                numTicks={5}
                formatValue={(value) => Math.round(value).toString()}
              />
              <XAxis
                labels={chartData.map(({ day }) => day)}
                numTicks={7}
                hoverEffect="none"
              />
              <ChartTooltip
                datePill={({ point }) => String(point.day ?? "")}
              />
            </AreaChart>
          </div>
        </div>

        {/* Station Alerts */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 shadow-sm border border-black/5">
          <div className="flex items-center gap-2.5 mb-5">
            <Bell className="w-5 h-5 text-[#4a3219]" />
            <h2 className="font-bold text-base text-[#2b1808]">Station Alerts</h2>
          </div>

          <div className="space-y-4">
            {alerts.length > 0 ? (
              alerts.map((alert) => (
                <div key={alert.id} className="flex items-start gap-2.5">
                  <span className="w-2 h-2 rounded-full bg-[#8c4a1c] mt-1.5 shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-[#8c4a1c] capitalize">
                      {alert.type.replace(/_/g, " ")}
                    </p>
                    <p className="text-xs text-[#3a2618] mt-0.5 leading-relaxed">
                      {alert.message}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <>
                <div className="flex items-start gap-2.5">
                  <span className="w-2 h-2 rounded-full bg-[#8c4a1c] mt-1.5 shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-[#8c4a1c]">Water bowl low</p>
                    <p className="text-xs text-[#3a2618] mt-0.5 leading-relaxed">
                      Current level is below 45%. Pump refill cycle queued.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="w-2 h-2 rounded-full bg-[#8c4a1c] mt-1.5 shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-[#8c4a1c]">
                      Scheduled feed executed.
                    </p>
                    <p className="text-xs text-[#3a2618] mt-0.5 leading-relaxed">
                      Dispensed 150g portion at 12:00 PM.
                    </p>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Row 4: Admin Live Camera Feed */}
      <AdminCameraFeed
        stationId={station?.id ?? "station-01"}
        refreshIntervalMs={2000}
      />
    </div>
  );
}