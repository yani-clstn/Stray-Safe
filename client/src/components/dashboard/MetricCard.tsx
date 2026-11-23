import type { LucideIcon } from "lucide-react";

interface MetricCardProps {
  label: string;
  value: string;
  detail: string;
  status: string;
  icon: LucideIcon;
  tone: "emerald" | "amber" | "sky" | "violet";
  progress?: number;
}

const toneStyles = {
  emerald: {
    icon: "bg-emerald-50 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300",
    bar: "bg-emerald-500",
    status: "text-emerald-700 dark:text-emerald-300",
  },
  amber: {
    icon: "bg-[#C0AAEA]/20 text-[#756BAA] dark:bg-[#C0AAEA]/10 dark:text-[#C0AAEA]",
    bar: "bg-[#756BAA]",
    status: "text-[#756BAA] dark:text-[#C0AAEA]",
  },
  sky: {
    icon: "bg-sky-50 text-sky-700 dark:bg-sky-400/10 dark:text-sky-300",
    bar: "bg-sky-500",
    status: "text-sky-700 dark:text-sky-300",
  },
  violet: {
    icon: "bg-[#C0AAEA]/20 text-[#756BAA] dark:bg-[#C0AAEA]/10 dark:text-[#C0AAEA]",
    bar: "bg-[#756BAA]",
    status: "text-[#756BAA] dark:text-[#C0AAEA]",
  },
};

export default function MetricCard({
  label,
  value,
  detail,
  status,
  icon: Icon,
  tone,
  progress,
}: MetricCardProps) {
  const styles = toneStyles[tone];

  return (
    <article
      className="group rounded-2xl bg-[#FFFFEA] p-5 shadow-[0_2px_12px_rgba(36,48,36,0.05)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900/70 dark:hover:border-slate-700"
      style={{
        border: "1px solid rgba(192,170,234,0.2)",
      }}
      onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.borderColor = "rgba(192,170,234,0.5)"; }}
      onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = "rgba(192,170,234,0.2)"; }}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#4F5E4F] dark:text-slate-400">
            {label}
          </p>
          <p className="mt-4 text-[30px] font-extrabold leading-none tracking-tight text-[#243024] dark:text-white">
            {value}
          </p>
        </div>
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${styles.icon}`}>
          <Icon className="h-[19px] w-[19px]" />
        </span>
      </div>
      {progress !== undefined && (
        <div
          className="mt-5 h-1.5 overflow-hidden rounded-full bg-[#C0AAEA]/20 dark:bg-slate-800"
          role="progressbar"
          aria-label={`${label} level`}
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className={`h-full rounded-full transition-all duration-500 ${styles.bar}`}
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
      <div className="mt-4 flex items-center justify-between gap-2">
        <p className="truncate text-xs text-[#4F5E4F] dark:text-slate-400">{detail}</p>
        <span className={`shrink-0 text-[10px] font-bold ${styles.status}`}>{status}</span>
      </div>
    </article>
  );
}
