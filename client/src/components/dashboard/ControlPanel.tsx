import { Droplets, LoaderCircle, Power, Utensils } from "lucide-react";

interface ControlPanelProps {
  pumpRunning: boolean;
  dispenserBusy: boolean;
  portionGrams: number;
  onTogglePump: () => void;
  onPortionChange: (portion: number) => void;
  onDispense: () => void;
}

export default function ControlPanel({
  pumpRunning,
  dispenserBusy,
  portionGrams,
  onTogglePump,
  onPortionChange,
  onDispense,
}: ControlPanelProps) {
  return (
    <section id="controls" className="scroll-mt-24">
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#608460] dark:text-[#C2D198]">
            Manual override
          </p>
          <h2 className="mt-1 text-lg font-bold tracking-tight text-[#243024] dark:text-white">
            Station controls
          </h2>
        </div>
        <span className="text-xs text-[#4F5E4F] dark:text-slate-400">Actions are simulated</span>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <article
          className="flex flex-col justify-between gap-6 rounded-2xl bg-[#FFFFEA] p-5 shadow-[0_2px_12px_rgba(36,48,36,0.05)] dark:border-slate-800 dark:bg-slate-900/70 sm:flex-row sm:items-center"
          style={{ border: "1px solid rgba(192,170,234,0.2)" }}
        >
          <div className="flex items-start gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700 dark:bg-sky-400/10 dark:text-sky-300">
              <Droplets className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-sm font-bold text-[#243024] dark:text-white">Water pump</h3>
              <p className="mt-1 max-w-xs text-xs leading-relaxed text-[#4F5E4F] dark:text-slate-400">
                Start a refill cycle for the station water bowl.
              </p>
              <p className={`mt-2 text-[11px] font-bold ${pumpRunning ? "text-sky-700 dark:text-sky-300" : "text-slate-500 dark:text-slate-400"}`}>
                <span className={`mr-1.5 inline-block h-1.5 w-1.5 rounded-full ${pumpRunning ? "animate-pulse bg-sky-500" : "bg-[#C0AAEA]/50 dark:bg-slate-600"}`} />
                {pumpRunning ? "Pump running" : "Pump idle"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onTogglePump}
            aria-pressed={pumpRunning}
            className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 ${
              pumpRunning
                ? "bg-sky-700 text-white hover:bg-sky-800 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
                : "border border-[#C0AAEA]/30 bg-[#FFFFEA] text-[#4F5E4F] hover:border-sky-300 hover:bg-sky-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-sky-800 dark:hover:bg-sky-950/40"
            }`}
          >
            <Power className="h-4 w-4" />
            {pumpRunning ? "Stop pump" : "Start refill"}
          </button>
        </article>

        <article
          className="flex flex-col justify-between gap-6 rounded-2xl bg-[#FFFFEA] p-5 shadow-[0_2px_12px_rgba(36,48,36,0.05)] dark:border-slate-800 dark:bg-slate-900/70 sm:flex-row sm:items-center"
          style={{ border: "1px solid rgba(192,170,234,0.2)" }}
        >
          <div className="flex items-start gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#C0AAEA]/20 text-[#756BAA] dark:bg-amber-400/10 dark:text-amber-300">
              <Utensils className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-sm font-bold text-[#243024] dark:text-white">Food dispenser</h3>
              <p className="mt-1 max-w-xs text-xs leading-relaxed text-[#4F5E4F] dark:text-slate-400">
                Trigger the servo-driven auger for a manual feed.
              </p>
              <label className="mt-3 flex items-center gap-2 text-[11px] font-medium text-[#4F5E4F] dark:text-slate-400">
                Portion
                <select
                  value={portionGrams}
                  onChange={(event) => onPortionChange(Number(event.target.value))}
                  className="rounded-lg border border-[#C0AAEA]/30 bg-[#FFFFEA] px-2 py-1 text-[11px] font-bold text-[#4F5E4F] outline-none transition focus:border-[#756BAA] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  <option value={50}>50 g</option>
                  <option value={100}>100 g</option>
                  <option value={150}>150 g</option>
                </select>
              </label>
            </div>
          </div>
          <button
            type="button"
            onClick={onDispense}
            disabled={dispenserBusy}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#756BAA] px-4 py-2.5 text-xs font-bold text-white transition-all hover:bg-[#6058a0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#756BAA] focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-70"
          >
            {dispenserBusy ? (
              <LoaderCircle className="h-4 w-4 animate-spin" />
            ) : (
              <Utensils className="h-4 w-4" />
            )}
            {dispenserBusy ? "Dispensing..." : `Dispense ${portionGrams} g`}
          </button>
        </article>
      </div>
    </section>
  );
}
