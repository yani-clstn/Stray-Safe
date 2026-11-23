"use client";

import { useEffect, useRef, useState } from "react";
import {
  CloudSun,
  HeartHandshake,
  Radio,
  ScanEye,
  ShieldCheck,
  Sun,
  Utensils,
} from "lucide-react";

import ActivityLog, { type ActivityEntry } from "@/components/dashboard/ActivityLog";
import ControlPanel from "@/components/dashboard/ControlPanel";
import Header from "@/components/dashboard/Header";
import MetricCard from "@/components/dashboard/MetricCard";
import Sidebar from "@/components/dashboard/Sidebar";

interface WeatherState {
  temp: number;
  condition: string;
  isRainy: boolean;
  isHighHeat: boolean;
  isLoading: boolean;
}

interface DashboardPageProps {
  isDarkMode: boolean;
  station: {
    id: string;
    name: string;
    subLocation: string;
    foodLevel: number;
    waterLevel: number;
    batteryPercentage: number;
    solarVoltage: number;
    status: string;
    operationHours: string;
  };
  weather: WeatherState;
  analytics: { weeklyVisits: { day: string; visits: number }[] };
  alerts: { id: number; title: string; description: string }[];
  onNavigateContributions: () => void;
  onToggleTheme: () => void;
}

export default function DashboardPage({
  isDarkMode,
  station,
  weather,
  analytics,
  alerts,
  onNavigateContributions,
  onToggleTheme,
}: DashboardPageProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [waterLevel, setWaterLevel] = useState(station.waterLevel);
  const [foodLevel, setFoodLevel] = useState(station.foodLevel);
  const [pumpRunning, setPumpRunning] = useState(false);
  const [dispenserBusy, setDispenserBusy] = useState(false);
  const [portionGrams, setPortionGrams] = useState(100);
  const [lastUpdated, setLastUpdated] = useState("Just now");
  const dispenserTimer = useRef<number | null>(null);
  const [activity, setActivity] = useState<ActivityEntry[]>(() => [
    ...alerts.map((alert, index) => ({
      id: alert.id,
      time: `${index + 2} min ago`,
      title: alert.title,
      detail: alert.description,
      category: index === 0 ? ("water" as const) : ("food" as const),
    })),
    {
      id: -1,
      time: "5 min ago",
      title: "PIR motion sensor online",
      detail: "IR node is reporting normally",
      category: "sensor" as const,
    },
  ]);
  const weeklyVisits = analytics.weeklyVisits.reduce((sum, day) => sum + day.visits, 0);
  const weeklyPeak = Math.max(1, ...analytics.weeklyVisits.map(({ visits }) => visits));

  useEffect(() => {
    const timer = window.setInterval(
      () => setLastUpdated(new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })),
      30_000,
    );
    return () => window.clearInterval(timer);
  }, []);

  useEffect(
    () => () => {
      if (dispenserTimer.current) window.clearTimeout(dispenserTimer.current);
    },
    [],
  );

  const addActivity = (entry: Omit<ActivityEntry, "id" | "time">) => {
    setActivity((current) => [
      {
        ...entry,
        id: Date.now(),
        time: new Date().toLocaleTimeString([], {
          hour: "numeric",
          minute: "2-digit",
        }),
      },
      ...current,
    ].slice(0, 8));
  };

  const togglePump = () => {
    const nextState = !pumpRunning;
    setPumpRunning(nextState);
    if (nextState) {
      addActivity({
        title: "Water refill started",
        detail: "Manual pump override activated",
        category: "water",
      });
    } else {
      setWaterLevel((level) => Math.min(100, level + 8));
      addActivity({
        title: "Water refill completed",
        detail: "Bowl level updated after pump cycle",
        category: "water",
      });
    }
  };

  const dispenseFood = () => {
    setDispenserBusy(true);
    addActivity({
      title: "Manual feed started",
      detail: `${portionGrams} g portion · servo auger activated`,
      category: "food",
    });
    dispenserTimer.current = window.setTimeout(() => {
      setFoodLevel((level) => Math.max(0, level - Math.max(1, Math.round(portionGrams / 100))));
      setDispenserBusy(false);
      addActivity({
        title: "Food dispensed",
        detail: `${portionGrams} g portion delivered successfully`,
        category: "food",
      });
    }, 900);
  };

  return (
    <div className="dashboard-page flex min-h-screen w-full bg-[#FFFFEA] text-[#243024] dark:bg-[#1a1a2e] dark:text-slate-100">
      <Sidebar
        collapsed={sidebarCollapsed}
        mobileOpen={mobileMenuOpen}
        onToggleCollapsed={() => setSidebarCollapsed((collapsed) => !collapsed)}
        onToggleMobile={() => setMobileMenuOpen((open) => !open)}
      />

      <div className="min-w-0 flex-1">
        <Header
          isDarkMode={isDarkMode}
          stationName={station.name}
          subLocation={station.subLocation}
          onToggleTheme={onToggleTheme}
          onMenuClick={() => setMobileMenuOpen((open) => !open)}
        />

        <main className="mx-auto w-full max-w-[1480px] space-y-8 px-4 py-6 sm:px-7 sm:py-8 lg:px-10">
          <section id="overview" className="scroll-mt-24">
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold text-[#4F5E4F] dark:text-slate-400">
                  Good day, station team <span aria-hidden="true">✦</span>
                </p>
                <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#243024] dark:text-white sm:text-[30px]">
                  Station overview
                </h1>
                <p className="mt-2 text-sm text-[#4F5E4F] dark:text-slate-400">
                  Keep an eye on the essentials that keep our community cats safe.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center gap-2 rounded-xl border border-[rgba(192,170,234,0.3)] bg-[#FFFFEA] px-3 py-2 text-xs font-medium text-[#4F5E4F] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
                  <CloudSun className="h-4 w-4 text-[#756BAA]" />
                  {weather.condition} · {weather.temp}°C
                </div>
                <div className="inline-flex items-center gap-2 rounded-xl border border-[rgba(192,170,234,0.3)] bg-[#FFFFEA] px-3 py-2 text-xs font-medium text-[#4F5E4F] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                  Updated {lastUpdated}
                </div>
              </div>
            </div>
          </section>

          <section id="sensors" className="scroll-mt-24">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-[#243024] dark:text-white">Live telemetry</h2>
                <p className="mt-1 text-xs text-[#4F5E4F] dark:text-slate-400">
                  Sensor readings from {station.id}
                </p>
              </div>
              <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                Demo stream
              </span>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <MetricCard
                label="Motion detection"
                value="Clear"
                detail="PIR / IR sensor · no recent movement"
                status="SENSOR OK"
                icon={ScanEye}
                tone="violet"
              />
              <MetricCard
                label="Water level"
                value={`${waterLevel}%`}
                detail="Float sensor · bowl reservoir"
                status={waterLevel < 45 ? "LOW" : "NORMAL"}
                icon={Radio}
                tone={waterLevel < 45 ? "amber" : "sky"}
                progress={waterLevel}
              />
              <MetricCard
                label="Food stock"
                value={`${foodLevel}%`}
                detail="Servo auger · dispenser bin"
                status={foodLevel < 20 ? "LOW" : "READY"}
                icon={Utensils}
                tone={foodLevel < 20 ? "amber" : "emerald"}
                progress={foodLevel}
              />
              <MetricCard
                label="Battery status"
                value={`${station.batteryPercentage}%`}
                detail={`Solar charging · ${station.solarVoltage} V`}
                status="OPTIMAL"
                icon={Sun}
                tone="emerald"
                progress={station.batteryPercentage}
              />
            </div>
          </section>

          <ControlPanel
            pumpRunning={pumpRunning}
            dispenserBusy={dispenserBusy}
            portionGrams={portionGrams}
            onTogglePump={togglePump}
            onPortionChange={setPortionGrams}
            onDispense={dispenseFood}
          />

          <section className="grid gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(260px,0.8fr)]">
            <article className="rounded-2xl border border-[rgba(192,170,234,0.2)] bg-[#FFFFEA] p-5 shadow-[0_2px_12px_rgba(36,48,36,0.05)] dark:border-slate-800 dark:bg-slate-900/70 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-sm font-bold text-[#243024] dark:text-white">Weekly visits</h2>
                  <p className="mt-1 text-xs text-[#4F5E4F] dark:text-slate-400">
                    Motion detections across the last seven days
                  </p>
                </div>
                <span className="rounded-lg bg-[#C0AAEA]/20 px-2.5 py-1.5 text-xs font-bold text-[#756BAA] dark:bg-emerald-400/10 dark:text-emerald-300">
                  {weeklyVisits} total
                </span>
              </div>
              <div
                role="img"
                aria-label={`Weekly visits: ${analytics.weeklyVisits.map(({ day, visits }) => `${day} ${visits}`).join(", ")}`}
                className="mt-6 grid h-48 grid-cols-7 gap-2 border-b border-[rgba(192,170,234,0.2)] dark:border-slate-700"
              >
                {analytics.weeklyVisits.map(({ day, visits }) => (
                  <div key={day} className="flex h-full min-w-0 flex-col items-center justify-end gap-2">
                    <span className="text-[10px] font-semibold text-[#4F5E4F] dark:text-slate-400">
                      {visits}
                    </span>
                    <div className="flex w-full flex-1 items-end justify-center">
                      <div
                        aria-hidden="true"
                        className="w-full max-w-8 rounded-t-md bg-[#756BAA] transition-[height] duration-300"
                        style={{ height: `${Math.max(8, (visits / weeklyPeak) * 100)}%` }}
                      />
                    </div>
                    <span className="pb-2 text-[10px] font-medium text-[#4F5E4F] dark:text-slate-400">
                      {day}
                    </span>
                  </div>
                ))}
              </div>
            </article>
            <aside className="space-y-4">
              <article className="rounded-2xl border border-[rgba(192,170,234,0.2)] bg-[#FFFFEA] p-5 shadow-[0_2px_12px_rgba(36,48,36,0.05)] dark:border-slate-800 dark:bg-slate-900/70">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-bold text-[#243024] dark:text-white">Station alerts</h2>
                    <p className="mt-1 text-xs text-[#4F5E4F] dark:text-slate-400">Recent system notices</p>
                  </div>
                  <span className="rounded-full bg-[#C0AAEA]/20 px-2.5 py-1 text-[10px] font-bold text-[#756BAA] dark:bg-amber-400/10 dark:text-amber-300">
                    {alerts.length} recent
                  </span>
                </div>
                <ul className="mt-4 space-y-3">
                  {alerts.map((alert) => (
                    <li key={alert.id} className="flex gap-3 rounded-xl bg-[rgba(255,255,234,0.8)] p-3 dark:bg-slate-800/70">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#C0AAEA]/30 text-xs font-extrabold text-[#756BAA] dark:bg-amber-400/10 dark:text-amber-300">
                        !
                      </span>
                      <span className="min-w-0">
                        <span className="block text-xs font-bold text-[#243024] dark:text-slate-100">
                          {alert.title}
                        </span>
                        <span className="mt-1 block text-[11px] leading-relaxed text-[#4F5E4F] dark:text-slate-400">
                          {alert.description}
                        </span>
                      </span>
                    </li>
                  ))}
                  {alerts.length === 0 && (
                    <li className="rounded-xl bg-[#e7efe4] p-3 text-xs font-medium text-[#527752] dark:bg-emerald-400/10 dark:text-emerald-300">
                      No active alerts. Station is operating normally.
                    </li>
                  )}
                </ul>
              </article>
              <article className="rounded-2xl border border-[rgba(192,170,234,0.2)] bg-[#FFFFEA] p-5 shadow-[0_2px_12px_rgba(36,48,36,0.05)] dark:border-slate-800 dark:bg-slate-900/70">
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300">
                    <ShieldCheck className="h-4 w-4" />
                  </span>
                  <h2 className="text-sm font-bold text-[#243024] dark:text-white">Station health</h2>
                </div>
                <dl className="mt-5 space-y-3">
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <dt className="text-[#4F5E4F] dark:text-slate-400">Connection</dt>
                    <dd className="font-bold capitalize text-emerald-700 dark:text-emerald-300">{station.status}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <dt className="text-[#4F5E4F] dark:text-slate-400">Operating hours</dt>
                    <dd className="font-semibold text-[#4F5E4F] dark:text-slate-200">{station.operationHours}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <dt className="text-[#4F5E4F] dark:text-slate-400">Community visits</dt>
                    <dd className="font-semibold text-[#4F5E4F] dark:text-slate-200">{weeklyVisits} this week</dd>
                  </div>
                </dl>
                <div className="mt-5 flex items-center gap-2 border-t border-[rgba(192,170,234,0.2)] pt-4 text-[11px] leading-relaxed text-[#4F5E4F] dark:border-slate-800 dark:text-slate-400">
                  <Radio className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  All station sensors are sending data.
                </div>
              </article>
              <button
                type="button"
                onClick={onNavigateContributions}
                className="flex w-full items-center justify-between gap-3 rounded-2xl border border-[#C0AAEA]/50 bg-[#FFFFEA] p-4 text-left transition-colors hover:bg-[#C0AAEA]/15 dark:border-amber-900/60 dark:bg-amber-950/30 dark:hover:bg-amber-950/50"
              >
                <span>
                  <span className="block text-xs font-bold text-[#243024] dark:text-amber-200">Support the station</span>
                  <span className="mt-1 block text-[11px] text-[#243024]/70 dark:text-amber-300/70">Help keep food and water available.</span>
                </span>
                <HeartHandshake className="h-4 w-4 shrink-0 text-[#756BAA] dark:text-amber-300" aria-hidden="true" />
              </button>
            </aside>
          </section>
          <ActivityLog entries={activity} />
        </main>
      </div>
    </div>
  );
}
