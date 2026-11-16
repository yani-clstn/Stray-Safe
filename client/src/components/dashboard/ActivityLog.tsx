import { Activity, Droplets, Radio, Utensils } from "lucide-react";

export interface ActivityEntry {
  id: number;
  time: string;
  title: string;
  detail: string;
  category: "sensor" | "water" | "food";
}

interface ActivityLogProps {
  entries: ActivityEntry[];
}

const categoryStyles = {
  sensor: "bg-[#e7efe4] text-[#527752] dark:bg-emerald-400/10 dark:text-emerald-300",
  water: "bg-sky-50 text-sky-700 dark:bg-sky-400/10 dark:text-sky-300",
  food: "bg-amber-50 text-amber-700 dark:bg-amber-400/10 dark:text-amber-300",
};

export default function ActivityLog({ entries }: ActivityLogProps) {
  return (
    <section id="activity" className="scroll-mt-24 rounded-2xl border border-[#eadbc7] bg-[#fffaf2] shadow-[0_2px_12px_rgba(76,45,19,0.05)] dark:border-slate-800 dark:bg-slate-900/70">
      <div className="flex items-center justify-between border-b border-[#f0e7db] px-5 py-4 dark:border-slate-800 sm:px-6">
        <div>
          <h2 className="text-sm font-bold text-[#331b14] dark:text-white">Recent activity</h2>
          <p className="mt-1 text-xs text-[#806b5b] dark:text-slate-400">Latest sensor and hardware events</p>
        </div>
        <span className="flex items-center gap-1.5 rounded-full bg-[#f3eadc] px-2.5 py-1 text-[10px] font-bold text-[#806b5b] dark:bg-slate-800 dark:text-slate-400">
          <Activity className="h-3 w-3" />
          LAST 24 HOURS
        </span>
      </div>
      <ul className="divide-y divide-[#f0e7db] dark:divide-slate-800">
        {entries.map((entry) => {
          const Icon = entry.category === "sensor" ? Radio : entry.category === "water" ? Droplets : Utensils;
          return (
            <li key={entry.id} className="flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-[#fbf4e9] dark:hover:bg-slate-800/40 sm:gap-4 sm:px-6">
              <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${categoryStyles[entry.category]}`}>
                <Icon className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-[#493326] dark:text-slate-100">{entry.title}</p>
                <p className="mt-0.5 truncate text-[11px] text-[#806b5b] dark:text-slate-400">{entry.detail}</p>
              </div>
              <time className="shrink-0 text-[10px] font-medium text-slate-400">{entry.time}</time>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
