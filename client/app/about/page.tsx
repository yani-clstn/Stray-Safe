import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Syne } from "next/font/google";

const syne = Syne({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });

export default function AboutPage() {
  return (
    <div className="relative isolate">
      <section className="relative isolate flex min-h-[calc(100svh-4.5rem)] items-center overflow-hidden">
        <Image
          src="/images/volunteer-with-stray.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-[center_90%] saturate-[0.45] grayscale-[0.35]"
        />
        <div aria-hidden="true" className="landing-hero-overlay absolute inset-0" />

        {/* Centered Layout Container */}
        <div className="relative mx-auto flex w-[88%] max-w-[1020px] flex-col items-center justify-center py-8 text-center md:py-10">
          {/* Centered Heading */}
          <div className="mb-8">
            <h1
              className={`${syne.className} text-[clamp(2rem,3.8vw,3.4rem)] font-bold leading-[1.06] tracking-[-0.025em] text-[#243024]`}
            >
              Our Care, <span className="text-[#756BAA]">Our Mission</span>
            </h1>
          </div>

          {/* Side-by-Side Cards */}
          <div className="grid w-full grid-cols-1 gap-6 md:grid-cols-2 md:gap-8">
            {/* Card 1: The Challenge */}
            <article className="flex flex-col justify-start rounded-[28px] border border-[rgba(117,107,170,0.2)] bg-[rgba(255,255,234,0.7)] px-7 py-6 text-[#243024] backdrop-blur-[1px] sm:px-9 sm:py-7">
              <h2 className="text-center text-lg font-bold uppercase tracking-wide text-[#243024]">
                THE CHALLENGE
              </h2>
              <p className="mt-4 text-justify text-[14px] leading-[1.45] sm:text-[15px]">
                Stray animals on university campuses face constant uncertainty,
                often struggling to find dependable food sources, clean water,
                and regular care. Managing campus strays humanely is a collective
                challenge that requires sustainable, daily attention rather than
                sporadic efforts.
              </p>
            </article>

            {/* Card 2: Our Solution */}
            <article className="flex flex-col justify-start rounded-[28px] border border-[rgba(117,107,170,0.2)] bg-[rgba(255,255,234,0.7)] px-7 py-6 text-[#243024] backdrop-blur-[1px] sm:px-9 sm:py-7">
              <h2 className="text-center text-lg font-bold uppercase tracking-wide text-[#243024]">
                OUR SOLUTION
              </h2>
              <p className="mt-4 text-justify text-[14px] leading-[1.45] sm:text-[15px]">
                StraySafe bridges the gap through smart campus animal welfare. By
                deploying automated, solar-powered IoT telemetry stations at key
                campus locations, we ensure consistent, scheduled feeding cycles
                and real-time water monitoring. Combined with our open community
                transparency platform, students and organizations can track
                restocks, pledge food donations, and unite to keep our campus
                strays safe, fed, and healthy.
              </p>
            </article>
          </div>

          {/* Centered CTA Buttons */}
          <div className="mt-9 flex flex-wrap items-center justify-center gap-6">
            <Link
              href="/dashboard"
              className="inline-flex min-h-10 items-center gap-2 rounded-md bg-[#756BAA] px-[22px] text-sm font-bold text-white transition-colors hover:bg-[#6058a0]"
            >
              View Dashboard <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/donate"
              className="inline-flex min-h-10 items-center gap-2 rounded-md bg-[#608460] px-[22px] text-sm font-bold text-white transition-colors hover:bg-[#527252]"
            >
              Pledge a Food <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
