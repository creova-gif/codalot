import { Eyebrow, GITHUB_URL, Kicker, PILOT_EMAIL, PillLink } from "@/components/Marketing";
import { useLang } from "@/lib/marketingLang";

export default function Mission() {
  const { t } = useLang();

  const heroStats = [
    { value: "5–19", label: t("AGES SERVED", "UMRI") },
    { value: "2", label: t("LANGUAGES · EN + SW", "LUGHA · EN + SW") },
    { value: "0", label: t("DEVICES NEEDED TO START", "VIFAA VYA KUNUNUA") },
    { value: "MIT", label: t("LICENSE · OPEN", "LESENI · WAZI") },
  ];

  const sdgTargets = [
    {
      target: t("TARGET 4.4", "LENGO 4.4"),
      title: t("Relevant ICT skills", "Ujuzi wa ICT unaofaa"),
      quote: t(
        "“Substantially increase the number of youth who have relevant skills, including technical and vocational skills, for employment.”",
        "“Ongeza idadi ya vijana wenye ujuzi unaofaa, ikijumuisha ujuzi wa kiufundi, kwa ajili ya ajira.”"
      ),
      answer: t("→ Coding literacy from age 5, in their language.", "→ Kuandika misimbo kuanzia miaka 5, kwa lugha yao."),
    },
    {
      target: t("TARGET 4.B", "LENGO 4.B"),
      title: t("Training educators", "Kufundisha walimu"),
      quote: t(
        "“Expand the supply of qualified teachers in developing countries through international cooperation.”",
        "“Ongeza idadi ya walimu wenye sifa katika nchi zinazoendelea kupitia ushirikiano wa kimataifa.”"
      ),
      answer: t("→ Teacher console + facilitator kits, free forever.", "→ Konsoli ya mwalimu + vifurushi vya kurahisisha, bure milele."),
    },
    {
      target: t("TARGET 4.5", "LENGO 4.5"),
      title: t("Equal access", "Upatikanaji sawa"),
      quote: t(
        "“Eliminate gender disparities and ensure equal access to all levels of education and vocational training.”",
        "“Ondoa tofauti za kijinsia na hakikisha upatikanaji sawa wa elimu na mafunzo ya ufundi ngazi zote.”"
      ),
      answer: t("→ Phone-first, offline-first, works on what they have.", "→ Simu kwanza, bila mtandao kwanza, inafanya kazi kwenye vifaa walivyo navyo."),
    },
  ];

  const roadmap = [
    { when: t("NOW", "SASA"), item: t("Missions 1–20 · class mode · teacher console · EN + SW", "Misheni 1–20 · hali ya darasa · konsoli ya mwalimu · EN + SW"), status: t("SHIPPED", "IMESAFIRISHWA"), statusClass: "text-mint" },
    { when: t("NEXT", "IJAYO"), item: t("More translations · deeper homework packs · richer parent view", "Tafsiri zaidi · vifurushi vikuu vya kazi ya nyumbani · mtazamo bora wa mzazi"), status: t("IN PROGRESS", "INAENDELEA"), statusClass: "text-mint" },
    { when: t("LATER", "BAADAE"), item: t("District dashboard · offline progress fallback", "Dashibodi ya wilaya · hifadhi ya maendeleo bila mtandao"), status: t("PLANNED", "IMEPANGWA"), statusClass: "text-[#8FBFA8]" },
    { when: "2026", item: t("Curriculum alignment · multi-school pilots", "Kuendana na mtaala · majaribio ya shule nyingi"), status: t("PROPOSED", "IMEPENDEKEZWA"), statusClass: "text-[#8FBFA8]" },
  ];

  return (
    <div className="bg-forest-deep font-dmsans">
      {/* Centered hero */}
      <section className="mx-auto flex max-w-[1240px] flex-col items-center gap-[26px] px-6 py-16 text-center lg:px-12">
        <Eyebrow dark className="tracking-[0.14em]">
          {t("UN SDG 4 — QUALITY EDUCATION", "UN SDG 4 — ELIMU BORA")}
        </Eyebrow>
        <h1 className="max-w-[900px] font-sans text-[44px] font-black leading-[105%] tracking-[-0.03em] text-white sm:text-[64px]">
          {t("Every child, a builder of their digital world.", "Kila mtoto, mjenzi wa dunia yake ya kidijitali.")}
        </h1>
        <p className="max-w-[620px] text-lg leading-[160%] text-[#CFE9DB]">
          {t(
            "Tens of millions of children across East Africa will grow up surrounded by technology. Most will only ever consume it. We're here to change who gets to create.",
            "Watoto mamilioni kote Afrika Mashariki watakua wakizungukwa na teknolojia. Wengi watatumia tu. Tuko hapa kubadilisha nani anayeumba."
          )}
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
      <section className="mx-auto grid max-w-[1240px] gap-5 px-6 pb-14 sm:grid-cols-3 lg:px-12" aria-labelledby="sdg-heading">
        <h2 id="sdg-heading" className="sr-only">{t("UN SDG 4 targets Codalot serves", "Malengo ya UN SDG 4 Codalot inayotekeleza")}</h2>
        {sdgTargets.map((target) => (
          <div key={target.target} className="flex flex-col gap-3 rounded-3xl border border-mint/20 bg-forest p-[26px]">
            <Kicker className="tracking-[0.12em] text-butter">{target.target}</Kicker>
            <h3 className="font-sans text-xl font-black leading-[125%] text-white">{target.title}</h3>
            <p className="text-sm leading-[160%] text-[#CFE9DB]">{target.quote}</p>
            <span className="mt-auto text-[13px] leading-4 text-mint">{target.answer}</span>
          </div>
        ))}
      </section>

      {/* Public roadmap */}
      <section className="mx-6 mb-14 flex max-w-[1240px] flex-col gap-10 rounded-[28px] border border-mint/20 bg-[#0A1F1A] p-8 sm:p-12 lg:mx-auto lg:flex-row lg:gap-12">
        <div className="flex w-full shrink-0 sm:w-[240px] flex-col gap-1.5">
          <Kicker className="tracking-[0.12em] text-mint">{t("PUBLIC ROADMAP", "RAMANI YA UMMA")}</Kicker>
          <h2 className="font-sans text-[26px] font-black leading-[115%] tracking-[-0.02em] text-white">
            {t("Built in the open, shipped by the community.", "Inajengwa hadharani, inasafirishwa na jamii.")}
          </h2>
        </div>
        <div className="flex-1">
          {roadmap.map((r, i) => (
            <div
              key={r.when}
              className={`flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:gap-4 ${
                i < roadmap.length - 1 ? "border-b border-mint/15" : ""
              }`}
            >
              <span className="w-16 shrink-0 font-mono text-xs leading-4 text-butter">{r.when}</span>
              <span className="flex-1 text-[15px] font-semibold leading-6 text-white">{r.item}</span>
              <Kicker className={`sm:ml-auto ${r.statusClass}`}>{r.status}</Kicker>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto flex max-w-[1240px] flex-col items-center justify-between gap-6 border-t border-mint/20 px-6 py-8 sm:flex-row lg:px-12">
        <div className="flex flex-col gap-1 text-center sm:text-left">
          <h2 className="font-sans text-2xl font-black leading-[30px] tracking-[-0.02em] text-white">
            {t("Education is a right. So is building.", "Elimu ni haki. Kujenga pia ni haki.")}
          </h2>
          <p className="text-sm leading-6 text-[#CFE9DB]">
            {t("Partner with us, or fork it and run.", "Shirikiana nasi, au fanya fork ukimbie.")}{" "}
            <a href={`mailto:${PILOT_EMAIL}?subject=Codalot%20partnership`} className="select-all font-mono font-bold text-butter hover:underline">
              {PILOT_EMAIL}
            </a>
          </p>
        </div>
        <div className="flex gap-3">
          <PillLink href={GITHUB_URL} dark>
            {t("Star on GitHub ↗", "Tupa nyota GitHub ↗")}
          </PillLink>
        </div>
      </section>
    </div>
  );
}
