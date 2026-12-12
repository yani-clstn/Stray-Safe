"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Great_Vibes, Syne } from "next/font/google";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Sunrise,
  Sun,
  Sunset,
  Moon,
  Sparkles,
  Camera,
} from "lucide-react";
import { getCampusHour, useTimeTheme } from "@/components/TimeThemeProvider";
import { getApiBase } from "@/lib/apiBase";

const API_BASE = getApiBase("");
const ESP32_STREAM_BASE =
  process.env.NEXT_PUBLIC_ESP32_STREAM_URL ?? "http://10.43.192.234:81/stream";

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

type SkyStage = "sunrise" | "midday" | "sunset" | "night";

interface StagePreset {
  id: SkyStage;
  label: string;
  timeStr: string;
  progress: number;
  caption: string;
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  hillBack: string;
  hillFront: string;
  orbColor: string;
  isNight: boolean;
  Icon: React.ComponentType<{ className?: string }>;
}

const STAGES: StagePreset[] = [
  {
    id: "sunrise",
    label: "Sunrise",
    timeStr: "06:15 AM",
    progress: 16,
    caption: "Soft morning light wakes the campus & starts solar charging.",
    skyTop: "#E8DDFB",
    skyMid: "#FFF4E4",
    skyBottom: "#FFFFEA",
    hillBack: "#C2D198",
    hillFront: "#9DB889",
    orbColor: "#F6B97E",
    isNight: false,
    Icon: Sunrise,
  },
  {
    id: "midday",
    label: "Midday",
    timeStr: "12:30 PM",
    progress: 44,
    caption: "Bright campus sun keeps clean water & kibble monitoring active.",
    skyTop: "#D9ECFA",
    skyMid: "#FFFFEA",
    skyBottom: "#EBF4DF",
    hillBack: "#B4CE8B",
    hillFront: "#7FA36E",
    orbColor: "#F7DC6F",
    isNight: false,
    Icon: Sun,
  },
  {
    id: "sunset",
    label: "Sunset",
    timeStr: "05:45 PM",
    progress: 72,
    caption: "Golden-lavender dusk as students wrap up & pledges keep rolling in.",
    skyTop: "#8B7BC4",
    skyMid: "#E6C7DF",
    skyBottom: "#FFE8CC",
    hillBack: "#7A8C78",
    hillFront: "#526B58",
    orbColor: "#EE9B72",
    isNight: false,
    Icon: Sunset,
  },
  {
    id: "night",
    label: "Night",
    timeStr: "10:30 PM",
    progress: 94,
    caption: "Quiet twilight watch—low-power telemetry cares for sleeping strays.",
    skyTop: "#241F3D",
    skyMid: "#3E3566",
    skyBottom: "#2A3B33",
    hillBack: "#2B3A32",
    hillFront: "#1C2721",
    orbColor: "#F5F2FF",
    isNight: true,
    Icon: Moon,
  },
];

const STARS = [
  { top: "10%", left: "14%", size: 2.5, delay: 0.1 },
  { top: "16%", left: "31%", size: 3, delay: 0.7 },
  { top: "9%", left: "54%", size: 2, delay: 1.2 },
  { top: "22%", left: "72%", size: 3.5, delay: 0.4 },
  { top: "13%", left: "86%", size: 2.5, delay: 1.6 },
  { top: "28%", left: "44%", size: 2, delay: 0.9 },
  { top: "33%", left: "19%", size: 2.5, delay: 1.4 },
  { top: "26%", left: "89%", size: 2, delay: 0.3 },
];

const EASE = [0.22, 1, 0.36, 1] as const;

function StandbyFeed({
  stationId,
  isDark,
}: {
  stationId: string;
  isDark: boolean;
}) {
  const [useMjpeg, setUseMjpeg] = useState(true);
  const [streamActive, setStreamActive] = useState(false);
  const [streamSrc, setStreamSrc] = useState(ESP32_STREAM_BASE);
  const [previewSrc, setPreviewSrc] = useState("");
  const [previewReady, setPreviewReady] = useState(false);
  const [lastUpdated, setLastUpdated] = useState("");

  useEffect(() => {
    setUseMjpeg(true);
    setStreamActive(false);
    setStreamSrc(
      `${ESP32_STREAM_BASE}?station=${encodeURIComponent(stationId)}&t=${Date.now()}`,
    );
  }, [stationId]);

  useEffect(() => {
    if (!useMjpeg || streamActive) return;

    const retryTimer = window.setTimeout(() => {
      setStreamSrc(
        `${ESP32_STREAM_BASE}?station=${encodeURIComponent(stationId)}&t=${Date.now()}`,
      );
    }, 1500);

    return () => window.clearTimeout(retryTimer);
  }, [useMjpeg, streamActive, stationId]);

  useEffect(() => {
    if (useMjpeg) return;

    const tick = () => {
      setPreviewSrc(
        `${API_BASE}/api/stations/${encodeURIComponent(stationId)}/camera/preview?t=${Date.now()}`,
      );
    };

    tick();
    const timer = window.setInterval(tick, 900);
    return () => window.clearInterval(timer);
  }, [stationId, useMjpeg]);

  const hasVisual = (useMjpeg && streamActive) || (!useMjpeg && previewReady);

  return (
    <div
      className={`relative flex h-56 sm:h-64 w-full flex-col items-center justify-center overflow-hidden rounded-2xl border backdrop-blur-md transition-colors ${
        isDark
          ? "bg-white/10 border-white/15 text-[#FFFFEA]"
          : "bg-white/75 border-[#756BAA]/20 text-[#243024]"
      }`}
    >
      {useMjpeg && (
        <img
          src={streamSrc}
          alt={`Live MJPEG stream for ${stationId}`}
          onLoad={() => setStreamActive(true)}
          onError={() => {
            setStreamActive(false);
            setUseMjpeg(false);
          }}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-150 ${
            streamActive ? "opacity-100" : "opacity-0 pointer-events-none"
          }`}
        />
      )}

      {!useMjpeg && previewSrc && (
        <img
          src={previewSrc}
          alt={`Live camera view for ${stationId}`}
          onLoad={() => {
            setPreviewReady(true);
            setLastUpdated(new Date().toLocaleTimeString());
          }}
          onError={() => {
            setPreviewReady(false);
          }}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-150 ${
            previewReady ? "opacity-100" : "opacity-0 pointer-events-none"
          }`}
        />
      )}

      {hasVisual && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-black/20"
        />
      )}

      {!hasVisual && (
        <>
          <motion.div
            aria-hidden="true"
            animate={{ scale: [1, 1.22, 1], opacity: [0.3, 0.55, 0.3] }}
            transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute -top-8 -left-8 h-28 w-28 rounded-full bg-[#C0AAEA]/40 blur-2xl"
          />
          <motion.div
            aria-hidden="true"
            animate={{ scale: [1.15, 0.95, 1.15], opacity: [0.25, 0.5, 0.25] }}
            transition={{ duration: 4.4, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute -bottom-8 -right-8 h-28 w-28 rounded-full bg-[#C2D198]/45 blur-2xl"
          />
          <motion.div
            aria-hidden="true"
            animate={{ y: ["-100%", "340%"] }}
            transition={{ duration: 3.2, repeat: Infinity, ease: "linear" }}
            className="pointer-events-none absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-transparent via-[#756BAA]/15 to-transparent"
          />
        </>
      )}

      <span className="pointer-events-none absolute top-2.5 left-2.5 h-3.5 w-3.5 border-t-2 border-l-2 border-[#756BAA]/55 rounded-tl-xs" />
      <span className="pointer-events-none absolute top-2.5 right-2.5 h-3.5 w-3.5 border-t-2 border-r-2 border-[#756BAA]/55 rounded-tr-xs" />
      <span className="pointer-events-none absolute bottom-2.5 left-2.5 h-3.5 w-3.5 border-b-2 border-l-2 border-[#608460]/55 rounded-bl-xs" />
      <span className="pointer-events-none absolute bottom-2.5 right-2.5 h-3.5 w-3.5 border-b-2 border-r-2 border-[#608460]/55 rounded-br-xs" />

      {!hasVisual && (
        <>
          <div className="relative flex items-center justify-center">
            <motion.span
              aria-hidden="true"
              animate={{ scale: [1, 1.5, 1], opacity: [0.55, 0, 0.55] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut" }}
              className="pointer-events-none absolute h-11 w-11 rounded-full border border-[#756BAA]/50"
            />
            <motion.div
              animate={{ y: [0, -3, 0] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
              className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-[#756BAA]/15 text-[#756BAA]"
            >
              <Camera className="h-5 w-5" />
            </motion.div>
          </div>

          <p className="mt-2.5 text-xs font-bold">ESP32 AI Thinker Standby</p>
          <p
            className={`mt-0.5 text-[11px] ${
              isDark ? "text-white/80" : "text-[#243024]/70"
            }`}
          >
            {`Waiting for ${stationId} camera feed…`}
          </p>

          <div className="mt-2.5 inline-flex items-center gap-1">
            {[0, 1, 2].map((dot) => (
              <motion.span
                key={dot}
                animate={{ opacity: [0.25, 1, 0.25], y: [0, -2, 0] }}
                transition={{
                  duration: 1.1,
                  repeat: Infinity,
                  delay: dot * 0.2,
                  ease: "easeInOut",
                }}
                className="h-1.5 w-1.5 rounded-full bg-[#756BAA]"
              />
            ))}
          </div>
        </>
      )}

      {hasVisual && (
        <div className="relative z-10 mt-auto w-full px-3 py-2 flex items-center justify-between text-[11px] text-white/90 drop-shadow">
          <span className="font-bold">
            {useMjpeg
              ? `ESP32 AI Thinker Live Stream (${stationId})`
              : "ESP32 AI Thinker Live Feed"}
          </span>
          {!useMjpeg && lastUpdated && <span>Updated {lastUpdated}</span>}
        </div>
      )}
    </div>
  );
}

export default function HomePage() {
  const [currentTime, setCurrentTime] = useState<Date | null>(null);
  const { stage: skyStage } = useTimeTheme();

  const [dogHappyCount, setDogHappyCount] = useState(0);
  const [catTwitchCount, setCatTwitchCount] = useState(0);

  useEffect(() => {
    const updateTime = () => {
      setCurrentTime(new Date());
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const timeline = currentTime
    ? ((getCampusHour(currentTime) * 60 + currentTime.getMinutes()) / 1440) * 100
    : 16;

  const stage = STAGES.find((preset) => preset.id === skyStage) ?? STAGES[0];

  const actualTime = currentTime
    ? currentTime.toLocaleTimeString("en-PH", {
        timeZone: "Asia/Manila",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
      })
    : "--:--:--";

  const orbXPercent = 10 + (timeline / 100) * 80;
  const arcHeightOffset = Math.sin((timeline / 100) * Math.PI) * 115;
  const orbTopPx = 155 - arcHeightOffset;

  const starOpacity =
    timeline <= 68 ? 0 : Math.min(1, (timeline - 68) / 24);

  const isDark = stage.isNight;

  return (
    <div
      className={`${greatVibes.variable} ${syne.variable} min-h-screen overflow-x-clip`}
    >
      <section className="relative min-h-[600px] sm:min-h-[650px] flex flex-col justify-between overflow-hidden">
        {/* 1. Dynamic Sky Gradient Backdrop */}
        <motion.div
          aria-hidden="true"
          animate={{
            background: `linear-gradient(180deg, ${stage.skyTop} 0%, ${stage.skyMid} 56%, ${stage.skyBottom} 100%)`,
          }}
          transition={{ duration: 0.85, ease: "easeInOut" }}
          className="pointer-events-none absolute inset-0"
        />

        {/* 2. Twinkling Stars */}
        <div
          aria-hidden="true"
          style={{ opacity: starOpacity }}
          className="pointer-events-none absolute inset-0 transition-opacity duration-700"
        >
          {STARS.map((star, idx) => (
            <motion.span
              key={idx}
              style={{
                top: star.top,
                left: star.left,
                width: star.size,
                height: star.size,
              }}
              animate={{ opacity: [0.3, 1, 0.3], scale: [0.9, 1.25, 0.9] }}
              transition={{
                duration: 2.8,
                delay: star.delay,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="absolute rounded-full bg-[#FFFFEA] shadow-[0_0_8px_rgba(255,255,234,0.85)]"
            />
          ))}
        </div>

        {/* 3. Arcing Circular Sun / Moon Orb */}
        <motion.div
          aria-hidden="true"
          animate={{
            left: `${orbXPercent}%`,
            top: `${orbTopPx}px`,
          }}
          transition={{ type: "spring", stiffness: 120, damping: 22 }}
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 z-0 flex items-center justify-center"
        >
          <motion.div
            animate={{
              scale: [1, 1.15, 1],
              opacity: [0.3, 0.55, 0.3],
              backgroundColor: stage.orbColor,
            }}
            transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
            className="absolute h-28 w-28 sm:h-36 sm:w-36 rounded-full blur-2xl"
          />

          <svg
            viewBox="0 0 100 100"
            className="relative h-16 w-16 sm:h-20 sm:w-20 rounded-full overflow-hidden drop-shadow-md"
          >
            <motion.circle
              cx="50"
              cy="50"
              r="44"
              animate={{ fill: stage.orbColor }}
              transition={{ duration: 0.7 }}
            />
            <motion.circle
              cx="68"
              cy="36"
              r="38"
              animate={{
                fill: stage.skyTop,
                opacity: isDark ? 0.55 : 0,
              }}
              transition={{ duration: 0.7 }}
            />
          </svg>
        </motion.div>

        {/* 4. Top Bar: Icon-Only Time Controls & Scrubber */}
        <div className="relative z-20 mx-auto w-full max-w-6xl px-6 sm:px-10 pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div
            role="group"
            aria-label="Time of day presets"
            className={`inline-flex items-center gap-1 rounded-full p-1 backdrop-blur-md border w-fit ${
              isDark
                ? "bg-white/10 border-white/15"
                : "bg-white/75 border-[#756BAA]/20"
            }`}
          >
            {STAGES.map((item) => {
              const Icon = item.Icon;
              const active = stage.id === item.id;
              return (
                <motion.div
                  key={item.id}
                  aria-label={item.label}
                  title={item.label}
                  className={`relative h-8 w-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                    active
                      ? "bg-[#756BAA] text-[#FFFFEA] shadow-2xs"
                      : isDark
                        ? "text-[#FFFFEA]/80 hover:text-[#FFFFEA] hover:bg-white/10"
                        : "text-[#243024]/75 hover:text-[#756BAA] hover:bg-white/80"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </motion.div>
              );
            })}
          </div>

          <div
            className={`flex items-center gap-3 rounded-full px-3.5 py-1.5 text-[11px] font-bold backdrop-blur-md border w-fit ${
              isDark
                ? "bg-white/10 text-[#FFFFEA] border-white/15"
                : "bg-white/75 text-[#243024] border-[#756BAA]/20"
            }`}
          >
            <span className="tabular-nums whitespace-nowrap">{actualTime}</span>
            <input
              aria-label="Automatic day to night progress"
              type="range"
              min={0}
              max={100}
              value={timeline}
              readOnly
              tabIndex={-1}
              className="w-24 sm:w-32 accent-[#756BAA] cursor-default pointer-events-none"
            />
          </div>
        </div>

        {/* 5. Main Hero Copy & CTAs */}
        <div className="relative z-20 mx-auto w-full max-w-6xl px-6 sm:px-10 py-10 sm:py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: EASE }}
              className="ss-page-title font-[family-name:var(--font-syne)] text-4xl sm:text-5xl lg:text-[3.55rem] font-extrabold"
            >
              <span
                className={`block transition-colors duration-500 ${
                  isDark ? "text-[#FFFFEA]" : "text-[#243024]"
                }`}
              >
                Smart Care
              </span>
              <span
                className={`block transition-colors duration-500 ${
                  isDark ? "text-[#C2D198]" : "text-[#608460]"
                }`}
              >
                for{" "}
                <span
                  className={`ss-page-script font-[family-name:var(--font-great-vibes)] text-5xl sm:text-6xl lg:text-[4.3rem] transition-colors duration-500 ${
                    isDark ? "text-[#C0AAEA]" : "text-[#756BAA]"
                  }`}
                >
                  Campus Strays
                </span>
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.14, ease: EASE }}
              className={`text-xs sm:text-sm leading-relaxed max-w-lg transition-colors duration-500 ${
                isDark ? "text-[#FFFFEA]/85" : "text-[#243024]/85"
              }`}
            >
              An automated solar-powered feeding station at Cavite State University -
              Imus Campus. Providing real-time food level telemetry, weather
              monitoring, and transparent community food pledges.
            </motion.p>

            <AnimatePresence mode="wait">
              <motion.p
                key={stage.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25 }}
                className={`text-xs font-semibold flex items-center gap-1.5 ${
                  isDark ? "text-[#C2D198]" : "text-[#608460]"
                }`}
              >
                <Sparkles className="h-3.5 w-3.5 shrink-0" />
                <span>{stage.caption}</span>
              </motion.p>
            </AnimatePresence>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.24, ease: EASE }}
              className="flex flex-wrap items-center gap-3.5 pt-1"
            >
              <Link
                href="/dashboard"
                className="group inline-flex items-center gap-2 rounded-xl bg-[#756BAA] hover:bg-[#625896] px-5 py-2.5 text-xs sm:text-sm font-bold text-[#FFFFEA] shadow-sm transition-all duration-200 hover:-translate-y-0.5"
              >
                <span>View Dashboard</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>

              <Link
                href="/donate"
                className="group inline-flex items-center gap-2 rounded-xl bg-[#608460] hover:bg-[#527252] px-5 py-2.5 text-xs sm:text-sm font-bold text-[#FFFFEA] shadow-sm transition-all duration-200 hover:-translate-y-0.5"
              >
                <span>Pledge a Food</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2, ease: EASE }}
            className="lg:col-span-5 flex lg:justify-end"
          >
            <div className="w-full max-w-sm">
              <StandbyFeed stationId="station-01" isDark={isDark} />
            </div>
          </motion.div>
        </div>

        {/* 6. Layered Hills + Animated Stray Dog & Stray Cat */}
        <div className="relative z-10 w-full h-36 sm:h-44 mt-auto">
          <motion.svg
            viewBox="0 0 1440 220"
            preserveAspectRatio="none"
            className="w-full h-full block"
            aria-hidden="true"
          >
            <motion.path
              animate={{ fill: stage.hillBack }}
              transition={{ duration: 0.85 }}
              d="M0,95 C320,30 640,145 980,75 C1210,30 1350,80 1440,60 L1440,220 L0,220 Z"
            />
            <motion.path
              animate={{ fill: stage.hillFront }}
              transition={{ duration: 0.85 }}
              d="M0,135 C380,85 720,175 1100,115 C1280,88 1380,125 1440,112 L1440,220 L0,220 Z"
            />
          </motion.svg>

          {/* Animated Stray Dog */}
          <motion.button
            key={`dog-${dogHappyCount}`}
            type="button"
            aria-label="Pet the stray dog"
            onClick={() => setDogHappyCount((c) => c + 1)}
            initial={dogHappyCount > 0 ? { y: -18, scale: 1.08 } : false}
            animate={{
              x: ["-10%", "78%"],
              y: [0, -5, 0, -4, 0],
              scale: 1,
            }}
            transition={{
              x: { duration: 24, repeat: Infinity, repeatType: "mirror", ease: "easeInOut" },
              y: { duration: 0.9, repeat: Infinity, ease: "easeInOut" },
              scale: { type: "spring", stiffness: 350, damping: 18 },
            }}
            className="absolute bottom-5 sm:bottom-7 left-0 cursor-pointer focus:outline-none group"
          >
            <svg width="86" height="58" viewBox="0 0 86 58" fill="none">
              <motion.path
                d="M22 25 Q10 12 13 6"
                stroke="#756BAA"
                strokeWidth="4"
                strokeLinecap="round"
                animate={{ rotate: [-18, 22, -18] }}
                style={{ transformOrigin: "22px 25px" }}
                transition={{ duration: 0.45, repeat: Infinity, ease: "easeInOut" }}
              />
              <ellipse cx="38" cy="31" rx="18" ry="11" fill="#756BAA" />
              <circle cx="57" cy="22" r="10" fill="#756BAA" />
              <ellipse cx="66" cy="24" rx="5" ry="3.5" fill="#C0AAEA" />
              <motion.ellipse
                cx="54"
                cy="25"
                rx="3.5"
                ry="7"
                fill="#524882"
                animate={{ rotate: [-6, 8, -6] }}
                style={{ transformOrigin: "54px 19px" }}
                transition={{ duration: 0.9, repeat: Infinity, ease: "easeInOut" }}
              />
              <circle cx="60" cy="20" r="1.8" fill="#FFFFEA" />
              <motion.line
                x1="27"
                y1="39"
                x2="25"
                y2="53"
                stroke="#524882"
                strokeWidth="3.5"
                strokeLinecap="round"
                animate={{ rotate: [-16, 18, -16] }}
                style={{ transformOrigin: "27px 39px" }}
                transition={{ duration: 0.65, repeat: Infinity, ease: "easeInOut" }}
              />
              <motion.line
                x1="47"
                y1="39"
                x2="49"
                y2="53"
                stroke="#524882"
                strokeWidth="3.5"
                strokeLinecap="round"
                animate={{ rotate: [16, -18, 16] }}
                style={{ transformOrigin: "47px 39px" }}
                transition={{ duration: 0.65, repeat: Infinity, ease: "easeInOut" }}
              />
            </svg>
          </motion.button>

          {/* Animated Stray Cat */}
          <motion.button
            key={`cat-${catTwitchCount}`}
            type="button"
            aria-label="Pet the stray cat"
            onClick={() => setCatTwitchCount((c) => c + 1)}
            animate={
              catTwitchCount > 0
                ? { scale: [1, 1.12, 1], y: [0, -8, 0] }
                : { y: [0, -2.5, 0] }
            }
            transition={{
              duration: catTwitchCount > 0 ? 0.45 : 3.2,
              repeat: catTwitchCount > 0 ? 0 : Infinity,
              ease: "easeInOut",
            }}
            className="absolute bottom-8 sm:bottom-11 right-[10%] sm:right-[15%] cursor-pointer focus:outline-none"
          >
            <svg width="68" height="64" viewBox="0 0 68 64" fill="none">
              <motion.path
                d="M44 48 C58 46 62 28 54 20"
                stroke="#608460"
                strokeWidth="4"
                strokeLinecap="round"
                animate={{ rotate: [-12, 15, -12] }}
                style={{ transformOrigin: "44px 48px" }}
                transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
              />
              <ellipse cx="34" cy="44" rx="13" ry="14" fill="#608460" />
              <circle cx="32" cy="24" r="10.5" fill="#608460" />
              <polygon points="23,18 25,8 30,15" fill="#608460" />
              <polygon points="34,15 39,8 41,18" fill="#608460" />
              <circle
                cx="28.5"
                cy="24"
                r="2"
                fill={isDark ? "#F7DC6F" : "#FFFFEA"}
              />
              <circle
                cx="35.5"
                cy="24"
                r="2"
                fill={isDark ? "#F7DC6F" : "#FFFFEA"}
              />
              <polygon points="32,26.5 30.5,28.5 33.5,28.5" fill="#C0AAEA" />
            </svg>
          </motion.button>
        </div>
      </section>
    </div>
  );
}