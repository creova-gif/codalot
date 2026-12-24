import { Link } from "react-router-dom";
import { Eyebrow, GITHUB_URL, Kicker, PillLink } from "@/components/Marketing";
import { useLang } from "@/lib/marketingLang";

function PhoneMock() {
  const { t } = useLang();
  return (
    <div className="flex w-[300px] shrink-0 flex-col items-center gap-4" aria-hidden="true">
      <div className="h-[560px] w-[300px] rounded-[44px] border-[3px] border-forest bg-forest-deep p-3.5">
        <div className="flex h-full w-full flex-col overflow-hidden rounded-[32px] bg-mint">
          {/* mini app header */}
          <div className="flex items-center gap-2 p-4">
            <span className="grid size-[26px] place-items-center rounded-[9px] bg-butter font-sans text-[15px] font-black text-forest-deep">
              C
            </span>
            <span className="font-sans text-sm font-black text-forest">Codalot</span>
          </div>
          {/* quest card */}
          <div className="mx-3 my-3 flex flex-col gap-2 rounded-[18px] bg-white p-4">
            <Kicker className="tracking-[0.1em] text-berry-deep">MISSION 1 · KARIBU ARUSHA</Kicker>
            <div className="mt-1 flex flex-col gap-1.5">
              <div className="w-fit rounded-lg bg-mint-dark px-2.5 py-[7px] font-dmsans text-[11px] font-bold text-white">
                when ▶ tapped
              </div>
              <div className="ml-3.5 w-fit rounded-lg bg-butter px-2.5 py-[7px] font-dmsans text-[11px] font-bold text-forest-deep">
                repeat 4 times
              </div>
              <div className="ml-7 w-fit rounded-lg bg-coral px-2.5 py-[7px] font-dmsans text-[11px] font-bold text-forest-deep">
                say “Habari Arusha!”
              </div>
            </div>
          </div>
          {/* mwalimu nudge */}
          <div className="mx-3 my-3 flex items-center gap-2.5 rounded-[18px] bg-white/80 p-3.5">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-berry-deep font-sans text-[13px] font-black text-white">
              M
            </span>
            <span className="font-dmsans text-xs leading-[140%] text-forest">
              Mwalimu: what happens if you repeat 5 times?
            </span>
          </div>
          {/* run pill */}
          <div className="mx-3 my-3 flex items-center justify-center rounded-full bg-forest-deep py-3">
            <span className="font-sans text-[13px] font-extrabold text-butter">Run it ▶</span>
          </div>
        </div>
      </div>
      <Kicker className="tracking-[0.1em] text-slate">{t("BLOCK STUDIO · PREVIEW", "STUDIO YA VIZUIZI · HAKIKISHO")}</Kicker>
    </div>
  );
}

export default function Index() {
  const { t } = useLang();

  const audiences = [
    {
      kicker: t("FOR KIDS · 5–19", "KWA WATOTO · 5–19"),
      title: t("Play first. Learn always.", "Cheza kwanza. Jifunze daima."),
      body: t(
        "Picture blocks at 5, real JavaScript by 16. Quests set in gardens, markets, and matatu routes — their world, not ours.",
        "Vizuizi vya picha kwa miaka 5, JavaScript halisi kwa miaka 16. Misheni katika bustani, masoko, na njia za matatu — dunia yao, si yetu."
      ),
      cta: t("Open the studio →", "Fungua studio →"),
      to: "/msimbo",
    },
    {
      kicker: t("FOR PARENTS & TEACHERS", "KWA WAZAZI & WALIMU"),
      title: t("Proof, not promises.", "Ushahidi, si ahadi."),
      body: t(
        "A parent view with real progress — what they built, what they learned. A console for teachers. No ads, no strangers.",
        "Mtazamo wa mzazi wenye maendeleo halisi — kile alichotengeneza, kile alichojifunza. Konsoli kwa walimu. Hakuna matangazo, hakuna wageni."
      ),
      cta: t("See the tools →", "Ona zana →"),
      to: "/for-parents",
      extra: { cta: t("Teacher console →", "Konsoli ya mwalimu →"), to: "/teach" },
    },
    {
      kicker: t("FOR CONTRIBUTORS", "KWA WACHANGIAJI"),
      title: t("Build with us.", "Jenga nasi."),
      body: t(
        "MIT-licensed, grant-funded, built in public. Ship the platform, write a lesson, or translate it to your language.",
        "Leseni ya MIT, imefadhiliwa, inajengwa hadharani. Tengeneza mfumo, andika somo, au tafsiri kwa lugha yako."
      ),
      cta: t("Star on GitHub ↗", "Tupa nyota GitHub ↗"),
      href: GITHUB_URL,
    },
  ];

  const stats = [
    { value: "5–19", label: t("AGES", "UMRI") },
    { value: "EN+SW", label: t("LANGUAGES", "LUGHA") },
    { value: "20", label: t("MISSIONS LIVE", "MISHENI") },
    { value: "$0", label: t("FOREVER", "MILELE") },
  ];

  return (
    <div className="bg-fog font-dmsans">
      {/* Hero */}
      <section className="mx-auto flex max-w-[1240px] flex-col items-center gap-14 px-6 py-14 lg:flex-row lg:px-12">
        <div className="flex flex-1 flex-col gap-[22px]">
          <Eyebrow>FREE · OPEN SOURCE · SDG 4 · EN + SW</Eyebrow>
          <h1 className="font-sans text-[42px] font-black leading-[102%] tracking-[-0.035em] text-forest sm:text-[60px]">
            {t("Every kid can build the world they live in.", "Kila mtoto anaweza kujenga dunia anayoishi.")}
          </h1>
          <p className="max-w-[520px] text-lg leading-[160%] text-slate">
            {t(
              "Codalot teaches coding on the phone your family already has — offline-first, in English and Kiswahili, for ages 5 to 19. No account to start. Free forever.",
              "Codalot hufundisha kuandika misimbo kwenye simu familia yako inayotumia tayari — hata bila mtandao, kwa Kiingereza na Kiswahili, umri wa miaka 5 hadi 19. Hakuna akaunti ya kuanza. Bure milele."
            )}
          </p>
          <div className="flex flex-wrap items-center gap-3.5">
            <PillLink to="/msimbo">{t("Start coding — free", "Anza kuandika — bure")}</PillLink>
            <PillLink to="/schools" variant="outline">
              {t("For schools →", "Kwa shule →")}
            </PillLink>
          </div>
          <Kicker className="mt-1 text-slate">
            {t("WORKS OFFLINE · NO SIGNUP TO TRY · NO ADS", "HUFANYA KAZI BILA MTANDAO · HAKUNA USAJILI · HAKUNA MATANGAZO")}
          </Kicker>
        </div>
        <PhoneMock />
      </section>

      {/* Audience cards */}
      <section className="mx-auto grid max-w-[1240px] gap-5 px-6 pb-12 sm:grid-cols-3 lg:px-12" aria-labelledby="audiences-heading">
        <h2 id="audiences-heading" className="sr-only">{t("Who Codalot is for", "Codalot ni kwa ajili ya nani")}</h2>
        {audiences.map((a) => (
          <div key={a.kicker} className="flex flex-col gap-2.5 rounded-3xl border border-rule bg-white p-[26px]">
            <Kicker className="text-berry-deep">{a.kicker}</Kicker>
            <h3 className="font-sans text-[22px] font-black leading-7 text-forest">{a.title}</h3>
            <p className="text-sm leading-[160%] text-slate">{a.body}</p>
            {a.href ? (
              <a href={a.href} target="_blank" rel="noreferrer" className="mt-auto pt-2 text-sm font-bold text-mint-dark hover:underline">
                {a.cta}
              </a>
            ) : (
              <Link to={a.to!} className="mt-auto pt-2 text-sm font-bold text-mint-dark hover:underline">
                {a.cta}
              </Link>
            )}
            {a.extra && (
              <Link to={a.extra.to} className="pt-1 text-sm font-bold text-mint-dark hover:underline">
                {a.extra.cta}
              </Link>
            )}
          </div>
        ))}
      </section>

      {/* Stats band */}
      <section className="mx-6 mb-12 flex max-w-[1240px] flex-col items-center gap-8 rounded-[28px] bg-forest-deep px-8 py-9 md:flex-row md:justify-between lg:mx-auto lg:px-12">
        <Kicker className="max-w-[220px] text-center leading-[160%] tracking-[0.14em] text-mint md:text-left">
          {t("ALIGNED TO UN SDG 4 — QUALITY EDUCATION", "IMEENDANA NA UN SDG 4 — ELIMU BORA")}
        </Kicker>
        <div className="flex flex-wrap justify-center gap-x-10 gap-y-5 sm:gap-x-12 md:justify-end">
          {stats.map((s) => (
            <div key={s.label} className="flex min-w-[64px] flex-col gap-0.5 text-center md:text-left">
              <span className="font-sans text-3xl font-black leading-9 text-butter">{s.value}</span>
              <Kicker className="tracking-[0.1em] text-[#CFE9DB]">{s.label}</Kicker>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto flex max-w-[1240px] flex-col items-center justify-between gap-6 border-t border-rule px-6 py-8 sm:flex-row lg:px-12">
        <div className="flex flex-col gap-1 text-center sm:text-left">
          <h2 className="font-sans text-2xl font-black leading-[30px] tracking-[-0.02em] text-forest">
            {t("Anza sasa — start now.", "Anza sasa — tuanze sasa.")}
          </h2>
          <p className="text-sm leading-6 text-slate">
            {t("Works on any phone. No download, no account, no cost.", "Inafanya kazi kwenye simu yoyote. Hakuna upakuaji, akaunti, wala gharama.")}
          </p>
        </div>
        <div className="flex gap-3">
          <PillLink to="/learn" variant="outline">
            {t("Explore missions", "Chunguza misheni")}
          </PillLink>
          <PillLink to="/msimbo">
            {t("Start coding →", "Anza kuandika →")}
          </PillLink>
        </div>
      </section>
    </div>
  );
}
