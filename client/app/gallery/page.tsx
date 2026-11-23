import Image from "next/image";
import { Syne } from "next/font/google";

const headingFont = Syne({ subsets: ["latin"], weight: ["600", "700"] });

interface StrayPolaroid {
  id: number;
  name: string;
  tag: string;
  image: string;
  rotation: string;
  pinRotation: string;
}

const STRAY_POLAROIDS: StrayPolaroid[] = [
  {
    id: 1,
    name: "Mochi",
    tag: "Admin Building",
    image: "/images/cat-surprised.webp",
    rotation: "-rotate-3",
    pinRotation: "rotate-2",
  },
  {
    id: 2,
    name: "Kibble",
    tag: "Main Gate",
    image: "/images/cat-surprised.webp",
    rotation: "rotate-2",
    pinRotation: "-rotate-2",
  },
  {
    id: 3,
    name: "Tofu",
    tag: "CS Courtyard",
    image: "/images/cat-surprised.webp",
    rotation: "-rotate-2",
    pinRotation: "-rotate-3",
  },
  {
    id: 4,
    name: "Biscuit",
    tag: "Library Lawn",
    image: "/images/cat-surprised.webp",
    rotation: "rotate-3",
    pinRotation: "rotate-3",
  },
  {
    id: 5,
    name: "Pebbles",
    tag: "Canteen Area",
    image: "/images/cat-surprised.webp",
    rotation: "-rotate-1",
    pinRotation: "rotate-1",
  },
  {
    id: 6,
    name: "Oreo",
    tag: "Engineering Wing",
    image: "/images/cat-surprised.webp",
    rotation: "-rotate-4",
    pinRotation: "-rotate-2",
  },
];

export default function GalleryPage() {
  // Duplicate the array to create a seamless infinite marquee loop
  const duplicatedPolaroids = [...STRAY_POLAROIDS, ...STRAY_POLAROIDS];

  return (
    <section className="relative min-h-[85vh] w-full overflow-hidden bg-[#FFFFEA] py-12 md:py-16">
      {/* Brand Radial Wisteria/Sage Center Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 45%, rgba(192, 170, 234, 0.5) 0%, rgba(194, 209, 152, 0.35) 40%, rgba(255, 255, 234, 0.95) 75%, #FFFFEA 100%)",
        }}
      />

      {/* Header Section */}
      <div className="relative z-10 mx-auto max-w-3xl px-4 text-center">
        <h1 className={`${headingFont.className} flex flex-wrap items-baseline justify-center gap-x-3 text-3xl font-semibold tracking-[-0.035em] text-[#243024] sm:text-4xl md:text-5xl`}>
          <span>Campus Stray</span>
          <span
            className="text-4xl font-normal not-italic tracking-normal text-[#756BAA] sm:text-4xl md:text-6xl"
            style={{
              fontFamily: "var(--font-script), cursive",
            }}
          >
            Spotlight
          </span>
        </h1>

        <p className="mx-auto mt-2.5 max-w-xl text-xs font-medium leading-relaxed text-[#4F5E4F] sm:text-sm">
          Meet the furry residents cared for by our automated feeding stations and generous student
          donors. Every kibble pledge keeps them healthy, fed, and safe.
        </p>
      </div>

      {/* Gallery Marquee Container */}
      <div className="relative z-10 mt-12 w-full overflow-hidden py-4">
        
        {/* Straight Horizontal Edge-to-Edge String in Grape/Wisteria */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-10 left-0 right-0 z-20 h-1.5 w-full bg-gradient-to-r from-[#756BAA] via-[#C0AAEA] to-[#756BAA] shadow-[0_3px_5px_rgba(36,48,36,0.2)]"
        />

        {/* Scrolling Marquee Track */}
        <div className="animate-marquee flex gap-12 px-6">
          {duplicatedPolaroids.map((cat, index) => (
            <div
              key={`${cat.id}-${index}`}
              className={`group relative flex flex-col items-center transition-transform duration-300 ease-out hover:z-30 hover:scale-105 hover:rotate-0 ${cat.rotation}`}
            >
              {/* Clothespin Positioned Directly on the Straight String */}
              <div className="relative flex flex-col items-center z-30 -mb-3.5">
                <div
                  className={`flex h-10 w-3.5 flex-col items-center justify-between rounded-[2px] border border-[#608460]/60 bg-gradient-to-b from-[#FFFFEA] via-[#C2D198]/80 to-[#C0AAEA]/80 shadow-[0_3px_6px_rgba(36,48,36,0.2)] ${cat.pinRotation}`}
                >
                  <div className="mt-3.5 h-[2px] w-full bg-[#756BAA]" />
                  <div className="mb-1 h-2.5 w-[1px] bg-[#608460]/80" />
                </div>
              </div>

              {/* Polaroid Card */}
              <div className="relative w-44 rounded-[2px] border border-[#C0AAEA]/30 bg-white p-2.5 pb-7 shadow-[0_12px_28px_rgba(36,48,36,0.1)] transition-shadow duration-300 group-hover:shadow-[0_18px_36px_rgba(36,48,36,0.18)] sm:w-40 xl:w-44">
                <div className="relative aspect-square w-full overflow-hidden border border-[#C0AAEA]/20 bg-gradient-to-b from-[#C0AAEA]/30 to-transparent">
                  <Image
                    src={cat.image}
                    alt={cat.name}
                    fill
                    sizes="176px"
                    className="object-contain p-1 transition-transform duration-300 group-hover:scale-105"
                  />
                </div>

                <div className="mt-2 flex items-center justify-between px-0.5 text-[11px] font-medium text-[#4F5E4F]">
                  <span className="font-semibold text-[#243024]">{cat.name}</span>
                  <span className="text-[10px] text-[#4F5E4F]/75">{cat.tag}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}