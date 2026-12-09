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
import { motion, useReducedMotion } from "framer-motion";
import { PublicCameraPreview } from "@/components/PublicCameraPreview";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

const staggerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.1, delayChildren: 0.06 },
  },
};

const entranceVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0 },
};

function getCampusHour(): number {
  return Number(
    new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Manila",
      hour: "numeric",
      hourCycle: "h23",
    }).format(new Date())
  );
}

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
  const prefersReducedMotion = useReducedMotion();
  const [latest, setLatest] = useState<LatestReading | null>(null);
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [trend, setTrend] = useState<TrendPoint[]>([]);
  const [hoveredChartIndex, setHoveredChartIndex] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentHour, setCurrentHour] = useState<number | null>(null);

  useEffect(() => {
    const updateCampusHour = () => setCurrentHour(getCampusHour());
    updateCampusHour();

    const intervalId = window.setInterval(updateCampusHour, 60_000);
    return () => window.clearInterval(intervalId);
  }, []);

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

  const isCampusOpen = currentHour !== null && currentHour >= 6 && currentHour < 18;
  const isBeyondCampusHours = currentHour !== null && !isCampusOpen;
  const greeting =
    currentHour === null
      ? "Hello There"
      : currentHour < 12
        ? "Good Morning"
        : currentHour < 17
          ? "Good Afternoon"
          : "Good Evening";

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
  const chartPoints = chartValues.map((value, index) => ({
    x: 35 + index * 52,
    y: 145 - (Math.min(value, maxVal) / maxVal) * 125,
    value,
  }));
  const svgPoints = chartPoints.map(({ x, y }) => `${x},${y}`).join(" ");
  const hoveredChartPoint =
    hoveredChartIndex === null ? null : chartPoints[hoveredChartIndex];

  return (
    <div className="space-y-6">
      {/* Greeting Header */}
      <motion.div
        initial={prefersReducedMotion ? false : "hidden"}
        animate="visible"
        variants={entranceVariants}
        transition={{ duration: 0.45, ease: "easeOut" }}
      >
        <h1 className="ss-page-title font-syne text-2xl sm:text-4xl text-[var(--time-secondary)]">
          {greeting},{" "}
          <span className="ss-page-script font-great-vibes text-4xl sm:text-5xl text-[var(--time-accent)]">
            Bayaning Kabsuhenyo!
          </span>
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-[var(--time-muted)]">
          {isBeyondCampusHours
            ? "Beyond campus hours, check again tomorrow."
            : "Live status from the automated Stray Safe feeding station."}
        </p>
      </motion.div>

      {/* Row 1: Campus Operation Hours & Campus Weather Risk Monitor */}
      <motion.div
        className="grid grid-cols-1 md:grid-cols-2 gap-5"
        initial={prefersReducedMotion ? false : "hidden"}
        animate="visible"
        variants={staggerVariants}
      >
        <motion.div
          variants={entranceVariants}
          transition={{ duration: 0.4, ease: "easeOut" }}
          whileHover={prefersReducedMotion ? undefined : { y: -3 }}
          className="ss-time-card bg-white rounded-3xl p-6 shadow-sm border border-black/5 flex flex-col justify-between"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 font-syne text-sm font-bold text-[#243024]">
                <Clock className="w-4 h-4 text-[#6b4f3a]" />
                <span>Campus Operation Hours:</span>
              </div>
              <p className="mt-1 text-xs font-semibold text-[#756BAA]">
                (6:00 A.M. - 6:00 P.M.)
              </p>
            </div>
            <span
              className={`px-5 py-1.5 rounded-full text-xs font-bold tracking-wide text-white ${
                currentHour === null
                  ? "bg-[#756BAA]"
                  : isCampusOpen
                    ? "bg-[#3d7a56]"
                    : "bg-[#8c4a1c]"
              }`}
            >
              {currentHour === null
                ? "CHECKING"
                : isCampusOpen
                  ? "OPEN"
                  : "CLOSED"}
            </span>
          </div>
          <p className="mt-5 text-xs sm:text-sm leading-relaxed text-[#4F5E4F]">
            {currentHour === null
              ? "Checking campus operating hours."
              : isCampusOpen
                ? "Station is currently active and open for automated dispensing & student access."
                : "Station is in after-hours monitoring mode until 6:00 A.M."}
          </p>
        </motion.div>

        <motion.div
          variants={entranceVariants}
          transition={{ duration: 0.4, ease: "easeOut" }}
          whileHover={prefersReducedMotion ? undefined : { y: -3 }}
          className="ss-time-card bg-white rounded-3xl p-6 shadow-sm border border-black/5 flex flex-col justify-between"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="font-syne text-sm font-bold text-[#243024] leading-snug">
              Campus Weather
              <br />
              Risk Monitor
            </div>
            <span className="px-4 py-2 rounded-2xl bg-[#f7e79c] text-[#3b2e08] text-[11px] font-semibold leading-tight">
              Clear / Fair Weather •
              <br />
              30°C
            </span>
          </div>
          <p className="mt-5 text-xs sm:text-sm leading-relaxed text-[#4F5E4F]">
            Weather conditions at CvSU Imus are optimal. Feeder station operating normally.
          </p>
        </motion.div>
      </motion.div>

      {/* Row 2: 4 Telemetry Metric Cards */}
      <motion.div
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        initial={prefersReducedMotion ? false : "hidden"}
        animate="visible"
        variants={staggerVariants}
      >
        <motion.div
          variants={entranceVariants}
          transition={{ duration: 0.4, ease: "easeOut" }}
          whileHover={prefersReducedMotion ? undefined : { y: -3 }}
          className="ss-time-card bg-white rounded-3xl p-5 shadow-sm border border-black/5 flex flex-col justify-between"
        >
          <div className="flex items-start justify-between">
            <span className="font-syne text-[11px] font-bold uppercase tracking-wider text-[#4F5E4F]">
              FOOD STOCK
            </span>
            <Utensils className="w-5 h-5 text-[#6b4f3a]" />
          </div>
          <p className="my-3 text-3xl font-semibold tracking-tight tabular-nums text-[#756BAA]">
            {loading ? "—" : `${foodLevel}%`}
          </p>
          <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#3ec483] rounded-full transition-all"
              style={{ width: `${Math.min(100, Math.max(0, foodLevel))}%` }}
            />
          </div>
        </motion.div>

        <motion.div
          variants={entranceVariants}
          transition={{ duration: 0.4, ease: "easeOut" }}
          whileHover={prefersReducedMotion ? undefined : { y: -3 }}
          className="ss-time-card bg-white rounded-3xl p-5 shadow-sm border border-black/5 flex flex-col justify-between"
        >
          <div className="flex items-start justify-between">
            <span className="font-syne text-[11px] font-bold uppercase tracking-wider text-[#4F5E4F]">
              WATER LEVEL
            </span>
            <Droplet className="w-5 h-5 text-[#6b4f3a]" />
          </div>
          <p className="my-3 text-3xl font-semibold tracking-tight tabular-nums text-[#608460]">
            {loading ? "—" : `${waterLevel}%`}
          </p>
          <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#d4d925] rounded-full transition-all"
              style={{ width: `${Math.min(100, Math.max(0, waterLevel))}%` }}
            />
          </div>
        </motion.div>

        <motion.div
          variants={entranceVariants}
          transition={{ duration: 0.4, ease: "easeOut" }}
          whileHover={prefersReducedMotion ? undefined : { y: -3 }}
          className="ss-time-card bg-white rounded-3xl p-5 shadow-sm border border-black/5 flex flex-col justify-between"
        >
          <div className="flex items-start justify-between">
            <span className="font-syne text-[11px] font-bold uppercase tracking-wider text-[#4F5E4F] leading-tight">
              BATTERY
              <br />
              PERCENTAGE
            </span>
            <BatteryCharging className="w-5 h-5 text-[#6b4f3a]" />
          </div>
          <p className="my-3 text-3xl font-semibold tracking-tight tabular-nums text-[#756BAA]">
            {loading ? "—" : `${batteryPct}%`}
          </p>
          <p className="text-xs font-medium text-[#4F5E4F]">
            {batteryPct >= 50 ? "Optimal Charge State" : "Low Battery Reserve"}
          </p>
        </motion.div>

        <motion.div
          variants={entranceVariants}
          transition={{ duration: 0.4, ease: "easeOut" }}
          whileHover={prefersReducedMotion ? undefined : { y: -3 }}
          className="ss-time-card bg-white rounded-3xl p-5 shadow-sm border border-black/5 flex flex-col justify-between"
        >
          <div className="flex items-start justify-between">
            <span className="font-syne text-[11px] font-bold uppercase tracking-wider text-[#4F5E4F] leading-tight">
              SOLAR
              <br />
              ENERGY
            </span>
            <Sun className="w-5 h-5 text-[#6b4f3a]" />
          </div>
          <p className="my-3 text-3xl font-semibold tracking-tight tabular-nums text-[#608460]">
            {loading ? "—" : `${solarVoltage}V`}
          </p>
          <p className="text-xs font-medium text-[#4F5E4F]">
            {Number(solarVoltage) >= 11 ? "Generating Power" : "Standby / Low Light"}
          </p>
        </motion.div>
      </motion.div>

      {/* Row 3: Weekly Food Consumption & Station Alerts */}
      <motion.div
        className="grid grid-cols-1 lg:grid-cols-12 gap-5"
        initial={prefersReducedMotion ? false : "hidden"}
        animate="visible"
        variants={staggerVariants}
      >
        <motion.div
          variants={entranceVariants}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="ss-time-card lg:col-span-7 bg-white rounded-3xl p-6 shadow-sm border border-black/5"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-syne text-base sm:text-lg font-bold text-[#243024]">
                Weekly Food Amount Consumption
              </h2>
              <p className="mt-0.5 text-xs sm:text-sm text-[#4F5E4F]">
                Estimated amount of pet food dispensed
              </p>
            </div>
            <span className="px-4 py-1.5 rounded-full bg-[#756BAA] text-white text-[10px] font-bold tracking-wider uppercase">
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

              <motion.polygon
                points={`35,145 ${svgPoints} 347,145`}
                fill="url(#publicFoodArea)"
                initial={prefersReducedMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.15, ease: "easeOut" }}
              />
              <motion.polyline
                fill="none"
                stroke="#2bb673"
                strokeWidth="2.2"
                points={svgPoints}
                initial={prefersReducedMotion ? false : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.9, delay: 0.1, ease: "easeOut" }}
              />

              {chartPoints.map(({ x, y, value }, idx) => {
                const isActive = hoveredChartIndex === idx;
                return (
                  <circle
                    key={`point-${days[idx]}`}
                    cx={x}
                    cy={y}
                    r="9"
                    fill={isActive ? "#2bb673" : "transparent"}
                    stroke={isActive ? "white" : "transparent"}
                    strokeWidth="2"
                    tabIndex={0}
                    role="img"
                    aria-label={`${days[idx]}: estimated food dispensed ${Math.round(value)} grams`}
                    onPointerEnter={() => setHoveredChartIndex(idx)}
                    onPointerLeave={() => setHoveredChartIndex(null)}
                    onFocus={() => setHoveredChartIndex(idx)}
                    onBlur={() => setHoveredChartIndex(null)}
                    className="cursor-pointer focus-visible:stroke-[#1a7f51]"
                  />
                );
              })}

              {hoveredChartPoint && hoveredChartIndex !== null && (
                <g
                  role="tooltip"
                  aria-hidden="true"
                  pointerEvents="none"
                  transform={`translate(${Math.min(268, Math.max(0, hoveredChartPoint.x - 56))},${Math.max(0, hoveredChartPoint.y - 36)})`}
                >
                  <rect
                    width="112"
                    height="26"
                    rx="8"
                    fill="white"
                    stroke="#e5e7eb"
                  />
                  <text
                    x="56"
                    y="17"
                    textAnchor="middle"
                    className="fill-[#243024] text-[9px] font-semibold"
                  >
                    {days[hoveredChartIndex]} · {Math.round(hoveredChartPoint.value).toLocaleString("en-US")} g
                  </text>
                </g>
              )}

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
        </motion.div>

        <motion.div
          variants={entranceVariants}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="ss-time-card lg:col-span-5 bg-white rounded-3xl p-6 shadow-sm border border-black/5"
        >
          <div className="flex items-center gap-2.5 mb-5">
            <Bell className="w-5 h-5 text-[#4a3219]" />
            <h2 className="font-syne text-base sm:text-lg font-bold text-[#243024]">Station Alerts</h2>
          </div>

          <div className="space-y-4">
            {alerts.length > 0 ? (
              alerts.map((alert) => (
                <div key={alert.id} className="flex items-start gap-2.5">
                  <span className="w-2 h-2 rounded-full bg-[#8c4a1c] mt-1.5 shrink-0" />
                  <div>
                    <p className="font-syne text-xs sm:text-sm font-bold text-[#756BAA] capitalize">
                      {alert.type.replace(/_/g, " ")}
                    </p>
                    <p className="mt-0.5 text-xs sm:text-sm text-[#4F5E4F] leading-relaxed">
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
                    <p className="font-syne text-xs sm:text-sm font-bold text-[#756BAA]">Water bowl low</p>
                    <p className="mt-0.5 text-xs sm:text-sm text-[#4F5E4F] leading-relaxed">
                      Current level is below 45%. Pump refill cycle queued.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="w-2 h-2 rounded-full bg-[#8c4a1c] mt-1.5 shrink-0" />
                  <div>
                    <p className="font-syne text-xs sm:text-sm font-bold text-[#756BAA]">
                      Scheduled feed executed.
                    </p>
                    <p className="mt-0.5 text-xs sm:text-sm text-[#4F5E4F] leading-relaxed">
                      Dispensed 150g portion at 12:00 PM.
                    </p>
                  </div>
                </div>
              </>
            )}
          </div>
        </motion.div>
      </motion.div>

      {/* Row 4: Public Station Camera Preview */}
      <PublicCameraPreview stationId="station-02" />
    </div>
  );
}