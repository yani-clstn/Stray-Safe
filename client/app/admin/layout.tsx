"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  UserCircle2,
  LogOut,
  LayoutDashboard,
  SlidersHorizontal,
  HeartHandshake,
  BellRing,
  CalendarClock,
} from "lucide-react";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

const NAV_ITEMS = [
  { label: "Overview", href: "/admin/overview", icon: LayoutDashboard },
  { label: "Telemetry Controls", href: "/admin/telemetry", icon: SlidersHorizontal },
  { label: "Pledges", href: "/admin/pledges", icon: HeartHandshake },
  { label: "Reports & Alerts", href: "/admin/reports", icon: BellRing },
  { label: "Schedules", href: "/admin/schedules", icon: CalendarClock },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [adminName, setAdminName] = useState("Coordinator");
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE}/api/auth/session`, { credentials: "include" })
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        if (!data?.isAdmin || !data?.user?.email) {
          router.replace("/admin-login");
          return;
        }
        const displayName = (data.user.name || data.user.email.split("@")[0]) as string;
        setAdminName(displayName);
        setCheckingAuth(false);
      })
      .catch(() => {
        if (active) router.replace("/admin-login");
      });

    return () => {
      active = false;
    };
  }, [router]);

  async function handleSignOut() {
    await fetch(`${API_BASE}/api/admin/auth/logout`, {
      method: "POST",
      credentials: "include",
    }).catch(() => {});
    router.push("/admin-login");
  }

  if (checkingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FFFFEA] text-[#243024] text-sm">
        Verifying coordinator session...
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-stray-canvas text-[#243024]">
      {/* Left Dusty Grape Sidebar */}
      <aside
        className={`${
          collapsed ? "w-20" : "w-64"
        } shrink-0 bg-[#756BAA] text-[#FFFFEA] flex flex-col transition-all duration-200 select-none`}
      >
        {/* Hamburger Toggle */}
        <div className={`flex ${collapsed ? "justify-center" : "justify-end"} p-5`}>
          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            aria-label="Toggle sidebar"
            className="p-1.5 rounded-lg hover:bg-white/15 transition"
          >
            <Menu className="w-6 h-6 text-[#FFFFEA]" />
          </button>
        </div>

        {/* Profile Block */}
        <div
          className={`px-5 pb-7 flex items-center ${
            collapsed ? "justify-center" : "gap-3"
          }`}
        >
          <UserCircle2 className="w-10 h-10 shrink-0 stroke-[1.75] text-[#C2D198]" />
          {!collapsed && (
            <div className="leading-tight overflow-hidden">
              <p className="font-bold text-sm truncate text-[#FFFFEA]">{adminName}</p>
              <p className="text-xs text-[#C0AAEA]">Administrator</p>
            </div>
          )}
        </div>

        {/* Navigation Links + Sign Out right below Schedules */}
        <nav className="flex flex-col gap-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                title={collapsed ? item.label : undefined}
                className={`relative flex items-center ${
                  collapsed ? "justify-center px-0" : "gap-3.5 px-6"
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
                {!collapsed && <span>{item.label}</span>}
              </Link>
            );
          })}

          <button
            type="button"
            onClick={handleSignOut}
            title={collapsed ? "Sign Out" : undefined}
            className={`mt-2 flex items-center ${
              collapsed ? "justify-center px-0" : "gap-3.5 px-6"
            } py-3.5 text-sm font-bold text-[#FFFFEA]/90 hover:bg-white/10 hover:text-[#FFFFEA] transition`}
          >
            <LogOut className="w-5 h-5 shrink-0 stroke-[2]" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </nav>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 p-6 md:p-8 max-w-6xl w-full mx-auto">
        {children}
      </main>
    </div>
  );
}