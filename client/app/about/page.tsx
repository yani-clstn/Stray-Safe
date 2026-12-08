"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Great_Vibes, Syne } from "next/font/google";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight,
  Heart,
  Sun,
  Radio,
  Users,
  Sparkles,
  PawPrint,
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

type PILLAR_ID = "solar" | "telemetry" | "community";

interface CarePillar {
  id: PILLAR_ID;
  title: string;
  tag: string;
  detail: string;
  Icon: React.ComponentType<{ className?: string }>;
}

const CARE_PILLARS: CarePillar[] = [
  {
    id: "solar",
    title: "Solar-Powered Continuity",
    tag: "Off-Grid Ready",
    detail:
      "Designed to run on solar energy so campus feeding and monitoring stay steady without draining campus outlets.",
    Icon: Sun,
  },
  {
    id: "telemetry",
    title: "Real-Time Station Telemetry",
    tag: "ESP32 & Sensors",
    detail:
      "Tracks food hopper stock, water bowl levels, and station conditions so volunteers know when a refill is needed.",
    Icon: Radio,
  },
  {
    id: "community",
    title: "Open Student Transparency",
    tag: "Shared Responsibility",
    detail:
      "Students and campus organizations can pledge food or water, see drop-off updates, and care for strays together.",
    Icon: Users,
  },
];

const EASE = [0.22, 1, 0.36, 1] as const;

type SkyStage = "sunrise" | "midday" | "sunset" | "night";

const ABOUT_SKY_STAGES = {
  sunrise: {
    skyTop: "#E8DDFB",
    skyMid: "#FFF4E4",
    skyBottom: "#FFFFEA",
    accent: "#756BAA",
    secondary: "#608460",
    text: "#243024",
    mutedText: "#4F5E4F",
    card: "rgba(255,255,255,0.90)",
    border: "rgba(117,107,170,0.20)",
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
    mutedText: "#4F5E4F",
    card: "rgba(255,255,255,0.92)",
    border: "rgba(96,132,96,0.25)",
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
    mutedText: "#4F5E4F",
    card: "rgba(255,255,255,0.86)",
    border: "rgba(117,107,170,0.30)",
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
    mutedText: "#E3DDF2",
    card: "rgba(255,255,255,0.10)",
    border: "rgba(255,255,255,0.18)",
    glowOne: "rgba(117,107,170,0.30)",
    glowTwo: "rgba(96,132,96,0.22)",
  },
};

function getAboutSkyStage(date: Date): SkyStage {
  const hour = date.getHours();

  if (hour >= 5 && hour < 11) return "sunrise";
  if (hour >= 11 && hour < 17) return "midday";
  if (hour >= 17 && hour < 19) return "sunset";

  return "night";
}

export default function AboutPage() {
  const [currentTime, setCurrentTime] = useState(() => new Date());

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const skyStage = getAboutSkyStage(currentTime);
  const sky = ABOUT_SKY_STAGES[skyStage];

  const isNight = skyStage === "night";

  const [focusView, setFocusView] = useState<"both" | "challenge" | "solution">(
    "both"
  );
  const [bridgeBalance, setBridgeBalance] = useState<number>(55);
  const [selectedPillar, setSelectedPillar] = useState<PILLAR_ID>("solar");
  const [careSparks, setCareSparks] = useState<number>(0);

  const pageRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: pageRef,
    offset: ["start start", "end end"],
  });

  const bgCloudY = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const bgWaveY = useTransform(scrollYProgress, [0, 1], [0, -65]);

  const activePillar =
    CARE_PILLARS.find((p) => p.id === selectedPillar) ?? CARE_PILLARS[0];

  // Dynamic SVG wave bend based on bridgeBalance (0..100)
  const curveMidY = 135 - ((bridgeBalance - 50) / 50) * 58;

  return (
    <div
      ref={pageRef}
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
      className={`${greatVibes.variable} ${syne.variable} relative min-h-screen overflow-x-clip`}
    >
      {/* Animated Background Canvas */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden z-0"
      >
        <motion.div
          animate={{
            background: `radial-gradient(
              circle at 18% 22%, ${sky.glowOne},transparent 55%),
            radial-gradient(circle at 82% 72%,${sky.glowTwo},transparent 55%)`,
          }}
          transition={{ duration: 0.7 }}
          className="absolute inset-0"
        />

        {/* Drifting Lavender Cloud */}
        <motion.div
          style={{ y: bgCloudY }}
          animate={{
            x: [0, 24, -14, 0],
            scale: [1, 1.06, 0.97, 1],
          }}
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-24 -left-20 h-96 w-96 rounded-full bg-[#C0AAEA]/30 blur-3xl"
        />

        {/* Drifting Sage Cloud */}
        <motion.div
          style={{ y: bgWaveY }}
          animate={{
            x: [0, -22, 16, 0],
            scale: [1.04, 0.96, 1.05, 1.04],
          }}
          transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-10 -right-24 h-[26rem] w-[26rem] rounded-full bg-[#C2D198]/35 blur-3xl"
        />

        {/* Morphing Bridge Ribbon Across Background */}
        <svg
          viewBox="0 0 1440 260"
          preserveAspectRatio="none"
          className="absolute top-44 inset-x-0 w-full h-56 opacity-45"
        >
          <motion.path
            animate={{
              d: `M 0 155 Q 720 ${curveMidY} 1440 110`,
            }}
            transition={{ type: "spring", stiffness: 120, damping: 20 }}
            fill="none"
            stroke="#756BAA"
            strokeWidth="2"
            strokeDasharray="7 7"
          />
          <motion.path
            animate={{
              d: `M 0 185 Q 720 ${curveMidY + 34} 1440 140`,
            }}
            transition={{ type: "spring", stiffness: 110, damping: 22 }}
            fill="none"
            stroke="#608460"
            strokeWidth="1.75"
            strokeOpacity="0.55"
          />
        </svg>
      </div>

      {/* Foreground Content */}
      <div className="relative z-10 mx-auto max-w-6xl px-6 sm:px-10 py-12 sm:py-16 space-y-12">
        {/* Header & Interactive Lens Switcher */}
        <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: EASE }}
              style={{ color: sky.accent }}
              className="text-[11px] font-bold uppercase tracking-[0.2em] transition-colors duration-700"
            >
              About Stray Safe &middot; CvSU - Imus Campus
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.08, ease: EASE }}
              style={{ color: sky.text }}
              className="font-[family-name:var(--font-syne)] text-3xl sm:text-5xl font-extrabold tracking-tight transition-colors duration-700"
            >
              Our Care,{" "}
              <span
                style={{ color: sky.accent }}
                className="font-[family-name:var(--font-great-vibes)] text-5xl sm:text-6xl font-normal transition-colors duration-700"
              >
                Our Mission
              </span>
            </motion.h1>
          </div>

          {/* Interactive Focus Filter + Care Spark Button */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.16, ease: EASE }}
            className="flex flex-wrap items-center gap-2.5"
          >
            <div className="inline-flex rounded-full bg-white/85 backdrop-blur-md border border-[#756BAA]/20 p-1">
              {(
                [
                  { id: "both", label: "Full Story" },
                  { id: "challenge", label: "Challenge" },
                  { id: "solution", label: "Solution" },
                ] as const
              ).map((tab) => {
                const isActive = focusView === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFocusView(tab.id)}
                    className={`relative rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                      isActive ? "text-[#FFFFEA]" : "text-[#4F5E4F] hover:text-[#243024]"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="aboutFocusPill"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                        className="absolute inset-0 rounded-full bg-[#756BAA]"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <motion.button
              type="button"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.92 }}
              onClick={() => setCareSparks((s) => s + 1)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#608460] hover:bg-[#527252] text-[#FFFFEA] px-3.5 py-2 text-xs font-bold shadow-2xs cursor-pointer"
            >
              <Heart className="h-3.5 w-3.5 fill-current" />
              <span>Send Care ({careSparks})</span>
            </motion.button>
          </motion.div>
        </header>

        {/* Main Two-Column Story: THE CHALLENGE & OUR SOLUTION */}
        <div
          className={`grid grid-cols-1 ${
            focusView === "both" ? "lg:grid-cols-2" : "max-w-3xl mx-auto"
          } gap-6 sm:gap-8`}
        >
          {(focusView === "both" || focusView === "challenge") && (
            <motion.article
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{
                opacity: bridgeBalance > 75 && focusView === "both" ? 0.72 : 1,
                y: 0,
                scale: bridgeBalance < 38 ? 1.015 : 1,
              }}
              transition={{ duration: 0.45, ease: EASE }}
              whileHover={{ y: -4 }}
              style={{
                backgroundColor: sky.card,
                borderColor: sky.border,
                color: sky.text,
              }}
              className="rounded-[2rem] border backdrop-blur-md p-6 sm:p-8 shadow-xs space-y-4 transition-colors duration-700"
            >
            <div
              style={{
                color: isNight ? "#3C345F" : "#756BAA",
                backgroundColor: isNight
                  ? "rgba(192,170,234,0.30)"
                  : "rgba(192,170,234,0.30)",
              }}
              className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-extrabold tracking-widest uppercase transition-colors duration-700"
            >
              <PawPrint className="h-3.5 w-3.5" />
              <span>The Challenge</span>
            </div>

              <h2
                style={{ color: sky.text }}
                className="font-[family-name:var(--font-syne)] text-xl sm:text-2xl font-bold transition-colors duration-700"
              >
                Uncertainty Between Meals &amp; Care
              </h2>

              <p
                style={{ color: sky.mutedText }}
                className="text-xs sm:text-sm leading-relaxed transition-colors duration-700"
              >
                Stray animals on university campuses face constant uncertainty, often
                struggling to find dependable food sources, clean water, and regular
                care. Managing campus strays humanely is a collective challenge that
                requires sustainable, daily attention rather than sporadic efforts.
              </p>
            </motion.article>
          )}

          {(focusView === "both" || focusView === "solution") && (
              <motion.article
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{
                  opacity: bridgeBalance < 25 && focusView === "both" ? 0.72 : 1,
                  y: 0,
                  scale: bridgeBalance > 62 ? 1.015 : 1,
                }}
                transition={{ duration: 0.45, ease: EASE }}
                whileHover={{ y: -4 }}
                style={{
                  backgroundColor: sky.card,
                  borderColor: sky.border,
                  color: sky.text,
                }}
                className="rounded-[2rem] border backdrop-blur-md p-6 sm:p-8 shadow-xs space-y-4 transition-colors duration-700"
              >
              <div
                style={{
                  color: isNight ? "#C2D198" : "#608460",
                  backgroundColor: isNight
                    ? "rgba(96,132,96,0.45)"
                    : "rgba(194,209,152,0.45)",
                }}
                className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-extrabold tracking-widest uppercase transition-colors duration-700"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Our Solution</span>
              </div>

              <h2
                style={{ color: sky.text }}
                className="font-[family-name:var(--font-syne)] text-xl sm:text-2xl font-bold transition-colors duration-700"
              >
                Smart Telemetry &amp; Community Pledges
              </h2>
              
              <p
                style={{ color: sky.mutedText }}
                className="text-xs sm:text-sm leading-relaxed transition-colors duration-700"
              >
                StraySafe bridges the gap through smart campus animal welfare. By
                deploying automated, solar-powered IoT telemetry stations at key
                campus locations, we ensure consistent, scheduled feeding cycles and
                real-time water monitoring. Combined with our open community
                transparency platform, students and organizations can track restocks,
                pledge food donations, and unite to keep our campus strays safe,
                fed, and healthy.
              </p>
            </motion.article>
          )}
        </div>
      </div>
    </div>
  );
}