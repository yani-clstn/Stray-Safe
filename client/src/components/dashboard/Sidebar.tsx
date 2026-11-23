"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutGrid,
  Heart,
  History,
  AlertCircle,
  Menu,
} from "lucide-react";

interface DashboardSidebarProps {
  collapsed?: boolean;
  onToggle?: () => void;
}

const NAV_ITEMS = [
  { label: "Overview", href: "/dashboard", icon: LayoutGrid },
  { label: "Recent Pledges", href: "/dashboard/pledges", icon: Heart },
  { label: "History", href: "/dashboard/history", icon: History },
  { label: "Report a Problem", href: "/dashboard/report", icon: AlertCircle },
];

export default function DashboardSidebar({
  collapsed = false,
  onToggle,
}: DashboardSidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      className={`${
        collapsed ? "w-16" : "w-56 sm:w-60"
      } shrink-0 min-h-full bg-gradient-to-b from-[#756BAA]/75 via-[#C0AAEA]/55 to-[#FFFFEA]/85 backdrop-blur-md border-r border-[#756BAA]/15 transition-all duration-200 flex flex-col`}
    >
      {/* Hamburger Toggle Row */}
      <div className="flex items-center justify-end px-4 pt-5 pb-3">
        <button
          type="button"
          onClick={onToggle}
          aria-label="Toggle sidebar"
          className="rounded-lg p-1.5 text-[#FFFFEA] hover:bg-white/15 transition cursor-pointer"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex flex-col gap-1.5 px-2.5 pb-6">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.href ||
            (item.href === "/dashboard/pledges" && pathname?.startsWith("/dashboard/pledges"));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold transition ${
                isActive
                  ? "bg-white/25 text-[#FFFFEA] shadow-xs"
                  : "text-[#FFFFEA]/90 hover:bg-white/15 hover:text-[#FFFFEA]"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}