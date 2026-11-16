import { Bell, Menu, Moon, Sun } from "lucide-react";

interface HeaderProps {
  isDarkMode: boolean;
  stationName: string;
  subLocation: string;
  onToggleTheme: () => void;
  onMenuClick: () => void;
}

export default function Header({
  isDarkMode,
  stationName,
  subLocation,
  onToggleTheme,
  onMenuClick,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 w-full bg-[#fdf8f3]/20 backdrop-blur-md border-b border-black/5">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          aria-label="Open navigation"
          onClick={onMenuClick}
          className="rounded-xl border border-[#eadbc7] p-2 text-[#5c4333] transition-colors hover:bg-[#f4eadb] dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 md:hidden"
        >
          <Menu className="h-4 w-4" />
        </button>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-[#331b14] dark:text-white">
            {stationName}
          </p>
          <p className="mt-0.5 truncate text-xs text-[#806b5b] dark:text-slate-400">
            {subLocation} <span className="px-1 text-slate-300">/</span> Station overview
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <span className="hidden items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[11px] font-bold text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300 sm:flex">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
          STATION ONLINE
        </span>
        <a
          href="#activity"
          aria-label="View recent activity"
          className="relative rounded-xl p-2.5 text-[#806b5b] transition-colors hover:bg-[#f4eadb] hover:text-[#331b14] dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          <Bell className="h-[18px] w-[18px]" />
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-amber-500 ring-2 ring-white dark:ring-slate-950" />
        </a>
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={isDarkMode ? "Switch to light mode" : "Switch to dark mode"}
          className="rounded-xl border border-[#eadbc7] bg-[#fffaf2] p-2.5 text-[#5c4333] shadow-sm transition hover:border-[#c89e73] hover:bg-[#f8f0e5] dark:border-slate-700 dark:bg-slate-900 dark:text-amber-300 dark:hover:border-slate-600 dark:hover:bg-slate-800"
        >
          {isDarkMode ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
        </button>
        <div className="hidden h-9 w-9 items-center justify-center rounded-full bg-amber-100 text-xs font-extrabold text-amber-800 dark:bg-amber-400/15 dark:text-amber-300 sm:flex">
          SS
        </div>
      </div>
    </header>
  );
}
