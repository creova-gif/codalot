import { Eyebrow, Kicker, PillLink } from "@/components/Marketing";
import { useLang } from "@/lib/marketingLang";

export default function ForParents() {
  const { t } = useLang();

  const trustCards = [
    {
      iconBg: "bg-mint",
      icon: (
        <svg width="17" height="17" viewBox="0 0 17 17" className="shrink-0">
          <path d="M8.5 1.5 3 4v4c0 3.5 2.3 6.4 5.5 7.5 3.2-1.1 5.5-4 5.5-7.5V4Z" fill="none" stroke="#2E806B" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M6 8.5l1.8 1.8L11 7" fill="none" stroke="#2E806B" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
      title: t("No strangers, ever", "Hakuna wageni, kamwe"),
      body: t(
        "No chat with strangers, no public profiles, no leaderboards of children. Sharing goes to you, not the internet.",
        "Hakuna gumzo na wageni, hakuna wasifu wa hadhara, hakuna ubao wa nafasi wa watoto. Kushiriki kunakuja kwako, si mtandaoni."
      ),
    },
    {
      iconBg: "bg-butter",
      icon: (
        <svg width="17" height="17" viewBox="0 0 17 17" className="shrink-0">
          <circle cx="8.5" cy="8.5" r="6.5" fill="none" stroke="#0C241E" strokeWidth="1.6" />
          <path d="M8.5 5v3.5l2.5 1.5" fill="none" stroke="#0C241E" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      ),
      title: t("Built to end, not to hook", "Imejengwa kuisha, si kunasa"),
      body: t(
        "Missions are short and finish at a natural stopping point. No infinite scroll, no streaks that punish a day off.",
        "Misheni ni mifupi na inaisha mahali pa asili. Hakuna kusoma bila mwisho, hakuna mfululizo unaoadhibu siku ya mapumziko."
      ),
    },
    {
      iconBg: "bg-berry-deep",
      icon: (
        <svg width="17" height="17" viewBox="0 0 17 17" className="shrink-0">
          <circle cx="8.5" cy="8.5" r="6.5" fill="none" stroke="#FFFFFF" strokeWidth="1.6" />
          <path d="M4 4l9 9" fill="none" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      ),
      title: t("Zero ads, zero upsells", "Hakuna matangazo kamwe"),
      body: t(
        "Open source means no business model on your child's attention. Free forever — verified in the license.",
        "Chanzo wazi kunamaanisha hakuna biashara juu ya muda wa mtoto wako. Bure milele — imethibitishwa kwenye leseni."
      ),
    },
  ];

  const faqs = [
    {
      q: t("Is it really free? What's the catch?", "Ni bure kweli? Kuna shida gani?"),
      a: t(
        "No catch — it's MIT-licensed open source, built as a public-good project, not a business on your data.",
        "Hakuna shida — ni chanzo wazi chenye leseni ya MIT, limejengwa kama mradi wa manufaa ya umma, si biashara juu ya data yako."
      ),
    },
    {
      q: t("Does it work without internet?", "Inafanya kazi bila mtandao?"),
      a: t(
        "Missions run in the browser and progress saves locally first — it syncs when you're back online.",
        "Misheni hufanya kazi kwenye kivinjari na maendeleo huhifadhiwa kwanza ndani ya kifaa — inasawazisha mtandaoni ukipona."
      ),
    },
    {
      q: t("What data do you collect?", "Mnakusanya data gani?"),
      a: t(
        "No names or emails — kids log in with a 3-icon passcode and get a generated name like 'Curious Lion 24'.",
        "Hakuna majina wala barua pepe — watoto huingia kwa nywila ya ikoni 3 na hupata jina la kubuni kama 'Curious Lion 24'."
      ),
    },
    {
      q: t("Can I see what my child is learning?", "Naweza kuona mtoto wangu anajifunza nini?"),
      a: t(
        "Yes — the parent view shows real progress: missions finished, concepts learned, and the projects they share with you.",
        "Ndiyo — mtazamo wa mzazi unaonyesha maendeleo halisi: misheni iliyokamilika, dhana zilizojifunzwa, na miradi wanayokushirikishia."
      ),
    },
  ];

  return (
    <div className="bg-fog font-dmsans">
      {/* Hero */}
      <section className="mx-auto flex max-w-[1240px] flex-col items-start gap-14 px-6 pb-14 pt-12 lg:flex-row lg:px-12">
        <div className="flex flex-[1.15] flex-col gap-[22px]">
          <Eyebrow className="text-berry-deep">{t("FREE · NO ADS · NO IN-APP PURCHASES", "BURE · HAKUNA MATANGAZO · HAKUNA MALIPO NDANI")}</Eyebrow>
          <h1 className="font-sans text-[40px] font-black leading-[104%] tracking-[-0.03em] text-forest sm:text-[56px]">
            {t("Screen time that sends home a report card.", "Muda wa skrini unaotuma ripoti nyumbani.")}
          </h1>
          <p className="max-w-[540px] text-lg leading-[160%] text-slate">
            {t(
              "Your child builds games and apps on the phone they already have. The parent view shows you what they made and what they learned — in plain language.",
              "Mtoto wako hujenga michezo na app kwenye simu aliyo nayo tayari. Mtazamo wa mzazi unakuonyesha kile alichotengeneza na kile alichojifunza — kwa lugha rahisi."
            )}
          </p>
          <div className="flex flex-wrap gap-3.5">
            <PillLink to="/msimbo">{t("Open Codalot — free", "Fungua Codalot — bure")}</PillLink>
            <PillLink to="/parents" variant="outline">
              {t("See the parent view", "Ona mtazamo wa mzazi")}
            </PillLink>
          </div>
          <Kicker className="mt-1 text-slate">
            {t("WORKS OFFLINE · NO LOGIN TO START · EN + SW", "HUFANYA KAZI BILA MTANDAO · HAKUNA KUINGIA · EN + SW")}
          </Kicker>
        </div>

        {/* Week-card mockup */}
        <div className="w-full max-w-[460px] shrink-0 rounded-[28px] border border-rule bg-white p-[26px]" aria-hidden="true">
          <div className="mb-3.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
            <Kicker className="tracking-[0.12em] text-slate">PARENT VIEW · CURIOUS LION, 9</Kicker>
            <Kicker className="text-mint-dark">THIS WEEK</Kicker>
          </div>
          <div className="relative mb-3.5 h-[120px] overflow-hidden rounded-[18px] bg-mint">
            <div className="absolute right-4 top-3.5 size-7 rounded-full bg-butter" />
            <div className="absolute bottom-[30px] left-[18px] flex gap-2">
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} className="size-5 rounded-[7px] bg-mint-dark" />
              ))}
            </div>
            <div className="absolute bottom-4 left-[18px] h-[5px] w-[170px] rounded-[3px] bg-forest opacity-15" />
          </div>
          <div className="flex flex-col gap-2">
            {[
              ["Built: Garden Path game", "NEW", "text-mint-dark"],
              ["Learned: repeat loops", "CONCEPT", "text-mint-dark"],
              ["Missions finished: 3", "REAL DATA", "text-slate"],
            ].map(([label, tag, tagClass]) => (
              <div key={label} className="flex items-center justify-between">
                <span className="text-sm font-bold leading-6 text-forest">{label}</span>
                <Kicker className={tagClass}>{tag}</Kicker>
              </div>
            ))}
          </div>
          <div className="my-3.5 h-px bg-rule" />
          <p className="text-[13px] italic leading-[150%] text-slate">
            “Ask her to show you the garden — she made it herself.”
          </p>
        </div>
      </section>

      {/* Trust cards */}
      <section className="mx-auto grid max-w-[1240px] gap-5 px-6 pb-12 sm:grid-cols-3 lg:px-12" aria-labelledby="trust-heading">
        <h2 id="trust-heading" className="sr-only">{t("Why parents trust Codalot", "Kwa nini wazazi wanaamini Codalot")}</h2>
        {trustCards.map((c) => (
          <div key={c.title} className="flex flex-col gap-2.5 rounded-3xl border border-rule bg-white p-6">
            <span className={`grid size-10 place-items-center rounded-xl ${c.iconBg}`}>{c.icon}</span>
            <h3 className="font-sans text-[19px] font-black leading-6 text-forest">{c.title}</h3>
            <p className="text-sm leading-[155%] text-slate">{c.body}</p>
          </div>
        ))}
      </section>

      {/* FAQ */}
      <section className="mx-auto flex max-w-[1240px] flex-col gap-10 px-6 pb-12 md:flex-row lg:px-12">
        <div className="flex w-full shrink-0 sm:w-[300px] flex-col gap-1.5">
          <Kicker className="tracking-[0.12em] text-slate">{t("QUESTIONS PARENTS ASK", "MASWALI YA WAZAZI")}</Kicker>
          <h2 className="font-sans text-[26px] font-black leading-[115%] tracking-[-0.02em] text-forest">
            {t("Honest answers, no fine print.", "Majibu ya kweli, bila maandishi madogo.")}
          </h2>
        </div>
        <div className="flex-1">
          {faqs.map((f, i) => (
            <div
              key={f.q}
              className={`flex flex-col gap-2 py-[18px] sm:flex-row sm:items-center sm:justify-between ${
                i < faqs.length - 1 ? "border-b border-rule" : ""
              }`}
            >
              <span className="text-[15px] font-bold leading-6 text-forest">{f.q}</span>
              <span className="max-w-[400px] text-sm leading-6 text-slate sm:text-right">{f.a}</span>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto flex max-w-[1240px] flex-col items-center justify-between gap-6 border-t border-rule px-6 py-8 sm:flex-row lg:px-12">
        <div className="flex flex-col gap-1 text-center sm:text-left">
          <h2 className="font-sans text-2xl font-black leading-[30px] tracking-[-0.02em] text-forest">
            {t("Five minutes from now, they'll have built something.", "Baada ya dakika tano, wamekuwa wametengeneza kitu.")}
          </h2>
          <p className="text-sm leading-6 text-slate">
            {t("Hand them the phone — they take it from there.", "Mpe simu — ataendelea mwenyewe.")}
          </p>
        </div>
        <div className="flex gap-3">
          <PillLink to="/parents" variant="outline">
            {t("Parent view", "Mtazamo wa mzazi")}
          </PillLink>
          <PillLink to="/msimbo">
            {t("Start free →", "Anza bure →")}
          </PillLink>
        </div>
      </section>
    </div>
  );
}
