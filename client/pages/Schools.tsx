import { Link } from "react-router-dom";
import { Eyebrow, Kicker, PILOT_EMAIL, PillLink } from "@/components/Marketing";
import { useLang } from "@/lib/marketingLang";

const liveBoard = [
  { name: "Curious Lion", mission: "Giraffe count · M5", pct: 82, color: "bg-mint-dark" },
  { name: "Brave Tembo", mission: "Karibu Arusha · M1", pct: 91, color: "bg-berry" },
  { name: "Swift Kifaru", mission: "Matatu loop · M6", pct: 38, color: "bg-coral" },
  { name: "Happy Twiga", mission: "Mango chase · M4", pct: 77, color: "bg-mint-dark" },
  { name: "Clever Duma", mission: "River crossing · M8", pct: 95, color: "bg-berry" },
];

export default function Schools() {
  const { t } = useLang();

  const proofStats = [
    { value: "20", label: t("MISSIONS ON THE TRAIL", "MISHENI KWENYE NJIA") },
    { value: "6", label: t("LESSON PLANS READY", "MIPANGO YA MASOMO") },
    { value: "0", label: t("STUDENT PII REQUIRED", "PII INAYOHITAJIKA") },
    { value: "$0", label: t("FOR CLASSROOMS", "KWA MADARASA") },
  ];

  const audienceCards = [
    {
      kicker: t("FOR SCHOOLS", "KWA SHULE"),
      kickerColor: "text-forest",
      chip: "bg-mint text-forest",
      title: t("One code, a whole class", "Msimbo mmoja, darasa nzima"),
      body: t(
        "Kids join with a 5-letter code and a 3-icon passcode — no accounts, no emails. Live roster, goals, and announcements built in.",
        "Watoto hujiunga kwa msimbo wa herufi 5 na nywila ya ikoni 3 — hakuna akaunti wala barua pepe. Orodha ya moja kwa moja, malengo, na matangazo ndani."
      ),
      to: "/teach",
    },
    {
      kicker: t("FOR TEACHERS", "KWA WALIMU"),
      kickerColor: "text-berry-deep",
      chip: "bg-lilac/60 text-berry-deep",
      title: t("Live board, nudges, family reports", "Ubao wa moja kwa moja, vidokezo, ripoti"),
      body: t(
        "Watch progress in real time · gentle hints not grades · six prepared lessons with printable handouts and certificates.",
        "Fuatilia maendeleo moja kwa moja · vidokezo si alama · masomo sita tayari na karatasi na vyeti vya kuchapisha."
      ),
      to: "/teach",
    },
    {
      kicker: t("FOR FAMILIES", "KWA FAMILIA"),
      kickerColor: "text-mint-dark",
      chip: "bg-mint/60 text-mint-dark",
      title: t("Progress, not rankings", "Maendeleo, si nafasi"),
      body: t(
        "A parent view in plain language — what your kid built and learned, no leaderboards of children.",
        "Mtazamo wa mzazi kwa lugha rahisi — kile mtoto wako alichotengeneza na kujifunza, bila ubao wa nafasi wa watoto."
      ),
      to: "/for-parents",
    },
  ];

  const privacyChecklist = [
    t("Picture-passcode login — no emails or names", "Kuingia kwa nywila ya picha — hakuna barua pepe wala majina"),
    t("Procedural display names — zero PII in rosters", "Majina ya kubuni — hakuna PII kwenye orodha"),
    t("Open source — every line auditable", "Chanzo wazi — kila mstari unakagulika"),
    t("Self-hostable — student data stays with you", "Inajikimia — data za wanafunzi zinabaki kwako"),
  ];

  return (
    <div className="bg-fog font-dmsans">
      {/* Dark hero */}
      <section className="bg-forest-deep">
        <div className="mx-auto flex max-w-[1240px] flex-col items-center gap-12 px-6 pb-14 pt-16 lg:flex-row lg:px-12">
          <div className="flex flex-[1.15] flex-col gap-[22px]">
            <Eyebrow dark>{t("ZERO-PII BY DESIGN · OPEN SOURCE · SELF-HOSTABLE", "HAKUNA PII KWA MUUNDO · CHANZO WAZI · INAJIKIMIA")}</Eyebrow>
            <h1 className="font-sans text-[40px] font-black leading-[104%] tracking-[-0.03em] text-white sm:text-[58px]">
              {t(
                "Coding that every kid can reach — and every school can trust.",
                "Msimbo ambao kila mtoto anaweza kufikia — na kila shule inaweza kuamini."
              )}
            </h1>
            <p className="max-w-[520px] text-lg leading-[160%] text-[#CFE9DB]">
              {t(
                "Codalot turns CS basics into missions kids beg to finish. Teachers get a live roster, goals, and passcode resets — kids get in with a class code, no accounts needed.",
                "Codalot hubadilisha misingi ya CS kuwa misheni watoto wanataka kumaliza. Walimu hupata orodha ya moja kwa moja, malengo, na kuweka upya nywila — watoto hujiunga kwa msimbo wa darasa bila akaunti."
              )}
            </p>
            <div className="flex flex-wrap gap-3.5">
              <PillLink to="/teach" dark>
                {t("Open the teacher console", "Fungua konsoli ya mwalimu")}
              </PillLink>
              <PillLink href={`mailto:${PILOT_EMAIL}?subject=Codalot%20pilot`} variant="outline" dark>
                {t("Book a pilot →", "Weka majaribio →")}
              </PillLink>
            </div>
            <p className="text-sm font-semibold text-[#8FBFA8]">
              {t("or write us:", "au tuandikie:")}{" "}
              <span className="select-all rounded bg-white/10 px-2 py-0.5 font-mono text-[13px] text-butter">{PILOT_EMAIL}</span>
            </p>
            <Kicker className="mt-1 text-[#8FBFA8]">
              {t("NO CARD · NO CONTRACT · KIDS JOIN IN 2 MINUTES", "HAKUNA KADI · HAKUNA MKATABA · WATOTO WANAJIUNGA KWA DAKIKA 2")}
            </Kicker>
          </div>

          {/* Live-board mockup */}
          <div className="w-full max-w-[520px] shrink-0 rounded-[28px] bg-white p-[26px] shadow-float" aria-hidden="true">
            <div className="mb-3.5 flex items-center justify-between">
              <Kicker className="tracking-[0.12em] text-slate">CLASS DASHBOARD · PREVIEW</Kicker>
              <Kicker className="text-mint-dark">EXAMPLE ROSTER</Kicker>
            </div>
            <div className="flex flex-col gap-3.5">
              {liveBoard.map((row) => (
                <div key={row.name} className="flex items-center gap-3">
                  <span className="w-24 shrink-0 truncate text-[13px] font-bold leading-4 text-forest">
                    {row.name}
                  </span>
                  <span className="flex-1 truncate font-mono text-[11px] leading-3.5 text-slate">{row.mission}</span>
                  <div className="h-2.5 w-[110px] shrink-0 rounded-[5px] bg-fog sm:w-[150px]">
                    <div className={`h-full rounded-[5px] ${row.color}`} style={{ width: `${row.pct}%` }} />
                  </div>
                  <span className="w-8 shrink-0 text-right font-mono text-xs leading-3.5 text-forest">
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
      <section className="mx-auto grid max-w-[1240px] gap-5 px-6 pt-12 sm:grid-cols-3 lg:px-12" aria-labelledby="schools-audiences">
        <h2 id="schools-audiences" className="sr-only">{t("Built for every role", "Imejengwa kwa kila nafasi")}</h2>
        {audienceCards.map((c) => (
          <div key={c.kicker} className="flex flex-col gap-2.5 rounded-3xl border border-rule bg-white p-6">
            <Kicker className={c.kickerColor}>{c.kicker}</Kicker>
            <h3 className="font-sans text-[22px] font-black leading-7 text-forest">{c.title}</h3>
            <p className="text-[13px] leading-[155%] text-slate">{c.body}</p>
            <Link
              to={c.to}
              className={`mt-auto w-fit rounded-full px-3.5 py-1.5 font-mono text-[11px] font-bold leading-3.5 transition-transform hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-berry ${c.chip}`}
            >
              {t("LEARN MORE →", "JIFUNZE ZAIDI →")}
            </Link>
          </div>
        ))}
      </section>

      {/* Privacy band */}
      <section className="mx-6 mt-12 flex max-w-[1240px] flex-col gap-10 rounded-[28px] bg-forest px-8 py-9 md:flex-row md:items-center lg:mx-auto lg:px-10">
        <div className="flex flex-1 flex-col gap-2.5">
          <Kicker className="tracking-[0.12em] text-butter">{t("PRIVACY, FOR THE RECORD", "FARAGHA, KWA MAANDISHI")}</Kicker>
          <h2 className="font-sans text-[28px] font-black leading-[120%] text-white">
            {t(
              "No ads. No profiles. No sale of student data. Written into the product, not just the policy.",
              "Hakuna matangazo. Hakuna wasifu. Hakuna kuuza data za wanafunzi. Imeandikwa ndani ya bidhaa, si sera tu."
            )}
          </h2>
          <p className="text-sm leading-6 text-mint">
            {t(
              "Kids are only ever a generated name like “Curious Lion 24” — there is nothing personal to leak.",
              "Watoto ni jina la kubuni kama “Curious Lion 24” tu — hakuna cha kibinafsi cha kuvuja."
            )}{" "}
            <Link to="/privacy" className="font-bold text-butter underline underline-offset-2">
              {t("Read the privacy page →", "Soma ukurasa wa faragha →")}
            </Link>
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
          <h2 className="text-center font-sans text-3xl font-black leading-9 tracking-[-0.02em] text-forest sm:text-left">
            {t("One class code from signup to every student coding.", "Msimbo mmoja wa darasa hadi kila mwanafunzi akiandika misimbo.")}
          </h2>
          <p className="mt-1.5 text-center text-sm leading-6 text-slate sm:text-left">
            {t(
              "Pilot a class free — we ship the lesson plans, handouts, and certificates.",
              "Jaribu darasa bure — tunatuma mipango ya masomo, karatasi, na vyeti."
            )}{" "}
            <a href={`mailto:${PILOT_EMAIL}?subject=Codalot%20pilot`} className="select-all font-mono font-bold text-mint-dark hover:underline">
              {PILOT_EMAIL}
            </a>
          </p>
        </div>
        <div className="flex gap-3">
          <PillLink to="/teach">
            {t("Start a class →", "Anzisha darasa →")}
          </PillLink>
        </div>
      </section>
    </div>
  );
}
