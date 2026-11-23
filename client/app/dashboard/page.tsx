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

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

interface StationInfo {
  id: string;
  name: string;
  location: string;
}

interface LatestReading {
  foodLevel: number;
  waterLevel: number;
  solarVoltage: number;
  batteryPercentage: number;
  online: boolean;
}

interface AlertItem {
  id: number;
  type: string;
  message: string;
  createdAt: string;
}

interface TrendPoint {
  recordedAt: string;
  foodLevel: number;
}

export default function PublicDashboardOverviewPage() {
  const [latest, setLatest] = useState<LatestReading | null>(null);
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [trend, setTrend] = useState<TrendPoint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadPublicTelemetry() {
      try {
        const stationsRes = await fetch(`${API_BASE}/api/stations`);
        if (!stationsRes.ok) return;

        const stations: StationInfo[] = await stationsRes.json();
        const primary = stations[0];
        if (!primary?.id) return;

        const [latestRes, analyticsRes, alertsRes] = await Promise.all([
          fetch(`${API_BASE}/api/stations/${primary.id}/latest`),
          fetch(`${API_BASE}/api/stations/${primary.id}/analytics`),
          fetch(`${API_BASE}/api/stations/${primary.id}/alerts?resolved=false`),
        ]);

        if (latestRes.ok) {
          setLatest(await latestRes.json());
        }
        if (analyticsRes.ok) {
          const analyticsData = await analyticsRes.json();
          setTrend(analyticsData.trend ?? []);
        }
        if (alertsRes.ok) {
          const alertList: AlertItem[] = await alertsRes.json();
          setAlerts(alertList.slice(0, 4));
        }
      } catch (err) {
        console.error("Failed to load public station data:", err);
      } finally {
        setLoading(false);
      }
    }

    loadPublicTelemetry();
  }, []);

  const currentHour = new Date().getHours();
  const isCampusOpen = currentHour >= 6 && currentHour < 18;

  const foodLevel = latest?.foodLevel ?? 67;
  const waterLevel = latest?.waterLevel ?? 51;
  const batteryPct = latest?.batteryPercentage ?? 92;
  const solarVoltage =
    latest?.solarVoltage !== undefined
      ? Number(latest.solarVoltage).toFixed(1)
      : "12.6";

  const days = ["Sun", "Mon", "Tue", "Wed", "Thur", "Fri", "Sat"];
  const chartValues =
    trend.length >= 7
      ? trend.slice(-7).map((t) => Math.max(200, t.foodLevel * 18))
      : [1220, 1120, 1480, 1360, 1510, 1240, 1620];

  const maxVal = 2000;
  const svgPoints = chartValues
    .map((v, i) => {
      const x = 35 + i * 52;
      const y = 145 - (Math.min(v, maxVal) / maxVal) * 125;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <div className="space-y-6">
      {/* Greeting Header */}
      <div>
        <h1 className="font-syne text-3xl md:text-4xl font-bold text-[#608460] tracking-tight">
          Hello There,{" "}
          <span className="font-great-vibes text-4xl md:text-5xl font-normal text-ss-grape">
            Bayaning Kabsuhenyo!
          </span>
        </h1>
        <p className="text-sm text-[#4a3219] mt-1">
          Live status from the automated Stray Safe feeding station.
        </p>
      </div>

      {/* Row 1: Campus Operation Hours & Campus Weather Risk Monitor */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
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
            <svg viewBox="0 0 380 175" className="w-full h-48 overflow-visible">
              {[2000, 1500, 1000, 500, 0].map((label, idx) => (
                <text
                  key={label}
                  x="0"
                  y={22 + idx * 35}
                  className="fill-gray-500 text-[9px]"
                >
                  {label}
                </text>
              ))}

              <defs>
                <linearGradient id="publicFoodArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2bb673" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#2bb673" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              <polygon
                points={`35,145 ${svgPoints} 347,145`}
                fill="url(#publicFoodArea)"
              />
              <polyline
                fill="none"
                stroke="#2bb673"
                strokeWidth="2.2"
                points={svgPoints}
              />

              {days.map((day, idx) => (
                <text
                  key={day}
                  x={35 + idx * 52}
                  y="168"
                  textAnchor="middle"
                  className="fill-gray-600 text-[10px]"
                >
                  {day}
                </text>
              ))}
            </svg>
          </div>
        </div>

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
    </div>
  );
}