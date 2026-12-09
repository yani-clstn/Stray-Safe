import { Great_Vibes, Syne } from "next/font/google";

const headingFont = Syne({ subsets: ["latin"], weight: ["600", "700"] });
const scriptFont = Great_Vibes({ subsets: ["latin"], weight: "400" });

const developers = [
  {
    name: "Angel Roselyn H. Cabañal",
    role: "Backend Developer",
    description: "Maintains API and routes integration...",
  },
  {
    name: "Althea Nicole C. Kabigting",
    role: "Frontend & UI/UX Designer",
    description: "Maintains user interface...",
  },
  {
    name: "Carl Jericho Q. Ordoñez",
    role: "Hardware & Embedded Systems Developer",
    description: "Maintains hardware integrations...",
  },
  {
    name: "Gladwyn S. Magno Jr.",
    role: "Hardware & Embedded Systems Developer",
    description: "Maintains hardware integrations...",
  },
];

export default function DevelopersPage() {
  return (
    <section className="min-h-[calc(100svh-3.75rem)] overflow-hidden">
      <div className="mx-auto w-[88%] max-w-[1080px] pb-12 pt-[clamp(2rem,7.8vh,3.25rem)]">
        <header className="text-center">
          <h1
            className={`${headingFont.className} ss-page-title text-[clamp(1.8rem,3.6vw,2.7rem)] text-[var(--time-text)]`}
          >
            The Team Behind{" "}
            <span
              className={`${scriptFont.className} ss-page-script inline-block align-[-0.08em] text-[1.3em] text-[var(--time-accent)]`}
            >
              Stray Safe
            </span>
          </h1>
          <p className="mx-auto mt-2 max-w-[560px] text-sm leading-relaxed text-[var(--time-muted)]">
            Four teammates bringing together thoughtful design, reliable software, and
            embedded technology to support community animal welfare at CvSU Imus.
          </p>
        </header>

        <div
          aria-label="Stray Safe development team"
          className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
        >
          {developers.map(({ name, role, description }) => (
            <article
              key={name}
              className="flex min-h-[min(320px,49vh)] flex-col items-center rounded-[28px] border border-[var(--time-border)] px-4 py-6 text-center shadow-[0_8px_24px_rgba(36,48,36,0.08)] backdrop-blur-md transition-all duration-200 hover:-translate-y-1"
              style={{ backgroundColor: "var(--time-card)", color: "var(--time-text)" }}
            >
              <div
                aria-hidden="true"
                className="h-24 w-24 shrink-0 rounded-full border border-[var(--time-border)] bg-[var(--time-panel)] shadow-inner"
              />
              <h2 className="mt-4 text-[15px] font-bold leading-[1.3]">{name}</h2>
              <p className="mt-2 text-[13px] font-bold leading-snug text-[var(--time-accent)]">{role}</p>
              <p className="mt-3 max-w-[220px] text-[13px] leading-relaxed text-[var(--time-muted)]">
                {description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
