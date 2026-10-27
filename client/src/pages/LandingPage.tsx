import React, { useState } from "react";
import {
  PawPrint,
  Utensils,
  Sun,
  Droplets,
  Battery,
  BellRing,
  Clock,
  ArrowRight,
  HeartHandshake,
  CheckCircle2,
  Sparkles,
  Radio,
  ChevronRight,
  Gift,
  LayoutDashboard,
  GitCommit,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

// --- Google Font Loader Component ---
const GoogleFontLoader = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Great+Vibes&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
    body {
      font-family: 'Plus Jakarta Sans', sans-serif;
    }
    .font-cursive {
      font-family: 'Great Vibes', cursive;
    }
  `}</style>
);

// --- Custom Reusable UI Components with Types ---
interface CardProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

const Card: React.FC<CardProps> = ({ children, className = "", style = {} }) => (
  <div
    style={style}
    className={`rounded-[2rem] border border-stone-300/80 dark:border-amber-800/50 bg-white dark:bg-[#241a14]/80 shadow-sm transition-all duration-300 ${className}`}
  >
    {children}
  </div>
);

interface BadgeProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

const Badge: React.FC<BadgeProps> = ({ children, className = "", style = {} }) => (
  <span
    style={style}
    className={`inline-flex items-center px-3.5 py-1 text-[11px] font-bold rounded-full border-0 shadow-none ${className}`}
  >
    {children}
  </span>
);

interface ButtonProps {
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "outline" | "ghost";
  size?: "sm" | "md" | "lg" | "icon";
  className?: string;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  style?: React.CSSProperties;
  type?: "button" | "submit" | "reset";
}

const Button: React.FC<ButtonProps> = ({
  children,
  variant = "primary",
  size = "md",
  className = "",
  onClick,
  style = {},
  type = "button",
}) => {
  let baseStyle = "inline-flex items-center justify-center font-bold transition-all duration-200 cursor-pointer active:scale-95 disabled:opacity-50 ";
  
  if (size === "sm") baseStyle += "px-3 py-1.5 text-xs rounded-xl ";
  else if (size === "md") baseStyle += "px-5 py-2.5 text-xs md:text-sm rounded-2xl ";
  else if (size === "lg") baseStyle += "px-7 py-3.5 text-sm md:text-base rounded-2xl ";
  else if (size === "icon") baseStyle += "p-2 rounded-xl ";

  if (variant === "primary") baseStyle += "bg-[#f3a13b] hover:bg-[#e08f29] text-stone-950 shadow-md shadow-orange-500/10 ";
  else if (variant === "secondary") baseStyle += "bg-[#D0EAB5] hover:bg-[#bce09b] text-[#2E4E16] ";
  else if (variant === "outline") baseStyle += "border border-stone-300/80 dark:border-amber-800/50 bg-white/60 dark:bg-[#241a14]/60 text-stone-800 dark:text-amber-100 hover:bg-stone-100 dark:hover:bg-[#2b1f17] ";
  else if (variant === "ghost") baseStyle += "text-stone-700 dark:text-amber-200 hover:bg-stone-200/50 dark:hover:bg-amber-900/30 ";

  return (
    <button type={type} style={style} onClick={onClick} className={`${baseStyle} ${className}`}>
      {children}
    </button>
  );
};

interface ProgressProps {
  value?: number;
  className?: string;
  barStyle?: React.CSSProperties;
}

const Progress: React.FC<ProgressProps> = ({ value = 0, className = "", barStyle = {} }) => (
  <div className={`w-full overflow-hidden rounded-full bg-stone-100 dark:bg-amber-950/60 ${className}`}>
    <div
      className="h-full transition-all duration-500 rounded-full"
      style={{ width: `${Math.min(100, Math.max(0, value))}%`, ...barStyle }}
    />
  </div>
);

// --- Dummy Data ---
const stationData = {
  foodLevel: 67,
  waterLevel: 51,
  batteryPercentage: 92,
  solarVoltage: 12.6,
  operationHours: "6:00 A.M. - 6:00 P.M.",
};

const foodConsumptionData = [
  { day: "Sun", amount: 1050, amount2: 300 },
  { day: "Mon", amount: 900, amount2: 300 },
  { day: "Tue", amount: 1200, amount2: 300 },
  { day: "Wed", amount: 1500, amount2: 300 },
  { day: "Thu", amount: 1100, amount2: 300 },
  { day: "Fri", amount: 1350, amount2: 300 },
  { day: "Sat", amount: 1400, amount2: 300 },
];

const alertsList = [
  { id: 1, title: "Water Bowl Low", description: "Current level is below 45%. Auto refill pump triggered." },
  { id: 2, title: "Scheduled Feed Executed", description: "Dispensed 150g portion at 12:00 PM." },
  { id: 3, title: "Solar Charger Active", description: "Generating peak voltage 12.6V under direct sunlight." },
];

const contributionGrid = Array.from({ length: 28 }, (_, i) => ({
  day: i + 1,
  count: [0, 1, 3, 2, 4, 1, 0, 2, 5, 3, 1, 2, 4, 2, 3, 1, 0, 4, 2, 3, 5, 1, 2, 3, 4, 2, 1, 3][i],
}));

// --- DASHBOARD PAGE COMPONENT ---
export function DashboardPage({ weather }: { weather: { temp: number; condition: string; isHighHeat: boolean } }) {
  const currentHour = new Date().getHours();
  const isStationOpen = currentHour >= 6 && currentHour < 18;

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-bold tracking-tight text-stone-900 dark:text-amber-50">
            Hi there,{" "}
            <span className="font-cursive text-3xl md:text-4xl font-normal text-[#d97706] dark:text-[#f3a13b] tracking-wide ml-1">
              Bayaning Kabsuhenyo!
            </span>
          </h2>
          <p className="text-xs text-stone-500 dark:text-amber-300/70 mt-1">
            Real-time IoT Telemetry for Station 01 • CvSU Imus Campus
          </p>
        </div>

        <div className="hidden text-right text-xs text-stone-500 dark:text-amber-300/70 sm:block">
          <p>Last synced: Just now</p>
          <p className="mt-0.5 font-semibold text-emerald-700 dark:text-emerald-400 flex items-center justify-end gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> All systems operational
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Card className="p-6 flex flex-col justify-between">
          <div className="flex items-start justify-between pb-3">
            <div className="flex items-center gap-2.5">
              <Clock className="w-4 h-4 text-stone-700 dark:text-amber-300 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-xs font-bold tracking-tight text-stone-900 dark:text-amber-50">
                  Campus Operation Hours:
                </h3>
                <span className="text-[11px] font-semibold text-orange-800/80 dark:text-amber-400">
                  ({stationData.operationHours})
                </span>
              </div>
            </div>

            <Badge style={{ backgroundColor: "#D0EAB5", color: "#2E4E16" }}>
              {isStationOpen ? "OPEN" : "STANDBY"}
            </Badge>
          </div>
          <p className="text-xs text-stone-700 dark:text-amber-200 font-medium leading-relaxed pt-2">
            Station is currently active and open for automated dispensing & student access.
          </p>
        </Card>

        <Card className="p-6 flex flex-col justify-between">
          <div className="flex items-start justify-between pb-3">
            <h3 className="text-xs font-bold tracking-tight text-stone-900 dark:text-amber-50 max-w-[140px] leading-snug">
              Campus Weather Risk Monitor
            </h3>

            <Badge style={{ backgroundColor: "#FCE8A6", color: "#4A3B00" }}>
              {weather.condition} • {weather.temp}°C
            </Badge>
          </div>
          <p className="text-xs text-stone-700 dark:text-amber-200 font-medium leading-relaxed pt-2">
            {weather.isHighHeat
              ? "High heat index detected! Extra water dispensing cycle recommended."
              : "Weather conditions at CvSU Imus are optimal. Feeder station operating normally."}
          </p>
        </Card>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <Card className="p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between pb-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-800 dark:text-amber-300">FOOD STOCK</span>
            <Utensils className="w-4 h-4 text-stone-500 dark:text-amber-400" />
          </div>
          <div className="space-y-3">
            <div className="text-3xl font-black text-amber-950 dark:text-amber-50">{stationData.foodLevel}%</div>
            <Progress value={stationData.foodLevel} className="h-1.5" barStyle={{ backgroundColor: "#D0EAB5" }} />
          </div>
        </Card>

        <Card className="p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between pb-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-800 dark:text-amber-300">WATER LEVEL</span>
            <Droplets className="w-4 h-4 text-stone-500 dark:text-amber-400" />
          </div>
          <div className="space-y-3">
            <div className="text-3xl font-black text-amber-950 dark:text-amber-50">{stationData.waterLevel}%</div>
            <Progress value={stationData.waterLevel} className="h-1.5" barStyle={{ backgroundColor: "#F4D35E" }} />
          </div>
        </Card>

        <Card className="p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between pb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-800 dark:text-amber-300 leading-tight max-w-[90px]">
              BATTERY PERCENTAGE
            </span>
            <Battery className="w-4 h-4 text-stone-500 dark:text-amber-400 shrink-0" />
          </div>
          <div className="pt-2">
            <div className="text-3xl font-black text-amber-950 dark:text-amber-50">{stationData.batteryPercentage}%</div>
            <p className="text-[11px] text-orange-800/80 dark:text-amber-300 font-medium mt-1">Optimal Charge State</p>
          </div>
        </Card>

        <Card className="p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between pb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-800 dark:text-amber-300">SOLAR ENERGY</span>
            <Sun className="w-4 h-4 text-stone-500 dark:text-amber-400" />
          </div>
          <div className="pt-2">
            <div className="text-3xl font-black text-amber-950 dark:text-amber-50">{stationData.solarVoltage}V</div>
            <p className="text-[11px] text-orange-800/80 dark:text-amber-300 font-medium mt-1">Generating Power</p>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card className="p-6">
          <div className="flex items-center justify-between pb-4">
            <div>
              <h3 className="text-xs font-bold tracking-tight text-stone-900 dark:text-amber-50">Weekly Food Amount Consumption</h3>
              <p className="text-[11px] text-stone-500 dark:text-amber-300 font-medium mt-0.5">Estimated amount of pet food dispensed (g)</p>
            </div>
            <Badge style={{ backgroundColor: "#D0EAB5", color: "#2E4E16" }}>7-DAY OVERVIEW</Badge>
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
                    backgroundColor: "#1e1b18",
                    borderRadius: "10px",
                    border: "none",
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

        <Card className="p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 pb-4">
              <BellRing className="w-4 h-4 text-stone-700 dark:text-amber-300" />
              <h3 className="text-xs font-bold tracking-tight text-stone-900 dark:text-amber-50">Station Alerts</h3>
            </div>
            <div className="space-y-4 pt-2">
              {alertsList.map((alert) => (
                <div key={alert.id} className="space-y-1 text-xs">
                  <div className="flex items-center gap-2 font-bold text-orange-700 dark:text-amber-400">
                    <span className="w-2 h-2 rounded-full bg-orange-600" />
                    <span>{alert.title}</span>
                  </div>
                  <p className="pl-4 font-medium text-stone-600 dark:text-amber-200">{alert.description}</p>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

// --- CONTRIBUTIONS PAGE ---
export function ContributionsPage() {
  return (
    <div className="space-y-6 animate-fadeIn">
      <div>
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-stone-900 dark:text-amber-50">
          Community Contributions Timeline
        </h2>
        <p className="text-xs text-stone-500 dark:text-amber-300/70 mt-1">
          Public log of student and donor cat food restocks at CvSU Imus Campus.
        </p>
      </div>

      <Card className="p-6">
        <h3 className="text-xs font-bold uppercase tracking-wider text-stone-800 dark:text-amber-300 mb-4">
          Restock Pledges Heatmap (October 2026)
        </h3>
        <div className="grid grid-cols-7 gap-2">
          {contributionGrid.map((item) => {
            let bg = "bg-stone-100 dark:bg-amber-950/40";
            if (item.count === 1) bg = "bg-[#e8f5d9] dark:bg-emerald-950";
            if (item.count === 2) bg = "bg-[#D0EAB5] text-[#2E4E16]";
            if (item.count >= 3) bg = "bg-[#8cc652] text-white";
            return (
              <div
                key={item.day}
                className={`h-10 rounded-xl flex flex-col items-center justify-center font-bold text-xs ${bg} transition-all hover:scale-105`}
              >
                <span>{item.day}</span>
                {item.count > 0 && <span className="text-[9px] opacity-80">{item.count} kg</span>}
              </div>
            );
          })}
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300">
              <Gift className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-stone-900 dark:text-amber-50">Total Food Pledged</h4>
              <p className="text-2xl font-black text-amber-700 dark:text-amber-400 mt-0.5">48.5 kg</p>
            </div>
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-300">
              <PawPrint className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-stone-900 dark:text-amber-50">Est. Stray Meals Served</h4>
              <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-0.5">320+ Meals</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

// --- DONATE PAGE ---
export function DonatePage({ onSubmitted }: { onSubmitted?: () => void }) {
  const [donorName, setDonorName] = useState("");
  const [foodType, setFoodType] = useState("Dry Kibble");
  const [amount, setAmount] = useState("1");
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSuccess(true);
    setTimeout(() => {
      setIsSuccess(false);
      if (onSubmitted) onSubmitted();
    }, 2000);
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto animate-fadeIn">
      <div>
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-stone-900 dark:text-amber-50">
          Pledge Cat Food Restock
        </h2>
        <p className="text-xs text-stone-500 dark:text-amber-300/70 mt-1">
          Drop off in-kind cat food at CvSU Imus Gate 2. Our station volunteers will verify and credit your pledge!
        </p>
      </div>

      <Card className="p-6 md:p-8">
        {isSuccess ? (
          <div className="text-center py-8 space-y-3">
            <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto animate-bounce" />
            <h3 className="text-lg font-bold text-stone-900 dark:text-amber-50">Maraming Salamat, Kabsuhenyo!</h3>
            <p className="text-xs text-stone-600 dark:text-amber-200">
              Your donation pledge has been logged. Please bring the items to Gate 2 Security Guard Station.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-stone-700 dark:text-amber-200 mb-1">
                Your Name / Student ID (Optional)
              </label>
              <input
                type="text"
                value={donorName}
                onChange={(e) => setDonorName(e.target.value)}
                placeholder="e.g., Juan Dela Cruz (202310123)"
                className="w-full px-4 py-2.5 rounded-xl border border-stone-300 dark:border-amber-800/60 bg-stone-50 dark:bg-[#1c140f] text-xs font-medium focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 dark:text-amber-200 mb-1">Food Type</label>
                <select
                  value={foodType}
                  onChange={(e) => setFoodType(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-300 dark:border-amber-800/60 bg-stone-50 dark:bg-[#1c140f] text-xs font-medium focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  <option>Dry Kibble (Cat Food)</option>
                  <option>Wet Canned Food</option>
                  <option>Cat Treats / Snacks</option>
                  <option>Clean Drinking Water</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 dark:text-amber-200 mb-1">
                  Pledged Quantity (kg / cans)
                </label>
                <input
                  type="number"
                  min="0.5"
                  step="0.5"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-300 dark:border-amber-800/60 bg-stone-50 dark:bg-[#1c140f] text-xs font-medium focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </div>

            <div className="pt-2">
              <Button type="submit" variant="primary" className="w-full">
                Submit Donation Pledge
              </Button>
            </div>
          </form>
        )}
      </Card>
    </div>
  );
}

// --- LANDING PAGE COMPONENT ---
interface LandingPageProps {
  onExploreDashboard: () => void;
  onDonateClick: () => void;
  weather: { temp: number; condition: string };
}

export default function LandingPage({ onExploreDashboard, onDonateClick, weather }: LandingPageProps) {
  return (
    <div className="space-y-16 md:space-y-24 py-4 md:py-8">
      <GoogleFontLoader />

      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-b from-[#fefaf3] to-[#f7eedf] dark:from-[#2a1e16] dark:to-[#1c140f] border border-amber-900/10 dark:border-amber-800/40 p-6 md:p-12 shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <Badge style={{ backgroundColor: "#D0EAB5", color: "#2E4E16" }}>
              <Radio className="w-3 h-3 mr-1.5 animate-pulse" /> Live IoT Campus Station • Gate 2
            </Badge>

            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-stone-900 dark:text-amber-50 leading-[1.15]">
              Smart Care for Campus Strays{" "}
              <span className="block font-cursive text-4xl sm:text-5xl md:text-6xl text-[#d97706] dark:text-[#f3a13b] font-normal mt-1">
                Bayaning Kabsuhenyo!
              </span>
            </h1>

            <p className="text-stone-600 dark:text-amber-200/80 text-sm md:text-base max-w-xl mx-auto lg:mx-0 leading-relaxed font-medium">
              An automated solar-powered feeding station at Cavite State University - Imus Campus. Providing real-time food level telemetry, weather monitoring, and transparent community food pledges.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-2">
              <Button size="lg" variant="primary" onClick={onExploreDashboard} className="w-full sm:w-auto">
                Explore Live Dashboard <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
              <Button size="lg" variant="secondary" onClick={onDonateClick} className="w-full sm:w-auto">
                Donate Cat Food <HeartHandshake className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>

          {/* Interactive Hero Visual */}
          <div className="lg:col-span-5">
            <Card className="p-6 relative shadow-xl hover:shadow-2xl transition-all duration-300 border-amber-900/20">
              <div className="flex items-center justify-between pb-4 border-b border-stone-200 dark:border-amber-800/40">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-emerald-500 animate-ping" />
                  <span className="text-xs font-extrabold text-stone-900 dark:text-amber-50">STATION #01 - GATE 2</span>
                </div>
                <Badge style={{ backgroundColor: "#D0EAB5", color: "#2E4E16" }}>ACTIVE</Badge>
              </div>

              <div className="space-y-4 py-4">
                <div>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span className="text-stone-700 dark:text-amber-200">Kibble Hopper Reservoir</span>
                    <span className="text-amber-700 dark:text-amber-400">67% Full</span>
                  </div>
                  <Progress value={67} className="h-2" barStyle={{ backgroundColor: "#D0EAB5" }} />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span className="text-stone-700 dark:text-amber-200">Water Basin Level</span>
                    <span className="text-amber-700 dark:text-amber-400">51% Optimal</span>
                  </div>
                  <Progress value={51} className="h-2" barStyle={{ backgroundColor: "#F4D35E" }} />
                </div>

                <div className="p-3 rounded-xl bg-amber-50 dark:bg-[#1c140f] border border-amber-900/10 text-xs space-y-1">
                  <div className="flex justify-between font-bold text-stone-800 dark:text-amber-200">
                    <span>Weather Status</span>
                    <span>{weather.temp}°C {weather.condition}</span>
                  </div>
                  <p className="text-[11px] text-stone-500 dark:text-amber-300">Normal operations under shade shelter.</p>
                </div>
              </div>

              <Button
                variant="outline"
                className="w-full text-xs font-bold"
                onClick={onExploreDashboard}
              >
                Launch Full Telemetry View <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </Card>
          </div>

        </div>
      </section>

      {/* Feature Grid Section */}
      <section className="space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <Badge style={{ backgroundColor: "#FCE8A6", color: "#4A3B00" }}>IoT SYSTEM FEATURES</Badge>
          <h2 className="text-2xl md:text-3xl font-bold text-stone-900 dark:text-amber-50">
            Engineered for Campus Animal Care
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="p-6 space-y-3 hover:-translate-y-1 transition-transform">
            <div className="p-3 w-fit rounded-2xl bg-orange-100 dark:bg-orange-950/60 text-orange-700 dark:text-amber-400">
              <Utensils className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-stone-900 dark:text-amber-50">Automated Dispensing</h3>
            <p className="text-xs text-stone-600 dark:text-amber-200/80 leading-relaxed font-medium">
              Weight sensors and timed triggers dispense calibrated portion sizes preventing food waste.
            </p>
          </Card>

          <Card className="p-6 space-y-3 hover:-translate-y-1 transition-transform">
            <div className="p-3 w-fit rounded-2xl bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400">
              <Sun className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-stone-900 dark:text-amber-50">Off-Grid Solar Power</h3>
            <p className="text-xs text-stone-600 dark:text-amber-200/80 leading-relaxed font-medium">
              12.6V photovoltaic cell & battery system ensure uninterrupted operations.
            </p>
          </Card>

          <Card className="p-6 space-y-3 hover:-translate-y-1 transition-transform">
            <div className="p-3 w-fit rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400">
              <HeartHandshake className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-stone-900 dark:text-amber-50">Community Transparency</h3>
            <p className="text-xs text-stone-600 dark:text-amber-200/80 leading-relaxed font-medium">
              Open public telemetry dashboard allowing students to log cat food restocks.
            </p>
          </Card>
        </div>
      </section>

      {/* CTA Callout */}
      <section className="rounded-[2.5rem] bg-[#f3a13b] text-stone-950 p-8 md:p-12 text-center space-y-6 shadow-lg">
        <h2 className="text-2xl md:text-4xl font-extrabold tracking-tight">
          Ready to See Live Telemetry?
        </h2>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Button size="lg" className="bg-stone-950 text-white hover:bg-stone-800 w-full sm:w-auto" onClick={onExploreDashboard}>
            <LayoutDashboard className="w-4 h-4 mr-2" /> Open Live Dashboard
          </Button>
          <Button size="lg" variant="secondary" className="w-full sm:w-auto" onClick={onDonateClick}>
            <HeartHandshake className="w-4 h-4 mr-2" /> Pledge Food Now
          </Button>
        </div>
      </section>
    </div>
  );
}