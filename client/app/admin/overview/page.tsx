"use client";

import { getApiBase } from "@/lib/apiBase";
import React, { useEffect, useMemo, useState } from "react";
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

const API_BASE = getApiBase();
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

interface DailyConsumption {
  date: string;
  grams: number;
}

type WeatherState =
  | { status: "loading" }
  | { status: "unavailable"; message: string }
  | { status: "ready"; temperature: number; description: string };

function isDailyConsumption(value: unknown): value is DailyConsumption[] {
  return (
    Array.isArray(value) &&
    value.every(
      (item) =>
        typeof item === "object" &&
        item !== null &&
        "date" in item &&
        typeof item.date === "string" &&
        "grams" in item &&
        typeof item.grams === "number" &&
        Number.isFinite(item.grams),
    )
  );
}

export default function AdminOverviewPage() {
  const [adminFirstName, setAdminFirstName] = useState("Admin");
  const [station, setStation] = useState<StationOverview | null>(null);
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [dailyConsumption, setDailyConsumption] = useState<DailyConsumption[]>([]);
  const [loading, setLoading] = useState(true);
  const [dashboardError, setDashboardError] = useState<string | null>(null);
  const [alertsError, setAlertsError] = useState<string | null>(null);
  const [feedingError, setFeedingError] = useState<string | null>(null);
  const [weather, setWeather] = useState<WeatherState>({ status: "loading" });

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
    let active = true;
    let inFlight = false;
    const controller = new AbortController();

    async function loadDashboard() {
      if (inFlight) return;
      inFlight = true;

      try {
        const [sessionRes, overviewRes, alertsRes] = await Promise.all([
          fetch(`${API_BASE}/api/auth/session`, {
            credentials: "include",
            cache: "no-store",
            signal: controller.signal,
          }),
          fetch(`${API_BASE}/api/admin/overview`, {
            credentials: "include",
            cache: "no-store",
            signal: controller.signal,
          }),
          fetch(`${API_BASE}/api/admin/alerts?resolved=false`, {
            credentials: "include",
            cache: "no-store",
            signal: controller.signal,
          }),
        ]);
        if (!active) return;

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
          setDashboardError(null);

          if (primary?.id) {
            try {
              const feedingRes = await fetch(
                `${API_BASE}/api/admin/stations/${encodeURIComponent(primary.id)}/feeding-summary`,
                {
                  credentials: "include",
                  cache: "no-store",
                  signal: controller.signal,
                },
              );
              if (!feedingRes.ok) {
                throw new Error(`Food history request failed (${feedingRes.status}).`);
              }
              const summary: unknown = await feedingRes.json();
              if (!isDailyConsumption(summary)) {
                throw new Error("Food history response had an invalid format.");
              }
              if (active) {
                setDailyConsumption(summary);
                setFeedingError(null);
              }
            } catch (error) {
              if (!active || controller.signal.aborted) return;
              console.error("Failed to load food history:", error);
              setFeedingError(
                error instanceof Error ? error.message : "Could not load food history.",
              );
            }
          } else {
            setDailyConsumption([]);
            setFeedingError(null);
          }
        } else {
          setDashboardError(`Station data request failed (${overviewRes.status}).`);
        }

        if (alertsRes.ok) {
          const alertList: AlertItem[] = await alertsRes.json();
          setAlerts(alertList.slice(0, 4));
          setAlertsError(null);
        } else {
          setAlertsError(`Alerts request failed (${alertsRes.status}).`);
        }
      } catch (err) {
        if (!active || controller.signal.aborted) return;
        console.error("Failed to load admin overview:", err);
        setDashboardError(
          err instanceof Error ? err.message : "Could not load live dashboard data.",
        );
        setAlertsError("Could not load active alerts.");
        setFeedingError("Could not load food history.");
      } finally {
        inFlight = false;
        if (active) setLoading(false);
      }
    }

    void loadDashboard();
    const refreshTimer = window.setInterval(() => void loadDashboard(), 30_000);
    return () => {
      active = false;
      controller.abort();
      window.clearInterval(refreshTimer);
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const apiKey = process.env.NEXT_PUBLIC_WEATHER_API_KEY?.trim();

    async function loadWeather() {
      if (!apiKey) {
        setWeather({ status: "unavailable", message: "Weather API key is not configured." });
        return;
      }

      try {
        const response = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?lat=14.4297&lon=120.9367&units=metric&appid=${apiKey}`,
          { signal: controller.signal, cache: "no-store" },
        );
        if (!response.ok) {
          throw new Error(`Weather request failed (${response.status}).`);
        }

        const data = await response.json();
        const temperature = data?.main?.temp;
        const description =
          data?.weather?.[0]?.description ?? data?.weather?.[0]?.main;
        if (typeof temperature !== "number" || typeof description !== "string") {
          throw new Error("Weather response had an invalid format.");
        }
        setWeather({ status: "ready", temperature: Math.round(temperature), description });
      } catch (error) {
        if (controller.signal.aborted) return;
        console.warn("Failed to load campus weather:", error);
        setWeather({ status: "unavailable", message: "Current weather is unavailable." });
      }
    }

    void loadWeather();
    return () => controller.abort();
  }, []);

  const currentHour = Number(
    new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Manila",
      hour: "numeric",
      hourCycle: "h23",
    }).format(new Date()),
  );
  const isCampusOpen = currentHour >= 6 && currentHour < 18;

  const foodLevel = station?.foodLevel ?? null;
  const waterLevel = station?.waterLevel ?? null;
  const batteryPct = station?.batteryPercentage ?? null;
  const solarVoltage = station?.solarVoltage == null
    ? null
    : Number(station.solarVoltage).toFixed(1);
  const chartData = useMemo(
    () =>
      dailyConsumption.map(({ date, grams }) => {
        const chartDate = new Date(`${date}T12:00:00Z`);
        return {
          date: chartDate,
          day: new Intl.DateTimeFormat("en-US", {
            timeZone: "UTC",
            weekday: "short",
          }).format(chartDate),
          amount: grams,
        };
      }),
    [dailyConsumption],
  );
  const totalRecordedGrams = dailyConsumption.reduce((total, item) => total + item.grams, 0);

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

      {dashboardError && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">
          Station data could not be refreshed: {dashboardError}
        </p>
      )}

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
            {station?.online === true
              ? "Station is online and reporting live telemetry."
              : station?.online === false
                ? "Station is offline or has not reported in the last 10 minutes."
                : "Waiting for the station's first telemetry reading."}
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
              {weather.status === "ready" ? (
                <>
                  {weather.description}
                  <br />
                  {weather.temperature}°C
                </>
              ) : weather.status === "loading" ? (
                "Loading current weather…"
              ) : (
                "Weather unavailable"
              )}
            </span>
          </div>
          <p className="text-xs text-[#3a2618] mt-5 leading-relaxed">
            {weather.status === "ready"
              ? weather.temperature >= 33
                ? "High heat advisory for CvSU Imus."
                : /rain|drizzle|thunderstorm/i.test(weather.description)
                  ? "Rain advisory for CvSU Imus."
                  : "Current conditions at CvSU Imus."
              : weather.status === "loading"
                ? "Fetching current conditions for CvSU Imus."
                : weather.message}
          </p>
        </div>
      </div>

      {/* Row 2: 4 Telemetry Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Food Stock */}
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-black/5 flex flex-col justify-between">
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
              style={{
                width: `${foodLevel !== null ? Math.min(100, Math.max(0, foodLevel)) : 0}%`,
              }}
            />
          </div>
          {!loading && foodLevel === null && (
            <p className="mt-2 text-xs font-medium text-[#4F5E4F]/75">No data</p>
          )}
        </div>

        {/* Water Level */}
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-black/5 flex flex-col justify-between">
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
              style={{
                width: `${waterLevel !== null ? Math.min(100, Math.max(0, waterLevel)) : 0}%`,
              }}
            />
          </div>
          {!loading && waterLevel === null && (
            <p className="mt-2 text-xs font-medium text-[#4F5E4F]/75">No data</p>
          )}
        </div>

        {/* Battery Percentage */}
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-black/5 flex flex-col justify-between">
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
                ? "No data"
              : batteryPct >= 50
                ? "Optimal Charge State"
                : "Low Battery Reserve"}
          </p>
        </div>

        {/* Solar Energy */}
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-black/5 flex flex-col justify-between">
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
              : solarVoltage === null
                ? "No data"
                : Number(solarVoltage) >= 11
                ? "Generating Power"
                : "Standby / Low Light"}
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
                Weekly Recorded Food Dispensing
              </h2>
              <p className="text-xs text-[#8c4a1c] mt-0.5">
                {loading
                  ? "Loading recorded feeding events…"
                  : feedingError
                    ? feedingError
                    : totalRecordedGrams === 0
                      ? "No food dispensing events recorded in the last 7 days."
                      : `${totalRecordedGrams.toLocaleString()} g recorded in the last 7 days.`}
              </p>
            </div>
            <span className="px-4 py-1.5 rounded-full bg-ss-grape text-white text-[10px] font-bold tracking-wider uppercase">
              7-DAY OVERVIEW
            </span>
          </div>

          <div className="mt-4 bg-[#fafafa] rounded-2xl p-4">
            {loading ? (
              <p className="py-12 text-center text-sm text-[#6b4f3a]">
                Loading recorded feeding events…
              </p>
            ) : feedingError ? (
              <p role="alert" className="py-12 text-center text-sm text-red-700">
                Food history is unavailable.
              </p>
            ) : chartData.length > 0 ? (
              <AreaChart
                data={chartData}
                aspectRatio="2.15 / 1"
                margin={{ top: 12, right: 16, bottom: 40, left: 52 }}
                status={loading ? "loading" : "ready"}
                loadingLabel="Loading food history"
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
            ) : (
              <p className="py-12 text-center text-sm text-[#6b4f3a]">
                No station is available to show feeding history.
              </p>
            )}
          </div>
        </div>

        {/* Station Alerts */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 shadow-sm border border-black/5">
          <div className="flex items-center gap-2.5 mb-5">
            <Bell className="w-5 h-5 text-[#4a3219]" />
            <h2 className="font-bold text-base text-[#2b1808]">Station Alerts</h2>
          </div>

          <div className="space-y-4">
            {alertsError ? (
              <p role="alert" className="text-xs text-red-700">
                Active alerts are unavailable: {alertsError}
              </p>
            ) : loading ? (
              <p className="text-xs text-[#6b4f3a]">Loading active alerts…</p>
            ) : alerts.length > 0 ? (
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
              <p className="text-xs text-[#6b4f3a]">No active station alerts.</p>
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