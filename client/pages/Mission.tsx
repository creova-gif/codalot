import { Eyebrow, GITHUB_URL, Kicker, PILOT_EMAIL, PillLink } from "@/components/Marketing";

const heroStats = [
  { value: "5–19", label: "AGES SERVED" },
  { value: "2", label: "LANGUAGES · EN + SW" },
  { value: "0", label: "DEVICES NEEDED TO START" },
  { value: "MIT", label: "LICENSE · OPEN" },
];

const sdgTargets = [
  {
    target: "TARGET 4.4",
    title: "Relevant ICT skills",
    quote: "“Substantially increase the number of youth who have relevant skills, including technical and vocational skills, for employment.”",
    answer: "→ Coding literacy from age 5, in their language.",
  },
  {
    target: "TARGET 4.B",
    title: "Training educators",
    quote: "“Expand the supply of qualified teachers in developing countries through international cooperation.”",
    answer: "→ Teacher console + facilitator kits, free forever.",
  },
  {
    target: "TARGET 4.5",
    title: "Equal access",
    quote: "“Eliminate gender disparities and ensure equal access to all levels of education and vocational training.”",
    answer: "→ Phone-first, offline-first, works on what they have.",
  },
];

const roadmap = [
  { when: "NOW", item: "Missions 1–20 · class mode · teacher console · EN + SW", status: "SHIPPED", statusClass: "text-mint-dark" },
  { when: "NEXT", item: "More translations · deeper homework packs · richer parent view", status: "IN PROGRESS", statusClass: "text-mint-dark" },
  { when: "LATER", item: "District dashboard · offline progress fallback", status: "PLANNED", statusClass: "text-slate" },
  { when: "2026", item: "Curriculum alignment · multi-school pilots", status: "PROPOSED", statusClass: "text-slate" },
];

export default function Mission() {
  return (
    <div className="bg-forest-deep font-dmsans">
      {/* Centered hero */}
      <section className="mx-auto flex max-w-[1240px] flex-col items-center gap-[26px] px-6 py-16 text-center lg:px-12">
        <Eyebrow dark className="tracking-[0.14em]">
          UN SDG 4 — QUALITY EDUCATION
        </Eyebrow>
        <h1 className="max-w-[900px] font-sans text-[44px] font-black leading-[105%] tracking-[-0.03em] text-white sm:text-[64px]">
          Every child, a builder of their digital world.
        </h1>
        <p className="max-w-[620px] text-lg leading-[160%] text-[#CFE9DB]">
          90 million children in East Africa will grow up surrounded by technology. Most will only
          ever consume it. We're here to change who gets to create.
        </p>
        <div className="mt-2 flex flex-wrap items-stretch justify-center gap-8 sm:gap-10">
          {heroStats.map((s, i) => (
            <div key={s.label} className="flex items-center gap-8 sm:gap-10">
              {i > 0 && <span className="hidden w-px bg-mint/30 sm:block" />}
              <div className="flex flex-col items-center gap-1">
                <span className="font-sans text-[40px] font-black leading-[48px] tracking-[-0.02em] text-butter">
                  {s.value}
                </span>
                <Kicker className="tracking-[0.1em] text-mint">{s.label}</Kicker>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SDG targets */}
      <section className="mx-auto grid max-w-[1240px] gap-5 px-6 pb-14 sm:grid-cols-3 lg:px-12">
        {sdgTargets.map((t) => (
          <div key={t.target} className="flex flex-col gap-3 rounded-3xl border border-mint/20 bg-forest p-[26px]">
            <Kicker className="tracking-[0.12em] text-butter">{t.target}</Kicker>
            <h3 className="font-sans text-xl font-black leading-[125%] text-white">{t.title}</h3>
            <p className="text-sm leading-[160%] text-[#CFE9DB]">{t.quote}</p>
            <span className="mt-auto text-[13px] leading-4 text-mint">{t.answer}</span>
          </div>
        ))}
      </section>

      {/* Public roadmap */}
      <section className="mx-6 mb-14 flex max-w-[1240px] flex-col gap-10 rounded-[28px] border border-mint/20 bg-[#0A1F1A] p-8 sm:p-12 lg:mx-auto lg:flex-row lg:gap-12">
        <div className="flex w-[240px] shrink-0 flex-col gap-1.5">
          <Kicker className="tracking-[0.12em] text-mint">PUBLIC ROADMAP</Kicker>
          <h3 className="font-sans text-[26px] font-black leading-[115%] tracking-[-0.02em] text-white">
            Built in the open, shipped by the community.
          </h3>
        </div>
        <div className="flex-1">
          {roadmap.map((r, i) => (
            <div
              key={r.when}
              className={`flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:gap-4 ${
                i < roadmap.length - 1 ? "border-b border-mint/15" : ""
              }`}
            >
              <span className="w-16 shrink-0 font-mono text-[11px] leading-3.5 text-butter">{r.when}</span>
              <span className="flex-1 text-[15px] font-semibold leading-[18px] text-white">{r.item}</span>
              <Kicker className={`sm:ml-auto ${r.statusClass}`}>{r.status}</Kicker>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto flex max-w-[1240px] flex-col items-center justify-between gap-6 border-t border-mint/20 px-6 py-8 sm:flex-row lg:px-12">
        <div className="flex flex-col gap-1 text-center sm:text-left">
          <h3 className="font-sans text-2xl font-black leading-[30px] tracking-[-0.02em] text-white">
            Education is a right. So is building.
          </h3>
          <p className="text-sm leading-[18px] text-[#CFE9DB]">Partner with us, or fork it and run.</p>
        </div>
        <div className="flex gap-3">
          <PillLink href={`mailto:${PILOT_EMAIL}?subject=Codalot%20partnership`} variant="outline" dark>
            Partner with us
          </PillLink>
          <PillLink href={GITHUB_URL} dark>
            Star on GitHub →
          </PillLink>
        </div>
      </section>
    </div>
  );
}
