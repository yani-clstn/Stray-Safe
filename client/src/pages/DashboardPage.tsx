import {
  Utensils,
  Droplets,
  Sun,
  Battery,
  BellRing,
  Clock,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import {
  Card,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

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
}

export default function DashboardPage({
  isDarkMode,
  weather,
  alerts,
}: DashboardPageProps) {
  const currentHour = new Date().getHours();
  const isStationOpen = currentHour >= 6 && currentHour < 18;

  const foodConsumptionData = [
    { day: "Sun", amount: 1050, amount2: 300 },
    { day: "Mon", amount: 900, amount2: 300 },
    { day: "Tue", amount: 1200, amount2: 300 },
    { day: "Wed", amount: 1500, amount2: 300 },
    { day: "Thu", amount: 1100, amount2: 300 },
    { day: "Fri", amount: 1350, amount2: 300 },
    { day: "Sat", amount: 1400, amount2: 300 },
  ];

  return (
    <div className="space-y-6">
      {/* Greeting Header */}
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-stone-900 dark:text-slate-100">
            Hi there,{" "}
            <span 
              style={{ fontFamily: "'Great Vibes', cursive" }} 
              className="text-3xl font-normal text-orange-500 dark:text-amber-400 tracking-wide ml-1"
            >
              Bayaning Kabsuhenyo!
            </span>
          </h2>
        </div>
      </div>
      
      {/* Operation Hours & Weather Risk Monitor */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        
        {/* Operation Hours Card */}
        <Card className="rounded-[2rem] border border-stone-300/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm p-6 flex flex-col justify-between">
          <div className="flex items-start justify-between pb-3">
            <div className="flex items-center gap-2.5">
              <Clock className="w-4 h-4 text-stone-700 dark:text-slate-300 shrink-0 mt-0.5" />
              <div>
                <CardTitle className="text-xs font-bold tracking-tight text-stone-900 dark:text-slate-100">
                  Campus Operation Hours:
                </CardTitle>
                <span className="text-[11px] font-semibold text-orange-800/80 dark:text-amber-400">
                  (6:00 A.M. - 6:00 P.M.)
                </span>
              </div>
            </div>

            <Badge 
              style={{ backgroundColor: "#D0EAB5", color: "#2E4E16" }}
              className="px-3.5 py-1 text-[11px] font-bold rounded-full border-0 shadow-none"
            >
              OPEN
            </Badge>
          </div>
          <p className="text-xs text-stone-700 dark:text-slate-300 font-medium leading-relaxed pt-2">
            Station is currently active and open for automated dispensing & student access.
          </p>
        </Card>

        {/* Weather Risk Monitor Card */}
        <Card className="rounded-[2rem] border border-stone-300/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm p-6 flex flex-col justify-between">
          <div className="flex items-start justify-between pb-3">
            <CardTitle className="text-xs font-bold tracking-tight text-stone-900 dark:text-slate-100 max-w-[140px] leading-snug">
              Campus Weather Risk Monitor
            </CardTitle>

            <div 
              style={{ backgroundColor: "#FCE8A6", color: "#4A3B00" }}
              className="px-3.5 py-1 text-[11px] font-semibold rounded-full border-0 shadow-none"
            >
              Clear / Fair Weather • 30°C
            </div>
          </div>
          <p className="text-xs text-stone-700 dark:text-slate-300 font-medium leading-relaxed pt-2">
            Weather conditions at CvSU Imus are optimal. Feeder station operating normally.
          </p>
        </Card>

      </div>

      {/* 4 Sensor Metrics Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Food Stock Card */}
        <Card className="rounded-[2rem] border border-stone-300/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between pb-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-800 dark:text-slate-400">FOOD STOCK</span>
            <Utensils className="w-4 h-4 text-stone-500 dark:text-slate-400" />
          </div>
          <div className="space-y-3">
            <div className="text-3xl font-black text-stone-900 dark:text-slate-100">67%</div>
            <Progress 
              value={67} 
              className="h-1.5 rounded-full bg-stone-100 dark:bg-slate-800 [&>div]:bg-[#D0EAB5]" 
            />
          </div>
        </Card>

        {/* Water Level */}
        <Card className="rounded-[2rem] border border-stone-300/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between pb-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-800 dark:text-slate-400">WATER LEVEL</span>
            <Droplets className="w-4 h-4 text-stone-500 dark:text-slate-400" />
          </div>
          <div className="space-y-3">
            <div className="text-3xl font-black text-stone-900 dark:text-slate-100">51%</div>
            <Progress value={51} className="h-1.5 rounded-full bg-stone-100 dark:bg-slate-800 [&>div]:bg-[#F4D35E]" />
          </div>
        </Card>

        {/* Battery Percentage */}
        <Card className="rounded-[2rem] border border-stone-300/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between pb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-800 dark:text-slate-400 leading-tight max-w-[90px]">
              BATTERY PERCENTAGE
            </span>
            <Battery className="w-4 h-4 text-stone-500 dark:text-slate-400 shrink-0" />
          </div>
          <div className="pt-2">
            <div className="text-3xl font-black text-stone-900 dark:text-slate-100">92%</div>
            <p className="text-[11px] text-stone-600 dark:text-slate-400 font-medium mt-1">
              Optimal Charge State
            </p>
          </div>
        </Card>

        {/* Solar Energy */}
        <Card className="rounded-[2rem] border border-stone-300/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between pb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-800 dark:text-slate-400">
              SOLAR ENERGY
            </span>
            <Sun className="w-4 h-4 text-stone-500 dark:text-slate-400" />
          </div>
          <div className="pt-2">
            <div className="text-3xl font-black text-stone-900 dark:text-slate-100">12.6V</div>
            <p className="text-[11px] text-stone-600 dark:text-slate-400 font-medium mt-1">
              Generating Power
            </p>
          </div>
        </Card>

      </div>

      {/* Weekly Consumption & Station Alerts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        
        {/* Weekly Consumption Chart */}
        <Card className="rounded-[2rem] border border-stone-300/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm p-6">
          <div className="flex items-center justify-between pb-4">
            <div>
              <h3 className="text-xs font-bold tracking-tight text-stone-900 dark:text-slate-100">Weekly Food Amount Consumption</h3>
              <p className="text-[11px] text-stone-500 dark:text-slate-400 font-medium mt-0.5">Estimated amount of pet food dispensed</p>
            </div>
            
            <Badge 
              style={{ backgroundColor: "#D0EAB5", color: "#2E4E16" }}
              className="px-3 py-1 text-[10px] font-semibold rounded-full border-0 shadow-none"
            >
              7-DAY OVERVIEW
            </Badge>
          </div>
          
          <div className="h-52 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={foodConsumptionData}>
                <defs>
                  <linearGradient id="foodGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D0EAB5" stopOpacity={0.6} />
                    <stop offset="95%" stopColor="#D0EAB5" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="foodGradient2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#F59E0B" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" stroke="currentColor" fontSize={10} fontWeight="700" axisLine={false} tickLine={false} dy={4} />
                <YAxis stroke="currentColor" fontSize={10} fontWeight="700" axisLine={false} tickLine={false} domain={[0, 2000]} dx={-4} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    borderRadius: "10px",
                    border: "1px solid #334155",
                    color: "#fff",
                    fontSize: "11px",
                    fontWeight: "bold",
                  }}
                />
                <Area type="monotone" dataKey="amount" stroke="#A8D678" strokeWidth={2.5} fillOpacity={1} fill="url(#foodGradient)" />
                <Area type="monotone" dataKey="amount2" stroke="#F59E0B" strokeWidth={2} fillOpacity={1} fill="url(#foodGradient2)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Station Alerts */}
        <Card className="rounded-[2rem] border border-stone-300/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 pb-4">
              <BellRing className="w-4 h-4 text-stone-700 dark:text-slate-300" />
              <h3 className="text-xs font-bold tracking-tight text-stone-900 dark:text-slate-100">Station Alerts</h3>
            </div>
            <div className="space-y-4 pt-2">
              {alerts.map((alert) => (
                <div key={alert.id} className="space-y-1 text-xs">
                  <div className="flex items-center gap-2 font-bold text-orange-600 dark:text-amber-400">
                    <span className="w-2 h-2 rounded-full bg-orange-500" />
                    <span>{alert.title}</span>
                  </div>
                  <p className="pl-4 font-medium text-stone-600 dark:text-slate-300">{alert.description}</p>
                </div>
              ))}
            </div>
          </div>
        </Card>

      </div>
    </div>
  );
}