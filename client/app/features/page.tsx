"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Syne } from "next/font/google";
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  Activity,
  Sun,
  HeartHandshake,
  Sparkles,
} from "lucide-react";


const syne = Syne({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

interface FeatureItem {
  id: string;
  shortLabel: string;
  title: string;
  badge: string;
  description: string;
  interactiveLabel: string;
  interactiveFeedback: string;
  accentHex: string;
  glowRgba: string;
  Icon: React.ComponentType<{ className?: string }>;
}

const FEATURES: FeatureItem[] = [
  {
    id: "dispensing",
    shortLabel: "Dispensing",
    title: "Precision Smart Dispensing",
    badge: "Scheduled Portions",
    description:
      "Automatically measures and drops exact portion sizes to eliminate food waste and maintain daily freshness.",
    interactiveLabel: "Simulate Portion Drop",
    interactiveFeedback: "Measured kibble portion dropped cleanly · Zero spill",
    accentHex: "#756BAA",
    glowRgba: "rgba(192, 170, 234, 0.42)",
    Icon: SlidersHorizontal,
  },
  {
    id: "telemetry",
    shortLabel: "Telemetry",
    title: "Real-Time Telemetry & Levels",
    badge: "Sensor Sync",
    description:
      "Tracks remaining food and water reserves continuously via ultrasonic sensors, alerting volunteers before reservoirs run empty.",
    interactiveLabel: "Ping Ultrasonic Sensor",
    interactiveFeedback: "Hopper & water bowl levels synced to live dashboard",
    accentHex: "#608460",
    glowRgba: "rgba(194, 209, 152, 0.52)",
    Icon: Activity,
  },
  {
    id: "solar",
    shortLabel: "Solar Power",
    title: "Solar-Powered Autonomy",
    badge: "Off-Grid Ready",
    description:
      "Operates off-grid using integrated solar panels and battery storage for uninterrupted 24/7 campus feeding cycles.",
    interactiveLabel: "Check Solar Harvest",
    interactiveFeedback: "Solar panel charging battery smoothly for 24/7 uptime",
    accentHex: "#756BAA",
    glowRgba: "rgba(194, 209, 152, 0.48)",
    Icon: Sun,
  },
  {
    id: "pledges",
    shortLabel: "Pledges",
    title: "Transparent Community Pledges",
    badge: "Student Driven",
    description:
      "Connects students and campus organizations directly to restock schedules, logging every kibble donation publicly.",
    interactiveLabel: "Send Cheer Ripple",
    interactiveFeedback: "Community care ripple sent toward campus restocks",
    accentHex: "#608460",
    glowRgba: "rgba(192, 170, 234, 0.42)",
    Icon: HeartHandshake,
  },
];

const EASE = [0.22, 1, 0.36, 1] as const;

type SkyStage = "sunrise" | "midday" | "sunset" | "night";

const FEATURE_SKY_STAGES = {
  sunrise: {
    skyTop: "#E8DDFB",
    skyMid: "#FFF4E4",
    skyBottom: "#FFFFEA",
    accent: "#756BAA",
    secondary: "#608460",
    text: "#243024",
    muted: "#4F5E4F",
    card: "rgba(255,255,255,0.85)",
    border: "rgba(117,107,170,0.25)",
    panel: "#FFFFEA",
    softAccent: "rgba(192,170,234,0.30)",
    softSecondary: "rgba(194,209,152,0.45)",
    glowOne: "rgba(192,170,234,0.34)",
    glowTwo: "rgba(194,209,152,0.38)",
  },
  midday: {
    skyTop: "#D9ECFA",
    skyMid: "#FFFFEA",
    skyBottom: "#EBF4DF",
    accent: "#608460",
    secondary: "#756BAA",
    text: "#243024",
    muted: "#4F5E4F",
    card: "rgba(255,255,255,0.92)",
    border: "rgba(96,132,96,0.25)",
    panel: "#FFFFEA",
    softAccent: "rgba(194,209,152,0.45)",
    softSecondary: "rgba(192,170,234,0.30)",
    glowOne: "rgba(217,236,250,0.55)",
    glowTwo: "rgba(194,209,152,0.45)",
  },
  sunset: {
    skyTop: "#8B7BC4",
    skyMid: "#E6C7DF",
    skyBottom: "#FFE8CC",
    accent: "#756BAA",
    secondary: "#608460",
    text: "#243024",
    muted: "#4F5E4F",
    card: "rgba(255,255,255,0.86)",
    border: "rgba(117,107,170,0.30)",
    panel: "#FFF4E4",
    softAccent: "rgba(192,170,234,0.35)",
    softSecondary: "rgba(194,209,152,0.45)",
    glowOne: "rgba(238,155,114,0.35)",
    glowTwo: "rgba(192,170,234,0.35)",
  },
  night: {
    skyTop: "#241F3D",
    skyMid: "#3E3566",
    skyBottom: "#2A3B33",
    accent: "#C0AAEA",
    secondary: "#C2D198",
    text: "#FFFFEA",
    muted: "#E3DDF2",
    card: "rgba(255,255,255,0.10)",
    border: "rgba(255,255,255,0.18)",
    panel: "rgba(255,255,255,0.08)",
    softAccent: "rgba(192,170,234,0.22)",
    softSecondary: "rgba(194,209,152,0.20)",
    glowOne: "rgba(117,107,170,0.30)",
    glowTwo: "rgba(96,132,96,0.22)",
  },
};

function getFeatureSkyStage(date: Date): SkyStage {
  const hour = date.getHours();

  if (hour >= 5 && hour < 11) return "sunrise";
  if (hour >= 11 && hour < 17) return "midday";
  if (hour >= 17 && hour < 19) return "sunset";

  return "night";
}

export default function FeaturesPage() {
  const [currentTime, setCurrentTime] = useState<Date | null>(null);

  useEffect(() => {
    const updateTime = () => setCurrentTime(new Date());

    updateTime();

    const clock = window.setInterval(updateTime, 1000);

    return () => window.clearInterval(clock);
  }, []);

  const skyStage = currentTime
    ? getFeatureSkyStage(currentTime)
    : "sunrise";

  const sky = FEATURE_SKY_STAGES[skyStage];
  const isNight = skyStage === "night";
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isPaused, setIsPaused] = useState(false);
  const [pulseKey, setPulseKey] = useState(0)
  const [isPulseHovered, setIsPulseHovered] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  ;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
});

  const bgBlobY = useTransform(scrollYProgress, [0, 1], [0, 80]);
  const bgWaveY = useTransform(scrollYProgress, [0, 1], [0, -55]);

  const goToIndex = (nextIdx: number) => {
    const normalized = (nextIdx + FEATURES.length) % FEATURES.length;
    setDirection(normalized >= activeIndex ? 1 : -1);
    setActiveIndex(normalized);
  };

  const prevSlide = () => goToIndex(activeIndex - 1);
  const nextSlide = () => goToIndex(activeIndex + 1);

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setDirection(1);
      setActiveIndex((prev) => (prev + 1) % FEATURES.length);
    }, 4800);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  const currentFeature = FEATURES[activeIndex];
  const ActiveIcon = currentFeature.Icon;

  return (
    <div
      ref={containerRef}
      style={{
        background: `linear-gradient(
          180deg,
          ${sky.skyTop} 0%,
          ${sky.skyMid} 56%,
          ${sky.skyBottom} 100%
        )`,
        color: sky.text,
        transition: "background 1s ease, color 1s ease",
      }}
      className="relative isolate min-h-[calc(100svh-4.5rem)] overflow-x-clip"
    >
      {/* 1. Animated Ambient Background Layer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden z-0"
      >
        {/* Reactive Feature Aura */}
        <motion.div
          animate={{
            background: `radial-gradient(circle at 72% 35%, ${currentFeature.glowRgba}, transparent 58%), radial-gradient(circle at 18% 78%, rgba(194, 209, 152, 0.35), transparent 56%)`,
          }}
          transition={{ duration: 0.75, ease: "easeInOut" }}
          className="absolute inset-0"
        />

        {/* Drifting Lavender Cloud */}
        <motion.div
          style={{ y: bgBlobY }}
          animate={{
            x: [0, 26, -14, 0],
            scale: [1, 1.07, 0.96, 1],
          }}
          transition={{ duration: 13, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-24 right-[8%] h-96 w-96 rounded-full blur-3xl"
        />

        {/* Drifting Sage Cloud */}
        <motion.div
          style={{ y: bgWaveY }}
          animate={{
            x: [0, -24, 14, 0],
            scale: [1.04, 0.96, 1.06, 1.04],
          }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -bottom-24 left-[5%] h-[25rem] w-[25rem] rounded-full blur-3xl"
        />

        {/* Animated Telemetry Wave Ribbons */}
        <svg
          viewBox="0 0 1440 340"
          preserveAspectRatio="none"
          className="absolute inset-x-0 bottom-0 w-full h-64 opacity-50"
        >
          <motion.path
            animate={{
              stroke: sky.accent,
              d:
                activeIndex === 0
                  ? "M0,190 C300,115 620,255 960,165 C1180,108 1320,185 1440,145"
                  : activeIndex === 1
                    ? "M0,165 C280,235 580,95 920,210 C1150,285 1300,120 1440,175"
                    : activeIndex === 2
                      ? "M0,210 C340,140 660,220 990,130 C1200,75 1330,155 1440,120"
                      : "M0,180 C320,245 640,135 970,195 C1190,235 1320,150 1440,165",
            }}
            transition={{ type: "spring", stiffness: 110, damping: 22 }}
            fill="none"
            strokeWidth="2"
            strokeOpacity="0.35"
          />

          <motion.path
            animate={{
              stroke: sky.accent,
              d:
                activeIndex === 0
                  ? "M0,235 C340,175 680,285 1020,205 C1220,158 1350,225 1440,195"
                  : activeIndex === 1
                    ? "M0,215 C320,275 640,150 980,245 C1200,305 1340,175 1440,220"
                    : activeIndex === 2
                      ? "M0,250 C360,190 700,265 1040,180 C1230,135 1350,200 1440,175"
                      : "M0,225 C350,280 680,180 1010,235 C1220,270 1350,195 1440,210",
            }}
            transition={{ type: "spring", stiffness: 100, damping: 24 }}
            fill="none"
            strokeWidth="1.5"
            strokeDasharray="6 8"
            strokeOpacity="0.28"
          />
        </svg>
      </div>

      {/* 2. Foreground Two-Column Showcase */}
      <section className="relative z-10 mx-auto grid min-h-[calc(100svh-4.5rem)] w-[88%] max-w-[1180px] items-center gap-10 py-12 lg:grid-cols-[0.95fr_1.05fr] lg:gap-12">
        {/* Left Column: Editorial Headline, Subtitle & CTAs */}
        <div className="max-w-[580px] space-y-6">
          <motion.p
            style={{ color: sky.accent }}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE }}
            className="text-[11px] font-bold uppercase tracking-[0.2em]"
          >
            Station Capabilities &middot; CvSU - Imus
          </motion.p>

          <motion.h1
            style={{ color: sky.text }}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.08, ease: EASE }}
            className={`${syne.className} text-[clamp(2rem,3.6vw,3.3rem)] font-bold leading-[1.06] tracking-[-0.025em]`}
          >
            Smart hardware
            <span className="block" style={{ color: sky.accent }}>
              powered by community care.
            </span>
          </motion.h1>

          <motion.p
            style={{ color: sky.muted }}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.16, ease: EASE }}
            className="max-w-[460px] text-sm leading-relaxed sm:text-[15.5px]"
          >
            Our automated station handles the daily dispensing—your food pledges
            keep the reservoir full.
          </motion.p>

          {/* Quick Feature Selector Tabs */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.22, ease: EASE }}
            className="flex flex-wrap gap-2 pt-1"
          >
            {FEATURES.map((item, idx) => {
              const isSelected = idx === activeIndex;
              const isHovered = hoveredIndex === idx;

              const hoverBackground = isNight
                  ? "rgba(192,170,234,0.35)"
                  : sky.softAccent;

              const hoverText = isNight ? "#C2D198" : "#608460";

              const normalBackground = isNight
                ? isSelected
                  ? "#C0AAEA"
                  : "rgba(255,255,255,0.12)"
                : isSelected
                  ? sky.accent
                  : sky.card;

              const normalText = isNight
                ? isSelected
                  ? "#241F3D"
                  : "#FFFFEA"
                : isSelected
                  ? "#FFFFEA"
                  : sky.text;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => goToIndex(idx)}
                  onMouseEnter={() => setHoveredIndex(idx)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  style={{
                    backgroundColor: isHovered
                      ? hoverBackground
                      : normalBackground,
                    color: isHovered ? hoverText : normalText,
                    borderColor: isNight
                      ? "rgba(255,255,255,0.25)"
                      : sky.border,
                    transition:
                      "background-color 0.3s ease, color 0.3s ease, border-color 0.3s ease",
                  }}
                  className="relative rounded-full border px-3.5 py-1.5 text-xs font-bold cursor-pointer"
                >
                  {isSelected && (
                    <motion.span
                      layoutId="activeFeatureTab"
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 30,
                      }}
                      className="absolute inset-0 rounded-full"
                      style={{
                        backgroundColor: isHovered
                          ? hoverBackground
                          : isNight
                            ? "#C0AAEA"
                            : sky.accent,
                        transition: "background-color 0.3s ease",
                      }}
                    />
                  )}

                  <span className="relative z-10">{item.shortLabel}</span>
                </button>
              );
            })}
          </motion.div>

          {/* Primary CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.28, ease: EASE }}
            className="flex flex-wrap gap-4 pt-2"
          >
            <Link
              href="/dashboard"
              style={{backgroundColor: isNight ? "#C0AAEA" : "#756BAA", color: isNight ? "#241F3D" : "#FFFFEA",}}
              className="group inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs sm:text-sm font-bold shadow-sm transition-all duration-700 hover:-translate-y-0.5"
            >
              <span>View Dashboard</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>

            <Link
              href="/donate"
              style={{backgroundColor: isNight ? "#C2D198" : sky.secondary, color: isNight ? "#241F3D" : "#FFFFEA", transition: "background-color 0.7s ease, color 0.7s ease",}}
              className="group inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs sm:text-sm font-bold shadow-sm transition-all duration-200 hover:-translate-y-0.5"
            >
              <span>Pledge a Food</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </motion.div>
        </div>

        {/* Right Column: Interactive Animated Feature Card */}
        <div
          className="w-full max-w-[490px] justify-self-center lg:justify-self-end"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          <article
            style={{
              backgroundColor: sky.card,
              borderColor: sky.border,
              color: sky.text,
              transition: "background-color 0.7s ease, border-color 0.7s ease, color 0.7s ease",
            }}
            className="relative flex min-h-[340px] w-full flex-col justify-between rounded-[28px] border px-7 py-7 shadow-md backdrop-blur-md sm:px-9 sm:py-8"
          >
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={currentFeature.id}
                custom={direction}
                initial={{ opacity: 0, x: direction * 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: direction * -24 }}
                transition={{ duration: 0.34, ease: EASE }}
                className="space-y-4"
              >
                {/* Top Row: Animated Icon + Badge */}
                <div className="flex items-center justify-between gap-3">
                <motion.div
                  animate={{ y: [0, -3, 0] }}
                  transition={{
                    duration: 2.8,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  style={{
                    backgroundColor: isNight
                      ? "rgba(192,170,234,0.22)"
                      : sky.softAccent,
                    color: isNight
                      ? "#C2D198"
                      : sky.accent,
                    transition: "background-color 0.7s ease, color 0.7s ease",
                  }}
                  className="flex h-11 w-11 items-center justify-center rounded-2xl"
                >
                  <ActiveIcon className="h-5 w-5" />
                </motion.div>

                  <span
                    style={{
                      backgroundColor: isNight
                        ? "rgba(194,209,152,0.20)"
                        : sky.softSecondary,
                      color: isNight
                        ? "#C2D198"
                        : sky.text,
                      transition: "background-color 0.7s ease, color 0.7s ease",
                    }}
                    className="rounded-full px-3 py-1 text-[11px] font-bold"
                  >
                    {currentFeature.badge}
                  </span>
                </div>

                <h2
                  style={{
                    color: sky.text,
                    transition: "color 0.7s ease",
                  }}
                  className={`${syne.className} text-xl font-bold tracking-tight sm:text-[22px]`}
                >
                  {currentFeature.title}
                </h2>

                <p
                  style={{
                    color: sky.muted,
                    transition: "color 0.7s ease",
                  }}
                  className="text-sm leading-relaxed sm:text-[15px]"
                >
                  {currentFeature.description}
                </p>

                {/* Interactive Micro-Pulse Playground */}
                <div
                  style={{
                    backgroundColor: isNight
                      ? "#90b29f42"
                      : sky.panel,
                    borderColor: isNight
                      ? "rgba(170, 234, 204, 0.26)"
                      : sky.border,
                    transition: "background-color 0.7s ease, border-color 0.7s ease",
                  }}
                  className="rounded-2xl border p-3 flex flex-row items-center justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => setPulseKey((k) => k + 1)}
                    onMouseEnter={() => setIsPulseHovered(true)}
                    onMouseLeave={() => setIsPulseHovered(false)}
                    style={{
                      backgroundColor: isPulseHovered ? sky.softAccent : "transparent",
                      color: isNight ? "#3A3163" : sky.accent,
                      transition: "background-color 0.3s ease, color 0.3s ease",
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold cursor-pointer w-fit"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>{currentFeature.interactiveLabel}</span>
                  </button>

                  <AnimatePresence mode="wait">
                  <motion.span
                    key={`${currentFeature.id}-${pulseKey}`}
                    initial={{ opacity: 0.4, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.25 }}
                    style={{
                      color: isNight ? "#C2D198" : sky.secondary,
                      transition: "color 0.7s ease",
                    }}
                    className="text-[11px] font-semibold"
                  >
                    {pulseKey > 0
                      ? currentFeature.interactiveFeedback
                      : "Tap to preview feature pulse"}
                  </motion.span>
                  </AnimatePresence>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Bottom Carousel Controls & Progress Dots */}
            <div className="flex items-center justify-between pt-6">
              <motion.button
                type="button"
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                onClick={prevSlide}
                aria-label="Previous feature"
                className="rounded-full border border-[#756BAA]/30 bg-white/80 p-2 text-[#243024] transition hover:bg-[#C0AAEA]/20 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </motion.button>

              <div className="flex items-center gap-2">
                {FEATURES.map((item, idx) => (
                  <button
                    key={item.title}
                    type="button"
                    onClick={() => goToIndex(idx)}
                    aria-label={`View ${item.title}`}
                    className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                      idx === activeIndex
                        ? "w-7 bg-[#756BAA]"
                        : "w-2 bg-[#756BAA]/30 hover:bg-[#756BAA]/55"
                    }`}
                  />
                ))}
              </div>

              <motion.button
                type="button"
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                onClick={nextSlide}
                aria-label="Next feature"
                className="rounded-full border border-[#756BAA]/30 bg-white/80 p-2 text-[#243024] transition hover:bg-[#C0AAEA]/20 cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </motion.button>
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}