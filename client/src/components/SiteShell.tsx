"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";

export default function SiteShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isOperationsPage = pathname === "/dashboard" || pathname.startsWith("/admin");

  return (
    <div className="flex min-h-screen flex-col bg-[#fffaf4] text-[#331b14] transition-colors dark:bg-[#1d1510] dark:text-[#fff7ed]">
      {!isOperationsPage && <Navbar />}
      <main className="flex-1">{children}</main>
      {!isOperationsPage && <Footer />}
    </div>
  );
}
