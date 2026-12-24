import { Eyebrow, GITHUB_URL, Kicker, PillLink } from "@/components/Marketing";

const contributePaths = [
  {
    kicker: "FOR ENGINEERS",
    kickerColor: "text-mint-dark",
    title: "Ship the platform",
    body: "Blockly missions, offline sync, the voxel world, bilingual EN/SW content. TypeScript + React — PRs welcome.",
    cta: "GOOD FIRST ISSUE →",
    href: `${GITHUB_URL}/issues`,
  },
  {
    kicker: "FOR TEACHERS & TRANSLATORS",
    kickerColor: "text-berry",
    title: "Write the lessons",
    body: "Lessons with local stories — boda bodas, markets, wildlife. Help translate to Kiswahili, Luganda, Amharic.",
    cta: "LESSON TEMPLATE →",
    href: `${GITHUB_URL}/blob/main/CONTRIBUTING.md`,
  },
  {
    kicker: "FOR DESIGNERS & DOCS",
    kickerColor: "text-coral",
    title: "Shape the kit",
    body: "Icon sets, printable worksheets, the brand kit itself. Everything a school needs to run a club — free to print.",
    cta: "DESIGN KIT →",
    href: GITHUB_URL,
  },
];

const sdgPoints = [
  "Self-host: pnpm build && pnpm start — one box",
  "Translate: community l10n workflow",
  "Extend: lesson packs & mission content",
  "Audit: privacy & safety in the open",
];

export default function OpenSource() {
  return (
    <div className="bg-fog font-dmsans">
      {/* Hero */}
      <section className="mx-auto flex max-w-[1240px] flex-col items-start gap-14 px-6 pb-16 pt-14 lg:flex-row lg:px-12">
        <div className="flex flex-[1.2] flex-col gap-[22px]">
          <Eyebrow>MIT LICENSE · SDG 4 · BUILT IN PUBLIC</Eyebrow>
          <h1 className="font-sans text-[40px] font-black leading-[104%] tracking-[-0.03em] text-forest sm:text-[58px]">
            Every kid deserves the source code too.
          </h1>
          <p className="max-w-[560px] text-lg leading-[160%] text-slate">
            Codalot is free, open source, and built to be shaped by the communities that use it. A
            school in Arusha can fork it, teach it, and ship their fix back upstream — the same day.
          </p>
          <div className="flex flex-wrap gap-3.5">
            <PillLink href={GITHUB_URL}>Browse the repo</PillLink>
            <PillLink href={`${GITHUB_URL}/blob/main/CONTRIBUTING.md`} variant="outline">
              Read CONTRIBUTING.md
            </PillLink>
          </div>
          <Kicker className="mt-1 text-slate">PUBLIC REPO · PRs WELCOME</Kicker>
        </div>

        {/* Repo card */}
        <div className="w-full max-w-[480px] shrink-0 rounded-[28px] border border-rule bg-white p-[26px]">
          <div className="mb-3 flex items-center justify-between">
            <Kicker className="tracking-[0.12em] text-slate">CREOVA-GIF / CODALOT</Kicker>
            <Kicker className="text-mint-dark">PUBLIC</Kicker>
          </div>
          <div className="mb-3 flex flex-wrap gap-2">
            {["★ Star it", "⑂ Fork it", "MIT license", "TypeScript · React"].map((chip) => (
              <span key={chip} className="rounded-lg bg-fog px-2.5 py-[5px] font-mono text-[10px] leading-3 text-forest">
                {chip}
              </span>
            ))}
            <a
              href={`${GITHUB_URL}/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22`}
              target="_blank"
              rel="noreferrer"
              className="rounded-lg bg-mint px-2.5 py-[5px] font-mono text-[10px] leading-3 text-forest hover:underline"
            >
              good first issues
            </a>
          </div>
          <div className="mb-3 h-px bg-rule" />
          <div className="flex flex-col gap-2">
            <Kicker className="tracking-[0.12em] text-slate">README.md — FIRST LINES</Kicker>
            <div className="rounded-xl bg-fog px-4 py-3.5">
              <pre className="whitespace-pre-wrap font-mono text-xs leading-[170%] text-forest">
{`# Codalot: Creative Coding & Spatial
Learning Studio for Kids
Free · Open source · Ages 5–19 🌱`}
              </pre>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between">
            <Kicker className="text-[9px] text-slate">LICENSE: MIT</Kicker>
            <Kicker className="text-[9px] text-slate">TESTS: 167 PASSING ✓</Kicker>
          </div>
        </div>
      </section>

      {/* Contribute paths */}
      <section className="mx-auto grid max-w-[1240px] gap-5 px-6 pb-14 sm:grid-cols-3 lg:px-12">
        {contributePaths.map((c) => (
          <div key={c.kicker} className="flex flex-col gap-3 rounded-3xl border border-rule bg-white p-[26px]">
            <Kicker className={c.kickerColor}>{c.kicker}</Kicker>
            <h3 className="font-sans text-[22px] font-black leading-7 tracking-[-0.01em] text-forest">{c.title}</h3>
            <p className="text-sm leading-[155%] text-slate">{c.body}</p>
            <a href={c.href} target="_blank" rel="noreferrer" className={`mt-auto font-mono text-[10px] leading-3 ${c.kickerColor} hover:underline`}>
              {c.cta}
            </a>
          </div>
        ))}
      </section>

      {/* SDG band */}
      <section className="mx-6 mb-14 flex max-w-[1240px] flex-col gap-12 rounded-[28px] bg-forest-deep p-8 sm:p-12 lg:mx-auto lg:flex-row">
        <div className="flex flex-[1.4] flex-col gap-2.5">
          <Kicker className="tracking-[0.12em] text-mint">ALIGNED TO UN SDG 4 — QUALITY EDUCATION</Kicker>
          <h2 className="font-sans text-3xl font-black leading-[115%] tracking-[-0.02em] text-white">
            Open source is the strategy, not the license.
          </h2>
          <p className="max-w-[620px] text-[15px] leading-[160%] text-[#CFE9DB]">
            Target 4.4 — relevant skills for employment incl. ICT. Target 4.b — training educators.
            When a ministry, NGO, or school network can self-host Codalot, the mission outlives any company.
          </p>
        </div>
        <div className="flex flex-1 flex-col justify-center gap-2.5">
          {sdgPoints.map((p) => (
            <div key={p} className="flex items-center gap-2.5">
              <span className="size-2 shrink-0 rounded-full bg-butter" />
              <span className="text-sm font-semibold leading-[18px] text-white">{p}</span>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto flex max-w-[1240px] flex-col items-center justify-between gap-6 border-t border-rule px-6 py-8 sm:flex-row lg:px-12">
        <div className="flex flex-col gap-1 text-center sm:text-left">
          <h3 className="font-sans text-2xl font-black leading-[30px] tracking-[-0.02em] text-forest">
            Your first PR is a lesson a kid will play.
          </h3>
          <p className="text-sm leading-[18px] text-slate">Pick a good first issue — ship it this weekend.</p>
        </div>
        <div className="flex gap-3">
          <PillLink href={GITHUB_URL} variant="outline">
            Watch the repo
          </PillLink>
          <PillLink href={`${GITHUB_URL}/blob/main/CONTRIBUTING.md`} className="bg-butter text-forest-deep">
            Start contributing →
          </PillLink>
        </div>
      </section>
    </div>
  );
}
