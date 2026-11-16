import type { Metadata } from "next";
import Link from "next/link";
import { Clock3, ExternalLink, MapPin, Navigation, Wifi } from "lucide-react";

import LocationMap from "@/components/LocationMap";
import SectionIntro from "@/components/SectionIntro";

export const metadata: Metadata = { title: "Location" };

const directionsUrl = "https://www.google.com/maps/search/?api=1&query=Cavite+State+University+Imus+Campus+Gate+2";

export default function LocationPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="grid items-end gap-6 lg:grid-cols-[1fr_auto]">
        <SectionIntro
          eyebrow="Find the station"
          title={<>Where to find us on campus.</>}
          description="Stray Safe Station 01 is located at Cavite State University - Imus Campus, near Gate 2. Visit during campus operating hours to support the station."
        />
        <Link
          href={directionsUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#527752] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#416541]"
        >
          Get directions <ExternalLink className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-9 grid gap-5 lg:grid-cols-[1.4fr_0.7fr]">
        <LocationMap />
        <aside className="space-y-4">
          <section className="rounded-[24px] border border-[#4d2803]/10 bg-white/80 p-5 shadow-sm dark:border-white/10 dark:bg-white/[0.03] sm:p-6">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f7eadc] text-[#c06204] dark:bg-amber-400/10 dark:text-amber-300">
              <MapPin className="h-5 w-5" />
            </span>
            <p className="mt-5 text-[10px] font-extrabold uppercase tracking-[0.17em] text-[#c06204]">Station 01</p>
            <h2 className="mt-2 text-xl font-black text-[#331b14] dark:text-white">CvSU Imus Campus</h2>
            <p className="mt-2 text-sm leading-6 text-stone-600 dark:text-stone-400">
              Campus Gate 2, beside the caretaker shelter.
            </p>
            <dl className="mt-5 space-y-3 border-t border-[#4d2803]/10 pt-4 dark:border-white/10">
              <div className="flex items-center justify-between gap-3 text-xs">
                <dt className="flex items-center gap-2 text-stone-500 dark:text-stone-400"><Navigation className="h-3.5 w-3.5" /> Landmark</dt>
                <dd className="font-bold text-[#331b14] dark:text-white">Campus Gate 2</dd>
              </div>
              <div className="flex items-center justify-between gap-3 text-xs">
                <dt className="flex items-center gap-2 text-stone-500 dark:text-stone-400"><Clock3 className="h-3.5 w-3.5" /> Access hours</dt>
                <dd className="font-bold text-[#331b14] dark:text-white">6:00 AM – 6:00 PM</dd>
              </div>
              <div className="flex items-center justify-between gap-3 text-xs">
                <dt className="flex items-center gap-2 text-stone-500 dark:text-stone-400"><Wifi className="h-3.5 w-3.5" /> Station status</dt>
                <dd className="font-bold text-emerald-700 dark:text-emerald-300">Online</dd>
              </div>
            </dl>
          </section>
          <section className="rounded-[24px] border border-[#527752]/15 bg-[#edf3e9] p-5 dark:border-emerald-900/50 dark:bg-emerald-950/20">
            <h2 className="text-sm font-extrabold text-[#345638] dark:text-emerald-200">Planning a drop-off?</h2>
            <p className="mt-2 text-xs leading-5 text-[#526b52] dark:text-emerald-100/70">
              Submit a food pledge before visiting so a campus volunteer can help coordinate the handoff.
            </p>
            <Link href="/donate" className="mt-4 inline-flex text-xs font-bold text-[#416541] underline underline-offset-4 dark:text-emerald-300">
              Pledge a donation
            </Link>
          </section>
        </aside>
      </div>
    </div>
  );
}
