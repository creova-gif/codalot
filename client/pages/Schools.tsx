import { Eyebrow, Kicker, PILOT_EMAIL, PillLink } from "@/components/Marketing";

const liveBoard = [
  { name: "Curious Lion", mission: "Giraffe count · M5", pct: 82, color: "bg-mint-dark" },
  { name: "Brave Tembo", mission: "Karibu Arusha · M1", pct: 91, color: "bg-berry" },
  { name: "Swift Kifaru", mission: "Matatu loop · M6", pct: 38, color: "bg-coral" },
  { name: "Happy Twiga", mission: "Mango chase · M4", pct: 77, color: "bg-mint-dark" },
  { name: "Clever Duma", mission: "River crossing · M8", pct: 95, color: "bg-berry" },
];

const proofStats = [
  { value: "20", label: "MISSIONS ON THE TRAIL" },
  { value: "6", label: "LESSON PLANS READY" },
  { value: "0", label: "STUDENT PII REQUIRED" },
  { value: "$0", label: "FOR CLASSROOMS" },
];

const audienceCards = [
  {
    kicker: "FOR SCHOOLS",
    kickerColor: "text-forest",
    chip: "bg-mint text-forest",
    title: "One code, a whole class",
    body: "Kids join with a 5-letter code and a 3-icon passcode — no accounts, no emails. Live roster, goals, and announcements built in.",
  },
  {
    kicker: "FOR TEACHERS",
    kickerColor: "text-berry-deep",
    chip: "bg-lilac/60 text-berry-deep",
    title: "Live board, nudges, family reports",
    body: "Watch progress in real time · gentle hints not grades · six prepared lessons with printable handouts and certificates.",
  },
  {
    kicker: "FOR FAMILIES",
    kickerColor: "text-mint-dark",
    chip: "bg-mint/60 text-mint-dark",
    title: "Progress, not rankings",
    body: "A parent view in plain language — what your kid built and learned, no leaderboards of children.",
  },
];

const privacyChecklist = [
  "Picture-passcode login — no emails or names",
  "Procedural display names — zero PII in rosters",
  "Open source — every line auditable",
  "Self-hostable — student data stays with you",
];

export default function Schools() {
  return (
    <div className="bg-fog font-dmsans">
      {/* Dark hero */}
      <section className="bg-forest-deep">
        <div className="mx-auto flex max-w-[1240px] flex-col items-center gap-12 px-6 pb-14 pt-16 lg:flex-row lg:px-12">
          <div className="flex flex-[1.15] flex-col gap-[22px]">
            <Eyebrow dark>ZERO-PII BY DESIGN · OPEN SOURCE · SELF-HOSTABLE</Eyebrow>
            <h1 className="font-sans text-[40px] font-black leading-[104%] tracking-[-0.03em] text-white sm:text-[58px]">
              Coding that every kid can reach — and every school can trust.
            </h1>
            <p className="max-w-[520px] text-lg leading-[160%] text-[#CFE9DB]">
              Codalot turns CS basics into missions kids beg to finish. Teachers get a live roster,
              goals, and passcode resets — kids get in with a class code, no accounts needed.
            </p>
            <div className="flex flex-wrap gap-3.5">
              <PillLink to="/teach" dark>
                Open the teacher console
              </PillLink>
              <PillLink href={`mailto:${PILOT_EMAIL}?subject=Codalot%20pilot`} variant="outline" dark>
                Book a pilot →
              </PillLink>
            </div>
            <Kicker className="mt-1 text-[#8FBFA8]">NO CARD · NO CONTRACT · KIDS JOIN IN 2 MINUTES</Kicker>
          </div>

          {/* Live-board mockup */}
          <div className="w-full max-w-[520px] shrink-0 rounded-[28px] bg-white p-[26px] shadow-float">
            <div className="mb-3.5 flex items-center justify-between">
              <Kicker className="tracking-[0.12em] text-slate">CLASS DASHBOARD · LIVE</Kicker>
              <Kicker className="text-mint-dark">POLLING ✓</Kicker>
            </div>
            <div className="flex flex-col gap-3.5">
              {liveBoard.map((row) => (
                <div key={row.name} className="flex items-center gap-3">
                  <span className="w-24 shrink-0 truncate text-[13px] font-bold leading-4 text-forest">
                    {row.name}
                  </span>
                  <span className="flex-1 truncate font-mono text-[10px] leading-3 text-slate">{row.mission}</span>
                  <div className="h-2.5 w-[110px] shrink-0 rounded-[5px] bg-fog sm:w-[150px]">
                    <div className={`h-full rounded-[5px] ${row.color}`} style={{ width: `${row.pct}%` }} />
                  </div>
                  <span className="w-8 shrink-0 text-right font-mono text-[11px] leading-3.5 text-forest">
                    {row.pct}%
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-3.5 flex justify-between border-t border-rule pt-2">
              <Kicker className="text-slate">PROCEDURAL NAMES — ZERO PII</Kicker>
              <Kicker className="text-slate">ROOM-AUTH ONLY</Kicker>
            </div>
          </div>
        </div>
      </section>

      {/* Proof strip — honest numbers only */}
      <section className="bg-mint">
        <div className="mx-auto flex max-w-[1240px] flex-wrap justify-between gap-6 px-6 py-[26px] lg:px-12">
          {proofStats.map((s) => (
            <div key={s.label} className="flex flex-col gap-0.5">
              <span className="font-sans text-[28px] font-black leading-[34px] text-forest">{s.value}</span>
              <Kicker className="tracking-[0.08em] text-forest-light">{s.label}</Kicker>
            </div>
          ))}
        </div>
      </section>

      {/* Audience cards */}
      <section className="mx-auto grid max-w-[1240px] gap-5 px-6 pt-12 sm:grid-cols-3 lg:px-12">
        {audienceCards.map((c) => (
          <div key={c.kicker} className="flex flex-col gap-2.5 rounded-3xl border border-rule bg-white p-6">
            <Kicker className={c.kickerColor}>{c.kicker}</Kicker>
            <h3 className="font-sans text-[22px] font-black leading-7 text-forest">{c.title}</h3>
            <p className="text-[13px] leading-[155%] text-slate">{c.body}</p>
            <span className={`mt-auto w-fit rounded-full px-3.5 py-1.5 font-mono text-[10px] leading-3 ${c.chip}`}>
              LEARN MORE →
            </span>
          </div>
        ))}
      </section>

      {/* Privacy band */}
      <section className="mx-6 mt-12 flex max-w-[1240px] flex-col gap-10 rounded-[28px] bg-forest px-8 py-9 md:flex-row md:items-center lg:mx-auto lg:px-10">
        <div className="flex flex-1 flex-col gap-2.5">
          <Kicker className="tracking-[0.12em] text-butter">PRIVACY, FOR THE RECORD</Kicker>
          <h2 className="font-sans text-[28px] font-black leading-[120%] text-white">
            No ads. No profiles. No sale of student data. Written into the product, not just the policy.
          </h2>
          <p className="text-sm leading-[18px] text-mint">
            Kids are only ever a generated name like “Curious Lion 24” — there is nothing personal to leak.
          </p>
        </div>
        <div className="flex w-full flex-col gap-2 md:w-[360px] md:shrink-0">
          {privacyChecklist.map((item) => (
            <div key={item} className="flex items-center rounded-xl bg-forest-light px-4 py-2.5">
              <span className="text-[13px] font-semibold leading-4 text-[#E4F2E8]">✓ {item}</span>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto flex max-w-[1240px] flex-col items-center justify-between gap-6 px-6 py-11 sm:flex-row lg:px-12">
        <div>
          <h3 className="text-center font-sans text-3xl font-black leading-9 tracking-[-0.02em] text-forest sm:text-left">
            One class code from signup to every student coding.
          </h3>
          <p className="mt-1.5 text-center text-sm leading-[18px] text-slate sm:text-left">
            Pilot a class free — we ship the lesson plans, handouts, and certificates.
          </p>
        </div>
        <div className="flex gap-3">
          <PillLink href={`mailto:${PILOT_EMAIL}?subject=Codalot%20pilot`} variant="outline">
            Talk to us → book pilot
          </PillLink>
          <PillLink to="/teach" className="bg-mint-dark text-white">
            Start a class →
          </PillLink>
        </div>
      </section>
    </div>
  );
}
