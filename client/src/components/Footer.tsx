import { Heart, MapPin, PawPrint, Radio } from "lucide-react";
import Link from "next/link";

const footerLinks = [
  { label: "About", href: "/about" },
  { label: "Features", href: "/features" },
  { label: "How it works", href: "/how-it-works" },
  { label: "Live dashboard", href: "/dashboard" },
  { label: "Donate food", href: "/donate" },
];

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-[#756BAA]/10 bg-[#f8eee3]/70 dark:border-white/10 dark:bg-[#1a1a2e]">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr] lg:px-8">
        <div>
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#756BAA] text-white">
              <PawPrint className="h-4 w-4" />
            </span>
            <span className="text-sm font-black tracking-[0.08em] text-[#243024] dark:text-white">
              STRAY SAFE
            </span>
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-6 text-stone-600 dark:text-stone-400">
            A campus community initiative using thoughtful technology to keep stray animals fed,
            hydrated, and cared for.
          </p>
          <p className="mt-4 flex items-center gap-1.5 text-xs font-medium text-stone-500 dark:text-stone-400">
            Made with <Heart className="h-3.5 w-3.5 fill-[#756BAA] text-[#756BAA]" /> for campus strays
          </p>
        </div>

        <div>
          <h2 className="text-xs font-extrabold uppercase tracking-[0.15em] text-[#243024] dark:text-[#C0AAEA]">
            Explore
          </h2>
          <ul className="mt-4 space-y-2.5">
            {footerLinks.map(({ label, href }) => (
              <li key={href}>
                <Link href={href} className="text-sm text-stone-600 transition hover:text-[#756BAA] dark:text-stone-400 dark:hover:text-[#C0AAEA]">
                  {label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/contributions" className="text-sm text-stone-600 transition hover:text-[#756BAA] dark:text-stone-400 dark:hover:text-[#C0AAEA]">
                Contributions
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-xs font-extrabold uppercase tracking-[0.15em] text-[#243024] dark:text-[#C0AAEA]">
            Campus station
          </h2>
          <p className="mt-4 flex items-start gap-2.5 text-sm leading-6 text-stone-600 dark:text-stone-400">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#608460]" />
            CvSU Imus Campus, Gate 2
          </p>
          <p className="mt-3 flex items-center gap-2.5 text-sm text-stone-600 dark:text-stone-400">
            <Radio className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
            Public telemetry demo
          </p>
          <p className="mt-5 text-xs text-stone-500 dark:text-stone-500">
            A student-built project for community animal welfare.
          </p>
        </div>
      </div>
      <div className="border-t border-[#756BAA]/10 dark:border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-4 text-xs text-stone-500 dark:text-stone-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <span>© {new Date().getFullYear()} Stray Safe · CvSU Imus Campus</span>
          <Link href="/developers" className="inline-flex items-center gap-1.5 hover:text-[#756BAA] dark:hover:text-[#C0AAEA]">
            Meet the team <PawPrint className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </footer>
  );
}
