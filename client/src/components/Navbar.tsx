"use client";

import { useState } from "react";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";

const links = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Features", href: "/features" },
  { label: "How It Works", href: "/how-it-works" },
  { label: "Dashboard", href: "/dashboard" },
  { label: "Live Feed", href: "/dashboard/overview", live: true },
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
        ? "text-[#756BAA] font-bold"
        : "text-[#243024] hover:text-[#756BAA]"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-[#756BAA]/25 bg-[#FFFFEA]/85 backdrop-blur-md">
      <div
        className={`relative mx-auto flex ${
          isDevelopersPage ? "h-[60px] md:translate-x-4" : "h-[72px]"
        } w-[82%] max-w-[1180px] items-center justify-between gap-4`}
      >
        {/* Brand / Logo */}
        <Link
          href="/"
          className="mt-5 flex shrink-0 items-center group"
          aria-label="Stray Safe home"
        >
          <Image
            src="/images/straysafe.png"
            alt="Stray Safe"
            width={240}
            height={240}
            priority
            className="w-[128px] h-auto max-h-none object-contain object-left transition-transform duration-150 group-hover:scale-105"
          />
        </Link>

        {/* Desktop Navigation Links */}
        <nav aria-label="Main navigation" className="hidden items-center gap-4 lg:flex lg:gap-8">
          {(isDevelopersPage ? links.filter(({ href }) => href !== "/") : links).map(
            ({ label, href, live }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setMoreOpen(false)}
                className={`${linkClass(href)} inline-flex items-center gap-1.5 whitespace-nowrap`}
              >
                {live && (
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"
                  />
                )}
                <span>{label}</span>
              </Link>
            )
          )}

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
              className={`absolute right-0 top-full mt-2 w-48 origin-top-right rounded-2xl border border-[#756BAA]/15 bg-[#FFFFEA]/95 p-1.5 shadow-xl shadow-[#243024]/10 backdrop-blur-lg transition-all duration-150 ${
                moreOpen
                  ? "visible translate-y-0 opacity-100"
                  : "invisible -translate-y-1 opacity-0"
              }`}
            >
              {moreLinks.map(({ label, href }) => (
                <Link
                  key={href}
                  role="menuitem"
                  href={href}
                  onClick={() => setMoreOpen(false)}
                  className="block rounded-xl px-3 py-2.5 text-sm font-medium text-[#243024] transition-colors hover:bg-[#C0AAEA]/20 hover:text-[#756BAA]"
                >
                  {label}
                </Link>
              ))}
            </div>
          </div>
        </nav>

        {/* Mobile Menu Button */}
        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((open) => !open)}
            className="rounded-xl border border-[#756BAA]/20 bg-[#FFFFEA] p-2 text-[#756BAA]"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      <div
        className={`overflow-hidden border-t border-[#756BAA]/15 bg-[#FFFFEA]/95 transition-[max-height,opacity] duration-200 lg:hidden ${
          mobileOpen ? "max-h-[560px] opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <nav
          aria-label="Mobile navigation"
          className="mx-auto grid max-w-7xl grid-cols-2 gap-1.5 px-6 py-4"
        >
          {links.map(({ label, href, live }) => (
            <Link
              key={href}
              href={href}
              className={`${linkClass(href)} inline-flex items-center gap-1.5`}
              onClick={() => {
                setMobileOpen(false);
                setMoreOpen(false);
              }}
            >
              {live && (
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"
                />
              )}
              <span>{label}</span>
            </Link>
          ))}
          <p className="col-span-2 px-3 pb-1 pt-3 text-[10px] font-bold uppercase tracking-[0.16em] text-[#4F5E4F]">
            More from Stray Safe
          </p>
          {moreLinks.map(({ label, href }) => (
            <Link
              key={href}
              href={href}
              className={linkClass(href)}
              onClick={() => {
                setMobileOpen(false);
                setMoreOpen(false);
              }}
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}