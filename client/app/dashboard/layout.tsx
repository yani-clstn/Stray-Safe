"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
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

  return (
    <div className="min-h-screen flex bg-stray-canvas text-[#243024]">
      {/* Left Lavender-to-Ivory Gradient Sidebar */}
      <aside
        className={`${
          collapsed ? "w-20" : "w-64"
        } shrink-0 bg-gradient-to-b from-[#756BAA]/85 via-[#C0AAEA]/65 to-[#FFFFEA]/95 backdrop-blur-md border-r border-[#756BAA]/15 text-[#FFFFEA] flex flex-col transition-all duration-200 select-none`}
      >
        <div className={`flex ${collapsed ? "justify-center" : "justify-end"} p-5 mb-2`}>
          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            aria-label="Toggle sidebar"
            className="p-1.5 rounded-lg hover:bg-white/20 transition cursor-pointer"
          >
            <Menu className="w-6 h-6 text-[#FFFFEA]" />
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
                className={`relative flex items-center ${
                  collapsed ? "justify-center px-0" : "gap-3.5 px-6"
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
                {!collapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 p-6 md:p-8 max-w-6xl w-full mx-auto">
        {children}
      </main>
    </div>
  );
}   