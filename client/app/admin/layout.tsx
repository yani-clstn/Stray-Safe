"use client";

import { getApiBase } from "@/lib/apiBase";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  X,
  UserCircle2,
  LogOut,
  LayoutDashboard,
  SlidersHorizontal,
  HeartHandshake,
  BellRing,
  CalendarClock,
  Settings,
} from "lucide-react";
import {
  getGateRemainingMs,
  hasUnlockedAdminGate,
  setAdminGateUnlocked,
} from "@/lib/adminGate";
import { TimeThemeProvider } from "@/components/TimeThemeProvider";

const API_BASE = getApiBase();
const STORAGE_KEY = "straysafe_admin_prefs";

const NAV_ITEMS = [
  { label: "Overview", href: "/admin/overview", icon: LayoutDashboard },
  { label: "Telemetry Controls", href: "/admin/telemetry", icon: SlidersHorizontal },
  { label: "Pledges", href: "/admin/pledges", icon: HeartHandshake },
  { label: "Reports & Alerts", href: "/admin/reports", icon: BellRing },
  { label: "Schedules", href: "/admin/schedules", icon: CalendarClock },
  { label: "Settings", href: "/admin/settings", icon: Settings },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [adminName, setAdminName] = useState("Administrator");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  const isGatePage = pathname === "/admin";
  const isLoginPage = pathname === "/admin/login";
  const isStandaloneAdminPage = isGatePage || isLoginPage;

  useEffect(() => {
    if (isGatePage) {
      setCheckingAuth(false);
      return;
    }

    if (isLoginPage) {
      if (!hasUnlockedAdminGate()) {
        router.replace("/admin?expired=1");
        return;
      }
      setCheckingAuth(false);

      const remainingMs = getGateRemainingMs();
      const timeoutId = window.setTimeout(() => {
        setAdminGateUnlocked(false);
        router.replace("/admin?expired=1");
      }, remainingMs);

      return () => window.clearTimeout(timeoutId);
    }

    const applySavedPrefs = () => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (parsed?.fullName) setAdminName(parsed.fullName);
        setAvatarUrl(
          typeof parsed?.avatarDataUrl === "string" ? parsed.avatarDataUrl : null
        );
      } catch {
        // Ignore malformed storage
      }
    };

    let active = true;
    setCheckingAuth(true);

    fetch(`${API_BASE}/api/auth/session`, { credentials: "include" })
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        if (!data?.isAdmin || !data?.user?.email) {
          router.replace("/admin");
          return;
        }
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
        const displayName = (saved.fullName ||
          data.user.name ||
          data.user.email.split("@")[0]) as string;
        setAdminName(displayName);
        if (typeof saved.avatarDataUrl === "string") {
          setAvatarUrl(saved.avatarDataUrl);
        }
        setCheckingAuth(false);
      })
      .catch(() => {
        if (active) router.replace("/admin");
      });

    window.addEventListener("straysafe:profile-updated", applySavedPrefs);
    window.addEventListener("storage", applySavedPrefs);

    return () => {
      active = false;
      window.removeEventListener("straysafe:profile-updated", applySavedPrefs);
      window.removeEventListener("storage", applySavedPrefs);
    };
  }, [isGatePage, isLoginPage, router]);

  async function handleSignOut() {
    await fetch(`${API_BASE}/api/admin/auth/logout`, {
      method: "POST",
      credentials: "include",
    }).catch(() => {});
    setAdminGateUnlocked(false);
    router.push("/admin");
  }

  if (isStandaloneAdminPage) {
    return <TimeThemeProvider>{children}</TimeThemeProvider>;
  }

  if (checkingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FFFFEA] text-[#243024] text-sm">
        Verifying administrator session...
      </div>
    );
  }

  const adminLayout = (
    <div className="min-h-screen flex text-[#243024]">
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close admin navigation"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-[#243024]/45 lg:hidden"
        />
      )}

      <aside
        id="admin-sidebar"
        className={`fixed inset-y-0 left-0 z-50 w-64 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        } ${
          collapsed ? "lg:w-20" : "lg:w-64"
        } lg:sticky lg:top-0 lg:z-auto lg:h-screen lg:shrink-0 lg:translate-x-0 bg-[#756BAA] text-[#FFFFEA] flex flex-col transition-all duration-200 select-none`}
      >
        <div
          className={`flex ${collapsed ? "lg:justify-center" : "justify-end"} p-5`}
        >
          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            aria-label="Toggle sidebar"
            aria-expanded={!collapsed}
            className="hidden lg:block p-1.5 rounded-lg hover:bg-white/15 transition"
          >
            <Menu className="w-6 h-6 text-[#FFFFEA]" />
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close admin navigation"
            className="lg:hidden p-1.5 rounded-lg hover:bg-white/15 transition"
          >
            <X className="w-6 h-6 text-[#FFFFEA]" />
          </button>
        </div>

        <div
          className={`px-5 pb-7 flex items-center ${
            collapsed ? "gap-3 lg:justify-center lg:gap-0" : "gap-3"
          }`}
        >
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={adminName}
              className="w-10 h-10 shrink-0 rounded-full object-cover border-2 border-[#C2D198]"
            />
          ) : (
            <UserCircle2 className="w-10 h-10 shrink-0 stroke-[1.75] text-[#C2D198]" />
          )}
          <div className={`leading-tight overflow-hidden ${collapsed ? "lg:hidden" : ""}`}>
            <p className="font-bold text-sm truncate text-[#FFFFEA]">
              {adminName}
            </p>
            <p className="text-xs text-[#C0AAEA]">Administrator</p>
          </div>
        </div>

        <nav className="flex flex-col gap-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                title={collapsed ? item.label : undefined}
                onClick={() => setMobileOpen(false)}
                className={`relative flex items-center ${
                  collapsed
                    ? "gap-3.5 px-6 lg:justify-center lg:gap-0 lg:px-0"
                    : "gap-3.5 px-6"
                } py-3.5 text-sm font-bold transition ${
                  isActive
                    ? "bg-gradient-to-r from-[#C0AAEA]/35 to-transparent text-[#FFFFEA]"
                    : "text-[#FFFFEA]/85 hover:bg-white/10 hover:text-[#FFFFEA]"
                }`}
              >
                {isActive && (
                  <span className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#C2D198] rounded-r" />
                )}
                <Icon className="w-5 h-5 shrink-0 stroke-[2]" />
                <span className={collapsed ? "lg:hidden" : undefined}>
                  {item.label}
                </span>
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              void handleSignOut();
            }}
            title={collapsed ? "Sign Out" : undefined}
            className={`mt-2 flex items-center ${
              collapsed
                ? "gap-3.5 px-6 lg:justify-center lg:gap-0 lg:px-0"
                : "gap-3.5 px-6"
            } py-3.5 text-sm font-bold text-[#FFFFEA]/90 hover:bg-white/10 hover:text-[#FFFFEA] transition`}
          >
            <LogOut className="w-5 h-5 shrink-0 stroke-[2]" />
            <span className={collapsed ? "lg:hidden" : undefined}>Sign Out</span>
          </button>
        </nav>
      </aside>

      <main className="admin-content flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
        <button
          type="button"
          aria-controls="admin-sidebar"
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen(true)}
          className="mb-4 inline-flex items-center gap-2 rounded-xl border border-[#756BAA]/20 bg-white/90 px-3 py-2 text-sm font-semibold text-[#756BAA] shadow-sm lg:hidden"
        >
          <Menu className="h-4 w-4" />
          Admin menu
        </button>
        {children}
      </main>
    </div>
  );

  return <TimeThemeProvider>{adminLayout}</TimeThemeProvider>;
}