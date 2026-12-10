"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  X,
  LayoutDashboard,
  HeartHandshake,
  History,
  MessageSquareWarning,
} from "lucide-react";

const PUBLIC_NAV_ITEMS = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "Recent Pledges", href: "/dashboard/pledges", icon: HeartHandshake },
  { label: "History", href: "/dashboard/history", icon: History },
  { label: "Report a Problem", href: "/dashboard/report", icon: MessageSquareWarning },
];

export default function PublicDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen flex">
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close dashboard navigation"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-x-0 bottom-0 top-[72px] z-40 bg-[#243024]/40 lg:hidden"
        />
      )}

      {/* Left Lavender-to-Ivory Gradient Sidebar */}
      <aside
        id="public-dashboard-sidebar"
        className={`fixed left-0 top-[72px] bottom-0 z-50 w-64 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        } ${
          collapsed ? "lg:w-20" : "lg:w-64"
        } lg:sticky lg:top-[72px] lg:z-auto lg:h-[calc(100vh-72px)] lg:shrink-0 lg:translate-x-0 backdrop-blur-md border-r border-[#756BAA]/15 text-[#FFFFEA] flex flex-col transition-all duration-200 select-none`}
        style={{
          backgroundImage:
            "linear-gradient(to bottom, var(--time-sidebar-start), var(--time-sidebar-mid), var(--time-sidebar-end))",
        }}
      >
        <div className={`flex ${collapsed ? "lg:justify-center" : "justify-end"} p-5 mb-2`}>
          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            aria-label="Toggle sidebar"
            aria-expanded={!collapsed}
            className="hidden lg:block p-1.5 rounded-lg hover:bg-white/20 transition cursor-pointer"
          >
            <Menu className="w-6 h-6 text-[#FFFFEA]" />
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close dashboard navigation"
            className="lg:hidden p-1.5 rounded-lg hover:bg-white/20 transition cursor-pointer"
          >
            <X className="w-6 h-6 text-[#FFFFEA]" />
          </button>
        </div>

        <nav className="flex flex-col gap-1.5">
          {PUBLIC_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href ||
              (item.href === "/dashboard" && pathname === "/dashboard/overview");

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
                    ? "bg-white/25 text-[#FFFFEA] shadow-2xs"
                    : "text-[#FFFFEA]/90 hover:bg-white/15 hover:text-[#FFFFEA]"
                }`}
              >
                {isActive && (
                  <span className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#C2D198] rounded-r" />
                )}
                <Icon className="w-5 h-5 shrink-0 stroke-[2]" />
                <span className={collapsed ? "lg:hidden" : undefined}>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
        <button
          type="button"
          aria-controls="public-dashboard-sidebar"
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen(true)}
          className="mb-4 inline-flex items-center gap-2 rounded-xl border border-[#756BAA]/20 bg-white/90 px-3 py-2 text-sm font-semibold text-[#756BAA] shadow-sm lg:hidden"
        >
          <Menu className="h-4 w-4" />
          Dashboard menu
        </button>
        {children}
      </main>
    </div>
  );
}   