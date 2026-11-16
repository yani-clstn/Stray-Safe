"use client";

import { useState } from "react";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Features", href: "/features" },
  { label: "How It Works", href: "/how-it-works" },
  { label: "Dashboard", href: "/dashboard" },
  { label: "Donate", href: "/donate" },
];

const moreLinks = [
  { label: "Developers", href: "/developers" },
  { label: "Gallery", href: "/gallery" },
  { label: "Location", href: "/location" },
];

export default function Navbar() {
  const pathname = usePathname();
  const isDevelopersPage = pathname === "/developers";
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  const linkClass = (href: string) =>
    `px-2 py-2 ${isDevelopersPage ? "text-[12px]" : "text-[13px]"} font-medium transition-colors ${
      pathname === href
        ? "text-[#bd5900] font-bold"
        : "text-[#30251d] hover:text-[#bd5900]"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-[#765238]/30 bg-[#fff9f3]/85 backdrop-blur-md">
      <div
        className={`relative mx-auto flex ${isDevelopersPage ? "h-[60px] md:translate-x-4" : "h-[72px]"} w-[82%] max-w-[1180px] items-center justify-between gap-4`}
      >
        {/* Brand / Logo */}
        <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="Stray Safe home">
          <span>
            <span className={`block font-bold leading-tight text-[#30251d] ${isDevelopersPage ? "text-[12px]" : "text-[13px]"}`}>
              Stray Safe
            </span>
            <span className={`block font-medium text-stone-600 ${isDevelopersPage ? "text-[9px]" : "text-[10px]"}`}>
              Cavite State University - Imus City Campus
            </span>
          </span>
        </Link>

        {/* Desktop Navigation Links */}
        <nav aria-label="Main navigation" className="hidden items-center gap-4 md:flex lg:gap-8">
          {(isDevelopersPage ? links.filter(({ href }) => href !== "/") : links).map(({ label, href }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setMoreOpen(false)}
              className={linkClass(href)}
            >
              {label}
            </Link>
          ))}

          {/* More Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setMoreOpen((open) => !open)}
              aria-expanded={moreOpen}
              aria-haspopup="menu"
              className={`${linkClass("/more")} inline-flex items-center gap-1`}
            >
              More
            </button>
            <div
              role="menu"
              className={`absolute right-0 top-full mt-2 w-48 origin-top-right rounded-2xl border border-[#4d2803]/10 bg-[#fffaf4]/95 p-1.5 shadow-xl shadow-[#331b14]/10 backdrop-blur-lg transition-all duration-150 ${
                moreOpen ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0"
              }`}
            >
              {moreLinks.map(({ label, href }) => (
                <Link
                  key={href}
                  role="menuitem"
                  href={href}
                  onClick={() => setMoreOpen(false)}
                  className="block rounded-xl px-3 py-2.5 text-sm font-medium text-stone-700 transition-colors hover:bg-orange-100 hover:text-[#9a4c10]"
                >
                  {label}
                </Link>
              ))}
            </div>
          </div>
        </nav>

        {/* Mobile Menu Button */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((open) => !open)}
            className="rounded-xl border border-[#4d2803]/15 bg-white/70 p-2 text-[#4d2803]"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      <div
        className={`overflow-hidden border-t border-[#4d2803]/10 bg-[#fffaf4]/95 transition-[max-height,opacity] duration-200 md:hidden ${
          mobileOpen ? "max-h-[560px] opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <nav aria-label="Mobile navigation" className="mx-auto grid max-w-7xl grid-cols-2 gap-1.5 px-6 py-4">
          {links.map(({ label, href }) => (
            <Link key={href} href={href} className={linkClass(href)} onClick={() => setMobileOpen(false)}>
              {label}
            </Link>
          ))}
          <p className="col-span-2 px-3 pb-1 pt-3 text-[10px] font-bold uppercase tracking-[0.16em] text-stone-500">
            More from Stray Safe
          </p>
          {moreLinks.map(({ label, href }) => (
            <Link key={href} href={href} className={linkClass(href)} onClick={() => setMobileOpen(false)}>
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}