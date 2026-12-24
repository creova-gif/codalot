import { Eyebrow, Kicker, PillLink } from "@/components/Marketing";
import { useLang } from "@/lib/marketingLang";

export default function Privacy() {
  const { t } = useLang();

  const sections = [
    {
      kicker: t("WHAT WE NEVER COLLECT", "TUSICHOKUSANYA KAMWE"),
      title: t("No names, no emails, no phone numbers.", "Hakuna majina, barua pepe, wala namba za simu."),
      body: t(
        "Kids sign in with a 3-icon picture passcode and appear to everyone — teachers included — as a generated name like “Curious Lion 24”. There is no field anywhere in the product that asks for a child's real name, email, phone number, photo, or location. Data we never hold can't be leaked, sold, or subpoenaed.",
        "Watoto huingia kwa nywila ya picha ya ikoni 3 na wanaonekana kwa kila mtu — hata walimu — kama jina la kubuni kama “Curious Lion 24”. Hakuna sehemu yoyote ya bidhaa inayouliza jina halisi la mtoto, barua pepe, namba ya simu, picha, au eneo. Data ambayo hatuwezi kuinayo haiwezi kuvuja, kuuzwa, wala kudaiwa."
      ),
    },
    {
      kicker: t("WHAT WE DO STORE", "TUNACHOHIFADHI"),
      title: t("Progress and projects — nothing else.", "Maendeleo na miradi — si zaidi."),
      body: t(
        "A room holds missions finished, stars earned, and the projects a kid chooses to save. Teachers see the same generated names and progress a kid sees. Shared projects are reachable only through a link the kid or teacher chooses to give out — no public profiles, no feed, no messaging.",
        "Chumba huhifadhi misheni iliyokamilika, nyota, na miradi mtoto anachagua kuhifadhi. Walimu huona majina hayahaya ya kubuni na maendeleo kama mtoto anavyoyaona. Miradi iliyoshirikiwa hufikiwa kwa kiungo tu — hakuna wasifu wa hadhara, hakuna hondo, hakuna ujumbe."
      ),
    },
    {
      kicker: t("ADS & TRACKING", "MATANGAZO NA UFUATILIAJI"),
      title: t("None. There is no ad code in the codebase.", "Hakuna. Hakuna msimbo wa matangazo kabisa."),
      body: t(
        "No ad networks, no analytics beacons on kids, no third-party trackers, no fingerprinting. Codalot is MIT-licensed open source funded as a public-good project — every line is auditable at github.com/creova-gif/codalot, and the whole thing can be self-hosted so student data never leaves a school's own machines.",
        "Hakuna mtandao wa matangazo, hakuna vipimo vya watoto, hakuna wafuatiliaji wa wahusika wengine. Codalot ni chanzo wazi la leseni ya MIT lililofadhiliwa kama mradi wa manufaa ya umma — kila mstari unakagulika kwenye github.com/creova-gif/codalot, na yote yanaweza kujikimia ili data za wanafunzi zisitoe mashine za shule."
      ),
    },
    {
      kicker: t("FOR SCHOOLS & PARENTS", "KWA SHULE & WAZAZI"),
      title: t("The guarantees are architectural.", "Dhamana ni ya kiundani."),
      body: t(
        "Class rosters show generated names only. The parent view needs the kid's own passcode — there is no adult account that can see other children. Teachers can reset a forgotten passcode without ever learning it. Because there is nothing personal to store, there is nothing personal to lose.",
        "Orodha za madarasa zinaonyesha majina ya kubuni tu. Mtazamo wa mzazi unahitaji nywila ya mtoto mwenyewe — hakuna akaunti ya mtu mzima inayoweza kuona watoto wengine. Walimu wanaweza kuweka upya nywila iliyosahauliwa bila kuijua. Kwa sababu hakuna cha kibinafsi cha kuhifadhi, hakuna cha kibinafsi cha kupotea."
      ),
    },
  ];

  return (
    <div className="bg-fog font-dmsans">
      <section className="mx-auto flex max-w-[1240px] flex-col gap-[22px] px-6 pb-10 pt-14 lg:px-12">
        <Eyebrow>{t("PRIVACY & SAFETY · ZERO-PII BY DESIGN", "FARAGHA & USALAMA · HAKUNA PII KWA MUUNDO")}</Eyebrow>
        <h1 className="max-w-[820px] font-sans text-[40px] font-black leading-[104%] tracking-[-0.03em] text-forest sm:text-[56px]">
          {t("We can't lose what we never collect.", "Hatuwezi kupoteza kile tusichokusanya.")}
        </h1>
        <p className="max-w-[620px] text-lg leading-[160%] text-slate">
          {t(
            "Codalot's privacy promise isn't a policy paragraph — it's the architecture. This page explains exactly what exists and what doesn't.",
            "Ahadi ya faragha ya Codalot si aya ya sera — ni muundo wenyewe. Ukurasa huu unaelezea kile kilichopo na kile kisichopo."
          )}
        </p>
      </section>

      <section className="mx-auto grid max-w-[1240px] gap-5 px-6 pb-14 sm:grid-cols-2 lg:px-12">
        {sections.map((s) => (
          <div key={s.kicker} className="flex flex-col gap-3 rounded-3xl border border-rule bg-white p-[26px]">
            <Kicker className="tracking-[0.12em] text-berry-deep">{s.kicker}</Kicker>
            <h2 className="font-sans text-[22px] font-black leading-[125%] text-forest">{s.title}</h2>
            <p className="text-sm leading-[160%] text-slate">{s.body}</p>
          </div>
        ))}
      </section>

      <section className="mx-auto flex max-w-[1240px] flex-col items-center justify-between gap-6 border-t border-rule px-6 py-8 sm:flex-row lg:px-12">
        <div className="flex flex-col gap-1 text-center sm:text-left">
          <h2 className="font-sans text-2xl font-black leading-[30px] tracking-[-0.02em] text-forest">
            {t("Don't take our word for it — read the code.", "Usitumie neno letu — soma msimbo.")}
          </h2>
          <p className="text-sm leading-6 text-slate">
            {t(
              "Every claim on this page is verifiable in the public repo.",
              "Kila dai kwenye ukurasa huu linathibitishwa kwenye hifadhi ya umma."
            )}
          </p>
        </div>
        <div className="flex gap-3">
          <PillLink href="https://github.com/creova-gif/codalot" variant="outline">
            {t("Audit the code ↗", "Kagua msimbo ↗")}
          </PillLink>
          <PillLink to="/schools">
            {t("For schools →", "Kwa shule →")}
          </PillLink>
        </div>
      </section>
    </div>
  );
}
