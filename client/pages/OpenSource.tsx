import { Eyebrow, GITHUB_URL, Kicker, PillLink } from "@/components/Marketing";
import { useLang } from "@/lib/marketingLang";

export default function OpenSource() {
  const { t } = useLang();

  const contributePaths = [
    {
      kicker: t("FOR ENGINEERS", "KWA WAHANDISI"),
      kickerColor: "text-mint-dark",
      title: t("Ship the platform", "Tengeneza mfumo"),
      body: t(
        "Blockly missions, offline sync, the voxel world, bilingual EN/SW content. TypeScript + React — PRs welcome.",
        "Misheni ya Blockly, usawazishaji bila mtandao, ulimwengu wa voxel, maudhui ya EN/SW. TypeScript + React — PR zinakaribishwa."
      ),
      cta: t("GOOD FIRST ISSUE ↗", "SUALA LA KWANZA ↗"),
      href: `${GITHUB_URL}/issues`,
    },
    {
      kicker: t("FOR TEACHERS & TRANSLATORS", "KWA WALIMU & WATAFSIRI"),
      kickerColor: "text-berry-deep",
      title: t("Write the lessons", "Andika masomo"),
      body: t(
        "Lessons with local stories — boda bodas, markets, wildlife. Help translate to Kiswahili, Luganda, Amharic.",
        "Masomo yenye hadithi za ndani — boda boda, masoko, wanyamapori. Saidia kutafsiri kwa Kiswahili, Luganda, Amharic."
      ),
      cta: t("LESSON TEMPLATE ↗", "KIOLEZO CHA SOMO ↗"),
      href: `${GITHUB_URL}/blob/main/CONTRIBUTING.md`,
    },
    {
      kicker: t("FOR DESIGNERS & DOCS", "KWA WABUNIFU & NYARAKA"),
      kickerColor: "text-berry",
      title: t("Shape the kit", "Unda kifurushi"),
      body: t(
        "Icon sets, printable worksheets, the brand kit itself. Everything a school needs to run a club — free to print.",
        "Seti za ikoni, karatasi za kazi zinazochapishwa, kifurushi cha chapa chenyewe. Kila kitu shule inahitaji kuendesha klabu — bure kuchapisha."
      ),
      cta: t("DESIGN KIT ↗", "KIFURUSHI CHA MUUNDO ↗"),
      href: GITHUB_URL,
    },
  ];

  const sdgPoints = [
    t("Self-host: pnpm build && pnpm start — one box", "Jikimia: pnpm build && pnpm start — mashine moja"),
    t("Translate: community l10n workflow", "Tafsiri: mtiririko wa l10n wa jamii"),
    t("Extend: lesson packs & mission content", "Panua: vifurushi vya masomo na maudhui ya misheni"),
    t("Audit: privacy & safety in the open", "Kagua: faragha na usalama hadharani"),
  ];

  return (
    <div className="bg-fog font-dmsans">
      {/* Hero */}
      <section className="mx-auto flex max-w-[1240px] flex-col items-start gap-14 px-6 pb-16 pt-14 lg:flex-row lg:px-12">
        <div className="flex flex-[1.2] flex-col gap-[22px]">
          <Eyebrow>{t("MIT LICENSE · SDG 4 · BUILT IN PUBLIC", "LESENI YA MIT · SDG 4 · IMEJENGWA HADHARANI")}</Eyebrow>
          <h1 className="font-sans text-[40px] font-black leading-[104%] tracking-[-0.03em] text-forest sm:text-[58px]">
            {t("Every kid deserves the source code too.", "Kila mtoto anastahili msimbo wa chanzo pia.")}
          </h1>
          <p className="max-w-[560px] text-lg leading-[160%] text-slate">
            {t(
              "Codalot is free, open source, and built to be shaped by the communities that use it. A school in Arusha can fork it, teach it, and ship their fix back upstream — the same day.",
              "Codalot ni bure, chanzo wazi, na imejengwa kuundwa na jamii zinazoitumia. Shule Arusha inaweza kuifanya fork, kuifundisha, na kurejesha marekebisho yao — siku hiyo hiyo."
            )}
          </p>
          <div className="flex flex-wrap gap-3.5">
            <PillLink href={GITHUB_URL}>{t("Browse the repo ↗", "Tazama hifadhi ↗")}</PillLink>
            <PillLink href={`${GITHUB_URL}/blob/main/CONTRIBUTING.md`} variant="outline">
              {t("Read CONTRIBUTING.md ↗", "Soma CONTRIBUTING.md ↗")}
            </PillLink>
          </div>
          <Kicker className="mt-1 text-slate">{t("PUBLIC REPO · PRs WELCOME", "HIFADHI YA UMMA · PR ZINAKARIBISHWA")}</Kicker>
        </div>

        {/* Repo card */}
        <a
          href={GITHUB_URL}
          target="_blank"
          rel="noreferrer"
          className="block w-full max-w-[480px] shrink-0 rounded-[28px] border border-rule bg-white p-[26px] transition-transform hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-berry"
          aria-label={t("Codalot on GitHub — opens the repository", "Codalot kwenye GitHub — inafungua hifadhi")}
        >
          <div className="mb-3 flex items-center justify-between">
            <Kicker className="tracking-[0.12em] text-slate">CREOVA-GIF / CODALOT</Kicker>
            <Kicker className="text-mint-dark">PUBLIC ↗</Kicker>
          </div>
          <div className="mb-3 flex flex-wrap gap-2">
            {["★ Star it", "⑂ Fork it", "MIT license", "TypeScript · React"].map((chip) => (
              <span key={chip} className="rounded-lg bg-fog px-2.5 py-[6px] font-mono text-[11px] leading-3.5 text-forest">
                {chip}
              </span>
            ))}
            <span className="rounded-lg bg-mint px-2.5 py-[6px] font-mono text-[11px] leading-3.5 text-forest">
              good first issues
            </span>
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
            <Kicker className="text-slate">LICENSE: MIT</Kicker>
            <Kicker className="text-slate">{t("SUITE GREEN · VITEST ✓", "MAJARIBIO SAWA · VITEST ✓")}</Kicker>
          </div>
        </a>
      </section>

      {/* Contribute paths */}
      <section className="mx-auto grid max-w-[1240px] gap-5 px-6 pb-14 sm:grid-cols-3 lg:px-12" aria-labelledby="contribute-heading">
        <h2 id="contribute-heading" className="sr-only">{t("Ways to contribute", "Njia za kuchangia")}</h2>
        {contributePaths.map((c) => (
          <div key={c.kicker} className="flex flex-col gap-3 rounded-3xl border border-rule bg-white p-[26px]">
            <Kicker className={c.kickerColor}>{c.kicker}</Kicker>
            <h3 className="font-sans text-[22px] font-black leading-7 tracking-[-0.01em] text-forest">{c.title}</h3>
            <p className="text-sm leading-[155%] text-slate">{c.body}</p>
            <a href={c.href} target="_blank" rel="noreferrer" className={`mt-auto font-mono text-[11px] font-bold leading-3.5 ${c.kickerColor} hover:underline`}>
              {c.cta}
            </a>
          </div>
        ))}
      </section>

      {/* SDG band */}
      <section className="mx-6 mb-14 flex max-w-[1240px] flex-col gap-12 rounded-[28px] bg-forest-deep p-8 sm:p-12 lg:mx-auto lg:flex-row">
        <div className="flex flex-[1.4] flex-col gap-2.5">
          <Kicker className="tracking-[0.12em] text-mint">{t("ALIGNED TO UN SDG 4 — QUALITY EDUCATION", "IMEENDANA NA UN SDG 4 — ELIMU BORA")}</Kicker>
          <h2 className="font-sans text-3xl font-black leading-[115%] tracking-[-0.02em] text-white">
            {t("Open source is the strategy, not the license.", "Chanzo wazi ni mkakati, si leseni tu.")}
          </h2>
          <p className="max-w-[620px] text-[15px] leading-[160%] text-[#CFE9DB]">
            {t(
              "Target 4.4 — relevant skills for employment incl. ICT. Target 4.b — training educators. When a ministry, NGO, or school network can self-host Codalot, the mission outlives any company.",
              "Lengo 4.4 — ujuzi unaofaa kwa ajira ikijumuisha ICT. Lengo 4.b — kufundisha walimu. Wizara, NGO, au mtandao wa shule ukiweza kujikimia Codalot, dhamira huisha zaidi ya kampuni yoyote."
            )}
          </p>
        </div>
        <div className="flex flex-1 flex-col justify-center gap-2.5">
          {sdgPoints.map((p) => (
            <div key={p} className="flex items-center gap-2.5">
              <span className="size-2 shrink-0 rounded-full bg-butter" />
              <span className="text-sm font-semibold leading-6 text-white">{p}</span>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto flex max-w-[1240px] flex-col items-center justify-between gap-6 border-t border-rule px-6 py-8 sm:flex-row lg:px-12">
        <div className="flex flex-col gap-1 text-center sm:text-left">
          <h2 className="font-sans text-2xl font-black leading-[30px] tracking-[-0.02em] text-forest">
            {t("Your first PR is a lesson a kid will play.", "PR yako ya kwanza ni somo ambalo mtoto atacheza.")}
          </h2>
          <p className="text-sm leading-6 text-slate">
            {t("Pick a good first issue — ship it this weekend.", "Chagua suala la kwanza — likamilishe wikendi hii.")}
          </p>
        </div>
        <div className="flex gap-3">
          <PillLink href={GITHUB_URL} variant="outline">
            {t("Watch the repo ↗", "Fuata hifadhi ↗")}
          </PillLink>
          <PillLink href={`${GITHUB_URL}/blob/main/CONTRIBUTING.md`}>
            {t("Start contributing ↗", "Anza kuchangia ↗")}
          </PillLink>
        </div>
      </section>
    </div>
  );
}
