import { useState, useEffect } from "react";
import { Routes, Route, useNavigate, useLocation } from "react-router-dom";
import {
  PawPrint,
  Sun,
  Moon,
  LayoutDashboard,
  GitCommit,
  HeartHandshake,
  Menu,
  X,
  Activity,
  Sparkles,
  ShieldCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import LandingPage from "./pages/LandingPage";
import DashboardPage from "./pages/DashboardPage";
import ContributionsPage from "./pages/ContributionsPage";
import DonatePage from "./pages/DonatePage";
import AdminPage from "./pages/AdminPage";
import { api } from "./lib/api";

export default function App() {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const isLandingPage = location.pathname === "/";

  const [weather] = useState({
    temp: 30,
    condition: "Clear / Fair Weather",
    isRainy: false,
    isHighHeat: false,
    isLoading: false,
  });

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

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDarkMode]);

  useEffect(() => {
    api.auth.session().then((session) => setIsAdmin(session.isAdmin)).catch(() => setIsAdmin(false));
  }, []);

  return (
    <div className={`min-h-screen flex flex-col ${!isLandingPage ? "md:flex-row" : ""} transition-colors duration-300 font-sans antialiased ${isDarkMode ? "bg-slate-950 text-slate-100" : "bg-[#fbf8f2] text-stone-800"}`}>
      
      {/* Left Sidebar Navigation */}
      {!isLandingPage && (
        <aside className="w-full md:w-60 bg-[#f3a13b] dark:bg-slate-900 border-b md:border-b-0 md:border-r border-orange-900/10 dark:border-slate-800 flex flex-col justify-between p-0 md:sticky md:top-0 md:h-screen shrink-0">
          <div className="space-y-6">
            {/* Logo Header Area */}
            <div
              className="flex items-center gap-3 cursor-pointer group p-4 md:p-5 pb-2"
              onClick={() => navigate("/")}
            >
              <div className="rounded-xl bg-white/90 dark:bg-slate-800 p-2 text-orange-700 dark:text-amber-400 shadow-sm group-hover:scale-105 transition-transform duration-300">
                <PawPrint className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-xs font-black tracking-wider text-orange-950 dark:text-slate-100 leading-tight">
                  STRAY SAFE
                </h1>
                <p className="text-[10px] text-orange-950/70 dark:text-slate-400 font-medium">
                  Cavite State University - Imus Campus
                </p>
              </div>
            </div>

            {/* Navigation Links - Full Width Block Highlights */}
            <nav className="hidden md:flex flex-col gap-0 w-full pt-2">
              <button
                onClick={() => navigate("/dashboard")}
                style={
                  location.pathname === "/dashboard"
                    ? { backgroundColor: "#ffffff", color: "#1c140f" }
                    : undefined
                }
                className={`w-full flex items-center px-5 py-3.5 text-xs font-bold transition-all text-left ${
                  location.pathname === "/dashboard"
                    ? ""
                    : "text-orange-950/80 dark:text-slate-300 hover:bg-white/20 dark:hover:bg-slate-800/50"
                }`}
              >
                <LayoutDashboard className="w-4 h-4 mr-3 shrink-0" /> Dashboard
              </button>

              {isAdmin && <button
                onClick={() => navigate("/admin")}
                style={location.pathname.startsWith("/admin") ? { backgroundColor: "#ffffff", color: "#1c140f" } : undefined}
                className={`w-full flex items-center px-5 py-3.5 text-xs font-bold transition-all text-left ${location.pathname.startsWith("/admin") ? "" : "text-orange-950/80 dark:text-slate-300 hover:bg-white/20 dark:hover:bg-slate-800/50"}`}
              >
                <ShieldCheck className="w-4 h-4 mr-3 shrink-0" /> Admin
              </button>}

              <button
                onClick={() => navigate("/contributions")}
                style={
                  location.pathname === "/contributions"
                    ? { backgroundColor: "#ffffff", color: "#1c140f" }
                    : undefined
                }
                className={`w-full flex items-center px-5 py-3.5 text-xs font-bold transition-all text-left ${
                  location.pathname === "/contributions"
                    ? ""
                    : "text-orange-950/80 dark:text-slate-300 hover:bg-white/20 dark:hover:bg-slate-800/50"
                }`}
              >
                <GitCommit className="w-4 h-4 mr-3 shrink-0" /> Contributions
              </button>

              <button
                onClick={() => navigate("/donate")}
                style={
                  location.pathname === "/donate"
                    ? { backgroundColor: "#ffffff", color: "#1c140f" }
                    : undefined
                }
                className={`w-full flex items-center px-5 py-3.5 text-xs font-bold transition-all text-left ${
                  location.pathname === "/donate"
                    ? ""
                    : "text-orange-950/80 dark:text-slate-300 hover:bg-white/20 dark:hover:bg-slate-800/50"
                }`}
              >
                <HeartHandshake className="w-4 h-4 mr-3 shrink-0" /> Donate Food
              </button>
            </nav>
          </div>

          {/* Mobile Header Toggle */}
          <div className="flex md:hidden items-center justify-between w-full p-4">
            <span className="text-xs font-black text-orange-950 dark:text-slate-100">STRAY SAFE</span>
            <Button
              variant="outline"
              size="icon"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="h-8 w-8 bg-white"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </Button>
          </div>

          {mobileMenuOpen && (
            <div className="md:hidden flex flex-col gap-1 p-4 pt-0 border-t border-amber-900/15">
              <Button variant="ghost" onClick={() => { navigate("/"); setMobileMenuOpen(false); }} className="justify-start font-bold text-xs bg-white/50">
                <Sparkles className="w-3.5 h-3.5 mr-2" /> Home Showcase
              </Button>
              <Button variant="ghost" onClick={() => { navigate("/dashboard"); setMobileMenuOpen(false); }} className="justify-start font-bold text-xs bg-white/50">
                <LayoutDashboard className="w-3.5 h-3.5 mr-2" /> Dashboard
              </Button>
              <Button variant="ghost" onClick={() => { navigate("/contributions"); setMobileMenuOpen(false); }} className="justify-start font-bold text-xs bg-white/50">
                <GitCommit className="w-3.5 h-3.5 mr-2" /> Contributions
              </Button>
              <Button variant="ghost" onClick={() => { navigate("/donate"); setMobileMenuOpen(false); }} className="justify-start font-bold text-xs bg-white/50">
                <HeartHandshake className="w-3.5 h-3.5 mr-2" /> Donate Food
              </Button>
            </div>
          )}
        </aside>
      )}

      {/* Main Content Pane */}
      <div className="flex-1 flex flex-col justify-between min-w-0">
        <div>
          {!isLandingPage && (
            <header className="w-full px-6 py-4 flex items-center justify-end gap-3 border-b border-stone-200/60 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 backdrop-blur-md">
              <button
                onClick={() => setIsDarkMode(!isDarkMode)}
                className="p-2 rounded-full border border-stone-300/80 dark:border-slate-700 bg-white dark:bg-slate-800 text-stone-800 dark:text-slate-200 hover:scale-105 transition-all shadow-sm"
                title="Toggle Theme"
              >
                {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-stone-800" />}
              </button>

              <Badge 
                style={{ backgroundColor: isDarkMode ? "#1e293b" : "#F7F2E7", color: isDarkMode ? "#cbd5e1" : "#5C4628", border: isDarkMode ? "1px solid #334155" : "1px solid #E6DBC9" }}
                className="px-4 py-1 text-xs font-bold rounded-full shadow-none"
              >
                ONLINE
              </Badge>
            </header>
          )}

          <div className={`w-full ${isLandingPage ? "px-4 md:px-12 py-6" : "px-4 py-6 md:px-8 md:py-8"}`}>
            <div className={`${isLandingPage ? "max-w-7xl" : "max-w-5xl"} mx-auto w-full space-y-6`}>
              <main className="space-y-6">
                <Routes>
                  <Route
                    path="/"
                    element={
                      <LandingPage
                        onExploreDashboard={() => navigate("/dashboard")}
                        onDonateClick={() => navigate("/donate")}
                        weather={weather}
                      />
                    }
                  />
                  <Route
                    path="/dashboard"
                    element={
                      <DashboardPage
                        isDarkMode={isDarkMode}
                        station={station}
                        weather={weather}
                        analytics={analytics}
                        alerts={alerts}
                        onNavigateContributions={() => navigate("/contributions")}
                      />
                    }
                  />
                  <Route path="/contributions" element={<ContributionsPage />} />
                  <Route path="/donate" element={<DonatePage isDarkMode={isDarkMode} />} />
                  <Route path="/admin/*" element={<AdminPage />} />
                </Routes>
              </main>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="w-full py-4 px-4 md:px-8 border-t border-stone-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl">
          <div className={`${isLandingPage ? "max-w-7xl" : "max-w-5xl"} mx-auto flex flex-col md:flex-row items-center justify-between gap-3 text-xs`}>
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 rounded-xl border border-amber-600/30 bg-amber-600/15 text-amber-800 dark:text-amber-300">
                <PawPrint className="w-3.5 h-3.5" />
              </div>
              <div>
                <h4 className="font-bold tracking-tight text-xs text-stone-900 dark:text-slate-100">
                  StraySafe Public Transparency Initiative
                </h4>
                <p className="text-stone-500 dark:text-slate-400 font-medium text-[10px]">
                  Empowering community animal welfare through IoT monitoring data.
                </p>
              </div>
            </div>
            <div className="flex items-center font-bold text-emerald-700 dark:text-emerald-400">
              <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl border border-emerald-500/30 bg-emerald-500/15 text-[10px]">
                <Activity className="w-3 h-3 animate-pulse" /> Public Telemetry Active
              </span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}