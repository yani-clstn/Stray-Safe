"use client";

import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Navbar from "@/components/Navbar";
import { TimeThemeProvider } from "@/components/TimeThemeProvider";

const ShellContext = createContext<{ setHideChrome: (hide: boolean) => void }>({
  setHideChrome: () => {},
});

export const useHideShellChrome = () => useContext(ShellContext);

// Add any other valid public top-level routes you create here
const PUBLIC_ROUTES = new Set([
  "/",
  "/about",
  "/features",
  "/how-it-works",
  "/dashboard",
  "/donate",
  "/gallery",
  "/developers",
  "/location",
  "/contributions",
  "/contact",
  "/privacy",
  "/transparency",
]);

export default function SiteShell({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? "/";
  const [forceHideChrome, setForceHideChrome] = useState(false);

  // Reset forced hide state whenever the user navigates to a new route
  useEffect(() => {
    setForceHideChrome(false);
  }, [pathname]);

  const isAdminRoute = pathname.startsWith("/admin");
  const isDashboardRoute =
    pathname === "/dashboard" || pathname.startsWith("/dashboard/");
  const isKnownPublicRoute = PUBLIC_ROUTES.has(pathname) || isDashboardRoute;
  const hideNavbar = forceHideChrome || isAdminRoute || !isKnownPublicRoute;

  const shell = (
    <div
      className={`min-h-screen flex flex-col ${
        isAdminRoute ? "text-[#243024]" : "text-[var(--time-text)]"
      }`}
    >
      {!hideNavbar && <Navbar />}

      <div className="flex-1 flex flex-col">{children}</div>

      <footer className="bg-gradient-to-b from-[#C0AAEA]/20 to-[#FFFFEA] border-t border-[#756BAA]/20 px-6 sm:px-10 py-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#4F5E4F]">
          <div>
            <p className="font-semibold text-[#243024]">
              Stray Safe - IoT Powered Telemetry
            </p>
            <p className="mt-0.5">
              Cavite State University - Imus City Campus
            </p>
            <Link
              href="./dashboard/report"
              className="mt-2.5 inline-block rounded-full border border-[#756BAA]/30 bg-[#FFFFEA] px-3.5 py-1 text-[11px] font-medium text-[#243024] hover:bg-[#C2D198]/35 transition"
            >
              Report a Problem
            </Link>
          </div>

          <div className="sm:text-right space-y-1">
            <div className="flex items-center sm:justify-end gap-3 text-[#4F5E4F]">
              <Link href="/contact" className="hover:text-[#756BAA]">
                Contact
              </Link>
              <span aria-hidden="true">|</span>
              <Link href="/privacy" className="hover:text-[#756BAA]">
                Privacy
              </Link>
              <span aria-hidden="true">|</span>
              <Link href="/transparency" className="hover:text-[#756BAA]">
                Transparency
              </Link>
            </div>
            <p className="text-[11px] text-[#4F5E4F]">
              © 2026 Stray Safe
            </p>
          </div>
        </div>
      </footer>
    </div>
  );

  return (
    <ShellContext.Provider value={{ setHideChrome: setForceHideChrome }}>
      {isAdminRoute ? shell : <TimeThemeProvider>{shell}</TimeThemeProvider>}
    </ShellContext.Provider>
  );
}