import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Syne } from "next/font/google";

const syne = Syne({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });

export default function HomePage() {
  return (
    <div className="relative isolate">
      <section className="relative isolate grid min-h-[calc(100svh-4.5rem)] overflow-hidden">
        <Image
          src="/images/volunteer-with-stray.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-[center_90%] saturate-[0.45] grayscale-[0.35]"
        />
        <div aria-hidden="true" className="landing-hero-overlay absolute inset-0" />

        <div className="relative mx-auto grid w-[82%] max-w-[1180px] items-center gap-8 py-10 md:-translate-y-14 md:grid-cols-[0.95fr_1fr] md:gap-10 md:py-12">
          <div className="max-w-[580px] md:translate-y-9">
            <h1 className={`${syne.className} text-[clamp(1.8rem,3.5vw,3.5rem)] font-bold leading-[1.04] tracking-[-0.025em] text-[#527752]`}>
              Smart Care
              <span className="block text-[#d96b00]">for Campus Strays</span>
            </h1>
            <p className="mt-7 max-w-[570px] text-justify text-[13px] leading-[1.45] text-[#3d291b] sm:text-[15px] sm:leading-[1.4]">
              An automated solar-powered feeding station at Cavite State University - Imus
              Campus. Providing real-time food level telemetry, weather monitoring, and
              transparent community food pledges.
            </p>
            <div className="mt-14 flex flex-wrap gap-6">
              <Link
                href="/dashboard"
                className="inline-flex min-h-10 items-center gap-2 rounded-md bg-[#df6900] px-[22px] text-sm font-bold text-white transition-colors hover:bg-[#bd5900]"
              >
                View Dashboard <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/donate"
                className="inline-flex min-h-10 items-center gap-2 rounded-md bg-[#397f63] px-[22px] text-sm font-bold text-white transition-colors hover:bg-[#2f6d54]"
              >
                Pledge a Food <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <article className="w-full max-w-[min(445px,37vw)] justify-self-end rounded-[28px] border border-[#765238]/75 bg-[#fff9f0]/15 px-6 py-7 text-[#4c321d] backdrop-blur-[1px] sm:px-7 sm:py-8 md:translate-x-5 md:translate-y-10">
            <h2 className="text-center text-lg font-bold uppercase tracking-wide text-[#69431f]">
              Our Solution
            </h2>
            <p className="mt-3 text-justify text-[14px] leading-[1.3] sm:text-[15.5px] sm:leading-[1.35]">
              StraySafe bridges the gap through smart campus animal welfare. By deploying
              automated, solar-powered IoT telemetry stations at key campus locations. We
              ensure consistent, scheduled feeding cycles and real-time water monitoring.
              Combined with our open community transparency platform, students and
              organizations can track restocks, pledge food donations, and unite to keep
              our campus strays safe, fed, and healthy.
            </p>
          </article>
        </div>
      </section>
    </div>
  );
}
