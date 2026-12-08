"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

export type SkyStage = "sunrise" | "midday" | "sunset" | "night";

export interface SkyPalette {
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  accent: string;
  secondary: string;
  text: string;
  muted: string;
  card: string;
  border: string;
  panel: string;
  softAccent: string;
  softSecondary: string;
  glowOne: string;
  glowTwo: string;
}

export const SKY_PALETTES: Record<SkyStage, SkyPalette> = {
  sunrise: {
    skyTop: "#E8DDFB",
    skyMid: "#FFF4E4",
    skyBottom: "#FFFFEA",
    accent: "#756BAA",
    secondary: "#608460",
    text: "#243024",
    muted: "#4F5E4F",
    card: "rgba(255,255,255,0.82)",
    border: "rgba(117,107,170,0.22)",
    panel: "#FFFFEA",
    softAccent: "rgba(192,170,234,0.30)",
    softSecondary: "rgba(194,209,152,0.42)",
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
    card: "rgba(255,255,255,0.84)",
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
    card: "rgba(255,244,228,0.76)",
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
    card: "rgba(255,255,255,0.12)",
    border: "rgba(255,255,255,0.18)",
    panel: "rgba(255,255,255,0.08)",
    softAccent: "rgba(192,170,234,0.22)",
    softSecondary: "rgba(194,209,152,0.20)",
    glowOne: "rgba(117,107,170,0.30)",
    glowTwo: "rgba(96,132,96,0.22)",
  },
};

interface TimeThemeContextValue {
  stage: SkyStage;
  palette: SkyPalette;
}

const TimeThemeContext = createContext<TimeThemeContextValue | null>(null);

export function getCampusHour(date: Date = new Date()): number {
  return Number(
    new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Manila",
      hour: "numeric",
      hourCycle: "h23",
    }).format(date)
  );
}

export function getSkyStage(date: Date = new Date()): SkyStage {
  const hour = getCampusHour(date);

  if (hour >= 5 && hour < 11) return "sunrise";
  if (hour >= 11 && hour < 17) return "midday";
  if (hour >= 17 && hour < 19) return "sunset";
  return "night";
}

interface TimeThemeStyle extends CSSProperties {
  "--time-sky-top": string;
  "--time-sky-mid": string;
  "--time-sky-bottom": string;
  "--time-accent": string;
  "--time-secondary": string;
  "--time-text": string;
  "--time-muted": string;
  "--time-card": string;
  "--time-border": string;
  "--time-panel": string;
  "--time-soft-accent": string;
  "--time-soft-secondary": string;
  "--time-glow-one": string;
  "--time-glow-two": string;
  "--time-sidebar-start": string;
  "--time-sidebar-mid": string;
  "--time-sidebar-end": string;
}

export function TimeThemeProvider({ children }: { children: ReactNode }) {
  const [stage, setStage] = useState<SkyStage>("sunrise");

  useEffect(() => {
    const updateStage = () => {
      const nextStage = getSkyStage();
      setStage((currentStage) =>
        currentStage === nextStage ? currentStage : nextStage
      );
    };

    updateStage();
    const intervalId = window.setInterval(updateStage, 60_000);
    return () => window.clearInterval(intervalId);
  }, []);

  const palette = SKY_PALETTES[stage];
  const style: TimeThemeStyle = {
    "--time-sky-top": palette.skyTop,
    "--time-sky-mid": palette.skyMid,
    "--time-sky-bottom": palette.skyBottom,
    "--time-accent": palette.accent,
    "--time-secondary": palette.secondary,
    "--time-text": palette.text,
    "--time-muted": palette.muted,
    "--time-card": palette.card,
    "--time-border": palette.border,
    "--time-panel": palette.panel,
    "--time-soft-accent": palette.softAccent,
    "--time-soft-secondary": palette.softSecondary,
    "--time-glow-one": palette.glowOne,
    "--time-glow-two": palette.glowTwo,
    "--time-sidebar-start":
      stage === "night" ? "rgba(36,31,61,0.96)" : "rgba(117,107,170,0.85)",
    "--time-sidebar-mid":
      stage === "night" ? "rgba(62,53,102,0.92)" : "rgba(192,170,234,0.65)",
    "--time-sidebar-end":
      stage === "night" ? "rgba(42,59,51,0.92)" : "rgba(255,255,234,0.95)",
  };

  return (
    <TimeThemeContext.Provider value={{ stage, palette }}>
      <div className="time-theme-canvas min-h-screen" data-time-theme={stage} style={style}>
        {children}
      </div>
    </TimeThemeContext.Provider>
  );
}

export function useTimeTheme(): TimeThemeContextValue {
  const context = useContext(TimeThemeContext);
  if (!context) {
    throw new Error("useTimeTheme must be used within TimeThemeProvider");
  }
  return context;
}
