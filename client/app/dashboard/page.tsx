"use client";

import { useRouter } from "next/navigation";

import DashboardPage from "@/views/DashboardPage";
import { useTheme } from "@/components/ThemeProvider";

const station = {
  id: "station-01",
  name: "CvSU - Imus",
  subLocation: "Campus Gate 2",
  foodLevel: 78,
  waterLevel: 42,
  batteryPercentage: 92,
  solarVoltage: 12.6,
  status: "online",
  operationHours: "6:00 AM – 6:00 PM",
};

const weather = {
  temp: 30,
  condition: "Clear / Fair Weather",
  isRainy: false,
  isHighHeat: false,
  isLoading: false,
};

const analytics = {
  weeklyVisits: [
    { day: "Mon", visits: 12 },
    { day: "Tue", visits: 19 },
    { day: "Wed", visits: 15 },
    { day: "Thu", visits: 22 },
    { day: "Fri", visits: 28 },
    { day: "Sat", visits: 34 },
    { day: "Sun", visits: 25 },
  ],
};

const alerts = [
  { id: 1, title: "Water Bowl Low", description: "Current level is below 45%. Pump refill cycle queued." },
  { id: 2, title: "Scheduled Feed Executed", description: "Dispensed 150g portion at 12:00 PM." },
];

export default function DashboardRoute() {
  const router = useRouter();
  const { isDarkMode, toggleTheme } = useTheme();

  return (
    <DashboardPage
      isDarkMode={isDarkMode}
      station={station}
      weather={weather}
      analytics={analytics}
      alerts={alerts}
      onNavigateContributions={() => router.push("/contributions")}
      onToggleTheme={toggleTheme}
    />
  );
}
