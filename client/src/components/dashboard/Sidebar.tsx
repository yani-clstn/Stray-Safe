import {
  Activity,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Gauge,
  HeartHandshake,
  LayoutDashboard,
  PawPrint,
  Radio,
  Utensils,
  X,
} from "lucide-react";
import Link from "next/link";

interface SidebarProps {
  collapsed: boolean;
  mobileOpen: boolean;
  onToggleCollapsed: () => void;
  onToggleMobile: () => void;
}

const dashboardLinks = [
  { label: "Overview", href: "#overview", icon: LayoutDashboard },
  { label: "Sensors", href: "#sensors", icon: Radio },
  { label: "Controls", href: "#controls", icon: Utensils },
  { label: "Activity", href: "#activity", icon: Activity },
];

export default function Sidebar({
  collapsed,
  mobileOpen,
  onToggleCollapsed,
  onToggleMobile,
}: SidebarProps) {
  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onToggleMobile}
          className="fixed inset-0 z-30 bg-[#243024]/50 backdrop-blur-sm md:hidden"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-[#6058a0] bg-[#756BAA] text-[#fff7e9] transition-[width,transform] duration-300 dark:border-[#2d2d5a] dark:bg-[#1a1a2e] md:sticky md:top-0 md:h-screen md:translate-x-0 ${
          collapsed ? "md:w-[76px]" : "md:w-64"
        } ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex h-[76px] items-center justify-between border-b border-white/20 px-5">
          <Link
            href="/dashboard"
            className={`flex min-w-0 items-center gap-3 ${collapsed ? "md:justify-center" : ""}`}
            onClick={() => mobileOpen && onToggleMobile()}
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#FFFFEA] text-[#756BAA] shadow-lg shadow-[#243024]/15">
              <PawPrint className="h-5 w-5" />
            </span>
            <span className={collapsed ? "md:hidden" : ""}>
              <span className="block text-sm font-extrabold tracking-[0.12em] text-white">
                STRAY SAFE
              </span>
              <span className="mt-0.5 block text-[10px] font-medium text-white/70">
                COMMUNITY CARE
              </span>
            </span>
          </Link>
          <button
            type="button"
            aria-label="Close navigation"
            onClick={onToggleMobile}
            className="rounded-lg p-2 text-white/80 hover:bg-white/10 md:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className={`px-3 pt-7 ${collapsed ? "md:px-2" : ""}`}>
          <p
            className={`mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-white/60 ${
              collapsed ? "md:hidden" : ""
            }`}
          >
            Workspace
          </p>
          <nav aria-label="Dashboard sections" className="space-y-1">
            {dashboardLinks.map(({ label, href, icon: Icon }, index) => (
              <a
                key={label}
                href={href}
                onClick={() => mobileOpen && onToggleMobile()}
                title={collapsed ? label : undefined}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
                  collapsed ? "md:justify-center md:px-0" : ""
                } ${
                  index === 0
                    ? "bg-[#FFFFEA] text-[#756BAA]"
                    : "text-white/80 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="h-[18px] w-[18px] shrink-0" />
                <span className={collapsed ? "md:hidden" : ""}>{label}</span>
              </a>
            ))}
          </nav>
        </div>

        <div className={`mt-auto space-y-2 px-3 pb-5 ${collapsed ? "md:px-2" : ""}`}>
          <div
            className={`rounded-2xl border border-white/20 bg-white/10 p-3 ${
              collapsed ? "md:hidden" : ""
            }`}
          >
            <div className="flex items-center gap-2 text-xs font-bold text-white">
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#a7d6a0]" />
              Station online
            </div>
            <p className="mt-1.5 pl-4 text-[10px] leading-relaxed text-white/70">
              Sensors are reporting normally
            </p>
          </div>
          <Link
            href="/contributions"
            title={collapsed ? "Community support" : undefined}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-white/80 transition-colors hover:bg-white/10 hover:text-white ${
              collapsed ? "md:justify-center md:px-0" : ""
            }`}
            onClick={() => mobileOpen && onToggleMobile()}
          >
            <HeartHandshake className="h-[18px] w-[18px] shrink-0" />
            <span className={collapsed ? "md:hidden" : ""}>Community support</span>
          </Link>
          <div className="hidden justify-end md:flex">
            <button
              type="button"
              onClick={onToggleCollapsed}
              aria-label={collapsed ? "Expand navigation" : "Collapse navigation"}
              className="rounded-lg p-2 text-white/70 transition-colors hover:bg-white/10 hover:text-white"
            >
              {collapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </button>
          </div>
          <div className={`flex items-center gap-3 px-3 pt-3 ${collapsed ? "md:justify-center md:px-0" : ""}`}>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-white">
              <CircleHelp className="h-4 w-4" />
            </span>
            <span className={collapsed ? "md:hidden" : ""}>
              <span className="block text-xs font-bold text-white">
                CvSU Imus
              </span>
              <span className="block text-[10px] text-white/65">Station admin</span>
            </span>
            <Gauge className={`ml-auto h-4 w-4 text-white/50 ${collapsed ? "md:hidden" : ""}`} />
          </div>
        </div>
      </aside>
    </>
  );
}
