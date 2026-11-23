import { Great_Vibes, Syne } from "next/font/google";
import { MapPin } from "lucide-react";

const headingFont = Syne({ subsets: ["latin"], weight: ["600", "700"] });
const scriptFont = Great_Vibes({ subsets: ["latin"], weight: "400" });

export default function LocationPage() {
  return (
    <section className="min-h-[calc(100svh-3.75rem)] overflow-hidden bg-[radial-gradient(ellipse_at_50%_42%,_#ffb17a_0%,_#ffc6a4_43%,_#fffaf4_100%)] pb-12">
      <div className="mx-auto w-[90%] max-w-[950px] pt-[clamp(1.5rem,5vh,2.5rem)]">
        {/* Header Section */}
        <header className="text-center">
          <h1
            className={`${headingFont.className} flex flex-wrap items-baseline justify-center gap-x-2.5 text-[clamp(2rem,4vw,2.6rem)] font-semibold tracking-[-0.035em] text-[#397f63]`}
          >
            <span>Where to find us on</span>
            <span
              className={`${scriptFont.className} text-[1.35em] font-normal not-italic tracking-normal text-[#e86b0a]`}
            >
              Campus?
            </span>
          </h1>
          <p className="mx-auto mt-1 max-w-[500px] text-[13px] leading-[1.35] text-[#563a29]">
            Meet the furry residents cared for by our automated feeding stations and generous
            student donors. Every kibble pledge keeps them healthy, fed, and safe.
          </p>
        </header>

        {/* Compact Campus Map Container Card */}
        <div className="relative mt-6 rounded-[28px] border border-[#d48956]/50 bg-[#ffcfae]/40 p-5 shadow-[0_10px_28px_rgba(112,56,16,0.1)] backdrop-blur-sm sm:p-6">
          {/* Inner Map Layout */}
          <div className="relative grid min-h-[320px] grid-cols-1 gap-3 rounded-2xl border border-[#e2a378]/40 bg-white/60 p-4 sm:p-5 md:grid-cols-12">
            {/* Left: New Building */}
            <div className="flex items-center justify-center rounded-xl border border-stone-200/80 bg-white p-3 shadow-sm md:col-span-2">
              <span className="[writing-mode:vertical-lr] rotate-180 text-[11px] font-bold tracking-wider text-[#397f63]">
                New Building
              </span>
            </div>

            {/* Center Area: Tall Gymnasium, Thin Top Gate & Bottom Row */}
            <div className="flex flex-col justify-between gap-3 md:col-span-8">
              {/* Top Row: items-start keeps the gate thin at the top while the gym expands downward */}
              <div className="grid grid-cols-1 items-start gap-3 sm:grid-cols-3">
                {/* Maximized Campus Gymnasium (Spans 2 columns and stretches vertically) */}
                <div className="flex h-36 w-full items-center justify-center rounded-xl border border-stone-200/80 bg-white shadow-sm sm:col-span-2 sm:h-40">
                  <span
                    className={`${headingFont.className} text-sm font-bold text-[#397f63] sm:text-base`}
                  >
                    Campus Gymnasium
                  </span>
                </div>

                {/* Thin Top Campus Gate aligned to the top edge */}
                <div className="flex h-11 items-center justify-center rounded-xl bg-[#397f63] px-3 text-center shadow-sm sm:h-12">
                  <span className="text-[11px] font-bold tracking-wide text-white">
                    Campus Gate
                  </span>
                </div>
              </div>

              {/* Bottom Row: Stray Safe Station, CTMO Bldg, Thin Bottom Gate */}
              <div className="grid grid-cols-1 items-end gap-2.5 sm:grid-cols-3">
                {/* Stray Safe Station Box with Animated Pin */}
                <div className="relative flex h-20 flex-col justify-between overflow-hidden rounded-xl border border-orange-200/80 bg-white p-2.5 shadow-sm">
                  <span className="text-[10px] font-bold text-[#397f63]">Stray Safe Station</span>

                  <div className="absolute bottom-1.5 left-3 flex flex-col items-center">
                    <MapPin className="animate-bounce-slow h-6 w-6 text-[#d65e00] drop-shadow-sm" />
                    <div className="mt-0.5 h-1 w-4 animate-pulse rounded-full bg-stone-300/80" />
                  </div>
                </div>

                {/* CTMO Bldg */}
                <div className="flex h-20 items-center justify-center rounded-xl border border-stone-200/80 bg-white p-2.5 text-center shadow-sm">
                  <span className="text-[11px] font-bold text-[#4c321d]">CTMO Bldg.</span>
                </div>

                {/* Thin Bottom Campus Gate matching the top gate's height */}
                <div className="flex h-11 items-center justify-center rounded-xl bg-[#397f63] px-3 text-center shadow-sm sm:h-12">
                  <span className="text-[11px] font-bold tracking-wide text-white">
                    Campus Gate
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Old Building */}
            <div className="flex items-center justify-center rounded-xl border border-stone-200/80 bg-white p-3 shadow-sm md:col-span-2">
              <span className="[writing-mode:vertical-lr] rotate-180 text-[11px] font-bold tracking-wider text-[#397f63]">
                Old Building
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}