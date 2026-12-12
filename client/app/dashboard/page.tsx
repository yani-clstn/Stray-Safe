"use client";

import { getApiBase } from "@/lib/apiBase";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
const API_BASE = getApiBase("");
const POLL_INTERVAL_MS = 15_000;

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

function formatLastSeen(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return null;
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Manila",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(parsed);
}

function getManilaDateKey(raw: string): string | null {
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return null;
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(parsed);
}

function getManilaWeekday(raw: string): string {
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Manila",
    weekday: "short",
  }).format(parsed);
}

interface StationInfo {
  id: string;
  name: string;
  location: string;
}

interface LatestReading {
  foodLevel: number | null;
  waterLevel: number | null;
  solarVoltage: number | null;
  batteryPercentage: number | null;
  recordedAt: string | null;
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

interface DailyConsumptionPoint {
  day?: string;
  date?: string;
  grams: number;
}

export default function PublicDashboardOverviewPage() {
  const prefersReducedMotion = useReducedMotion();
  const [primaryStationId, setPrimaryStationId] = useState<string | null>(null);
  const [latest, setLatest] = useState<LatestReading | null>(null);
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [trend, setTrend] = useState<TrendPoint[]>([]);
  const [dailyConsumption, setDailyConsumption] = useState<DailyConsumptionPoint[]>([]);
  const [hoveredChartIndex, setHoveredChartIndex] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [fetchFailed, setFetchFailed] = useState(false);
  const [currentHour, setCurrentHour] = useState<number | null>(null);
  const stationIdRef = useRef<string | null>(null);

  useEffect(() => {
    const updateCampusHour = () => setCurrentHour(getCampusHour());
    updateCampusHour();

    const intervalId = window.setInterval(updateCampusHour, 60_000);
    return () => window.clearInterval(intervalId);
  }, []);

  const loadPublicTelemetry = useCallback(async (isCancelled?: () => boolean) => {
    try {
      let stationId = stationIdRef.current;
      if (!stationId) {
        const stationsRes = await fetch(`${API_BASE}/api/stations`, {
          cache: "no-store",
        });
        if (!stationsRes.ok) {
          if (!isCancelled?.()) {
            setLatest(null);
            setAlerts([]);
            setTrend([]);
            setDailyConsumption([]);
            setFetchFailed(true);
          }
          return;
        }

        const stations: StationInfo[] = await stationsRes.json();
        const primary =
          stations.find((station) => station.id === "station-01") ?? stations[0];
        if (!primary?.id) {
          if (!isCancelled?.()) {
            setLatest(null);
            setAlerts([]);
            setTrend([]);
            setDailyConsumption([]);
            setFetchFailed(false);
          }
          return;
        }

        stationId = primary.id;
        stationIdRef.current = stationId;
        if (!isCancelled?.()) {
          setPrimaryStationId(stationId);
        }
      }

      const [latestRes, analyticsRes, alertsRes] = await Promise.all([
        fetch(`${API_BASE}/api/stations/${stationId}/latest`, { cache: "no-store" }),
        fetch(`${API_BASE}/api/stations/${stationId}/analytics`, { cache: "no-store" }),
        fetch(`${API_BASE}/api/stations/${stationId}/alerts?resolved=false`, {
          cache: "no-store",
        }),
      ]);

      if (isCancelled?.()) return;

      if (latestRes.ok) {
        setLatest(await latestRes.json());
      } else if (latestRes.status === 404) {
        setLatest(null);
      }

      if (analyticsRes.ok) {
        const analyticsData = await analyticsRes.json();
        setTrend(Array.isArray(analyticsData.trend) ? analyticsData.trend : []);
        const rawDaily =
          analyticsData.dailyConsumption ?? analyticsData.feedingDaily ?? [];
        setDailyConsumption(Array.isArray(rawDaily) ? rawDaily : []);
      }

      if (alertsRes.ok) {
        const alertList: AlertItem[] = await alertsRes.json();
        setAlerts(Array.isArray(alertList) ? alertList.slice(0, 4) : []);
      }

      setFetchFailed(!latestRes.ok && latestRes.status !== 404);
    } catch (err) {
      console.warn("Failed to load public station data:", err);
      if (!isCancelled?.()) {
        setFetchFailed(true);
      }
    } finally {
      if (!isCancelled?.()) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    const isCancelled = () => cancelled;

    void loadPublicTelemetry(isCancelled);

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void loadPublicTelemetry(isCancelled);
      }
    }, POLL_INTERVAL_MS);

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void loadPublicTelemetry(isCancelled);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [loadPublicTelemetry]);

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

  const isStationOnline = Boolean(latest?.online) && !fetchFailed;
  const lastUpdatedLabel = formatLastSeen(latest?.recordedAt);

  const foodLevel =
    typeof latest?.foodLevel === "number" ? latest.foodLevel : null;
  const waterLevel =
    typeof latest?.waterLevel === "number" ? latest.waterLevel : null;
  const batteryPct =
    typeof latest?.batteryPercentage === "number"
      ? latest.batteryPercentage
      : null;
  const solarVoltageNum =
    isStationOnline &&
    latest?.solarVoltage !== null &&
    latest?.solarVoltage !== undefined &&
    Number.isFinite(Number(latest.solarVoltage))
      ? Number(latest.solarVoltage)
      : null;
  const solarVoltage =
    solarVoltageNum !== null ? solarVoltageNum.toFixed(1) : null;

  const chartSeries = useMemo(() => {
    if (dailyConsumption.length > 0) {
      const items = dailyConsumption.slice(-7).map((entry) => ({
        label: entry.day ?? (entry.date ? getManilaWeekday(entry.date) : ""),
        value: Math.max(0, Number(entry.grams) || 0),
      }));
      const rawMax = Math.max(...items.map((item) => item.value), 100);
      const maxVal = Math.ceil(rawMax / 500) * 500;
      return {
        mode: "grams" as const,
        unit: "g",
        subtitle: "Estimated amount of pet food dispensed",
        items,
        maxVal,
      };
    }

    const grouped = new Map<string, { label: string; sum: number; count: number }>();
    for (const point of trend) {
      const dateKey = getManilaDateKey(point.recordedAt);
      if (!dateKey || !Number.isFinite(point.foodLevel)) continue;
      const existing = grouped.get(dateKey);
      if (existing) {
        existing.sum += point.foodLevel;
        existing.count += 1;
      } else {
        grouped.set(dateKey, {
          label: getManilaWeekday(point.recordedAt) || dateKey.slice(5),
          sum: point.foodLevel,
          count: 1,
        });
      }
    }

    if (grouped.size < 2) {
      return null;
    }

    const items = Array.from(grouped.values())
      .slice(-7)
      .map((entry) => ({
        label: entry.label,
        value: Math.round(entry.sum / entry.count),
      }));

    return {
      mode: "percent" as const,
      unit: "%",
      subtitle: "Average daily hopper level across recorded days",
      items,
      maxVal: 100,
    };
  }, [dailyConsumption, trend]);

  const chartPoints = useMemo(() => {
    if (!chartSeries || chartSeries.items.length === 0) return [];
    const count = chartSeries.items.length;
    return chartSeries.items.map((item, index) => ({
      x: count === 1 ? 191 : 35 + (index * 312) / (count - 1),
      y: 145 - (Math.min(item.value, chartSeries.maxVal) / chartSeries.maxVal) * 125,
      value: item.value,
      label: item.label,
    }));
  }, [chartSeries]);

  const svgPoints = chartPoints.map(({ x, y }) => `${x},${y}`).join(" ");
  const hoveredChartPoint =
    hoveredChartIndex === null ? null : chartPoints[hoveredChartIndex];
  const yAxisTicks = chartSeries
    ? [1, 0.75, 0.5, 0.25, 0].map((ratio) => Math.round(chartSeries.maxVal * ratio))
    : [];

  return (
    <div className="space-y-6">
      {/* Greeting Header */}
      <motion.div
        initial={prefersReducedMotion ? false : "hidden"}
        animate="visible"
        variants={entranceVariants}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between"
      >
        <div>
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
        </div>

        <div className="inline-flex items-center gap-2 self-start rounded-full border border-black/5 bg-white/90 px-3.5 py-1.5 text-xs shadow-2xs sm:self-auto">
          <span
            className={`h-2 w-2 rounded-full ${
              loading
                ? "bg-[#756BAA] animate-pulse"
                : isStationOnline
                  ? "bg-[#3d7a56] animate-pulse"
                  : "bg-[#8c4a1c]"
            }`}
          />
          <span
            className={`font-bold ${
              loading
                ? "text-[#756BAA]"
                : isStationOnline
                  ? "text-[#3d7a56]"
                  : "text-[#8c4a1c]"
            }`}
          >
            {loading ? "Connecting..." : isStationOnline ? "Online" : "Offline"}
          </span>
          <span className="text-[#4F5E4F]">
            {loading
              ? ""
              : lastUpdatedLabel
                ? `· Updated ${lastUpdatedLabel}`
                : "· No readings yet"}
          </span>
        </div>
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
          <p
            className={`my-3 text-3xl font-semibold tracking-tight tabular-nums ${
              foodLevel !== null ? "text-[#756BAA]" : "text-[#4F5E4F]/70"
            }`}
          >
            {loading || foodLevel === null ? "—" : `${foodLevel}%`}
          </p>
          <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                foodLevel !== null ? "bg-[#3ec483]" : "bg-gray-300"
              }`}
              style={{ width: `${foodLevel !== null ? Math.min(100, Math.max(0, foodLevel)) : 0}%` }}
            />
          </div>
          {!loading && foodLevel === null && (
            <p className="mt-2 text-xs font-medium text-[#4F5E4F]/75">
              {latest && !isStationOnline ? "Offline" : "No data"}
            </p>
          )}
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
          <p
            className={`my-3 text-3xl font-semibold tracking-tight tabular-nums ${
              waterLevel !== null ? "text-[#608460]" : "text-[#4F5E4F]/70"
            }`}
          >
            {loading || waterLevel === null ? "—" : `${waterLevel}%`}
          </p>
          <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                waterLevel !== null ? "bg-[#d4d925]" : "bg-gray-300"
              }`}
              style={{ width: `${waterLevel !== null ? Math.min(100, Math.max(0, waterLevel)) : 0}%` }}
            />
          </div>
          {!loading && waterLevel === null && (
            <p className="mt-2 text-xs font-medium text-[#4F5E4F]/75">
              {latest && !isStationOnline ? "Offline" : "No data"}
            </p>
          )}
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
          <p
            className={`my-3 text-3xl font-semibold tracking-tight tabular-nums ${
              batteryPct !== null ? "text-[#756BAA]" : "text-[#4F5E4F]/70"
            }`}
          >
            {loading || batteryPct === null ? "—" : `${batteryPct}%`}
          </p>
          <p className="text-xs font-medium text-[#4F5E4F]">
            {loading
              ? "Checking status..."
              : batteryPct === null
                ? latest && !isStationOnline
                  ? "Offline"
                  : "No data"
                : batteryPct >= 50
                  ? "Optimal Charge State"
                  : "Low Battery Reserve"}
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
          <p
            className={`my-3 text-3xl font-semibold tracking-tight tabular-nums ${
              solarVoltage !== null ? "text-[#608460]" : "text-[#4F5E4F]/70"
            }`}
          >
            {loading || solarVoltage === null ? "—" : `${solarVoltage}V`}
          </p>
          <p className="text-xs font-medium text-[#4F5E4F]">
            {loading
              ? "Checking status..."
              : solarVoltageNum === null
                ? latest && !isStationOnline
                  ? "Offline"
                  : "No data"
                : solarVoltageNum >= 11
                  ? "Generating Power"
                  : "Standby / Low Light"}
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
                {chartSeries
                  ? chartSeries.subtitle
                  : "Estimated amount of pet food dispensed"}
              </p>
            </div>
            <span className="px-4 py-1.5 rounded-full bg-[#756BAA] text-white text-[10px] font-bold tracking-wider uppercase">
              7-DAY OVERVIEW
            </span>
          </div>

          <div className="mt-4 bg-[#fafafa] rounded-2xl p-4">
            {!chartSeries ? (
              <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-gray-200 px-4 text-center text-xs sm:text-sm text-[#4F5E4F]">
                {loading ? "Loading telemetry history..." : "Not enough telemetry history yet"}
              </div>
            ) : (
              <svg viewBox="0 0 380 175" className="w-full h-48 overflow-visible">
                {yAxisTicks.map((label, idx) => (
                  <text
                    key={`${label}-${idx}`}
                    x="0"
                    y={22 + idx * 35}
                    className="fill-gray-500 text-[9px]"
                  >
                    {label}
                    {chartSeries.unit === "%" ? "%" : ""}
                  </text>
                ))}

                <defs>
                  <linearGradient id="publicFoodArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2bb673" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#2bb673" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                <motion.polygon
                  points={`${chartPoints[0]?.x ?? 35},145 ${svgPoints} ${chartPoints[chartPoints.length - 1]?.x ?? 347},145`}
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

                {chartPoints.map(({ x, y, value, label }, idx) => {
                  const isActive = hoveredChartIndex === idx;
                  return (
                    <circle
                      key={`point-${label}-${idx}`}
                      cx={x}
                      cy={y}
                      r="9"
                      fill={isActive ? "#2bb673" : "transparent"}
                      stroke={isActive ? "white" : "transparent"}
                      strokeWidth="2"
                      tabIndex={0}
                      role="img"
                      aria-label={`${label}: ${Math.round(value)} ${chartSeries.unit === "%" ? "percent" : "grams"}`}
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
                      {hoveredChartPoint.label} · {Math.round(hoveredChartPoint.value).toLocaleString("en-US")} {chartSeries.unit}
                    </text>
                  </g>
                )}

                {chartPoints.map(({ x, label }, idx) => (
                  <text
                    key={`${label}-${idx}`}
                    x={x}
                    y="168"
                    textAnchor="middle"
                    className="fill-gray-600 text-[10px]"
                  >
                    {label}
                  </text>
                ))}
              </svg>
            )}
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
            {loading ? (
              <p className="text-xs sm:text-sm text-[#4F5E4F]">Checking station alerts...</p>
            ) : alerts.length > 0 ? (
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
              <div className="rounded-2xl border border-dashed border-gray-200 bg-[#fafafa] px-4 py-6 text-center">
                <p className="text-xs sm:text-sm font-medium text-[#4F5E4F]">
                  {isStationOnline
                    ? "No active alerts — station operating normally"
                    : "No active alerts"}
                </p>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>

      {/* Row 4: Public Station Camera Preview */}
      <PublicCameraPreview stationId={primaryStationId ?? "station-01"} />
    </div>
  );
}