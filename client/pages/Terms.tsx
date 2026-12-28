import { Eyebrow, Kicker, PillLink } from "@/components/Marketing";
import { useLang } from "@/lib/marketingLang";

export default function Terms() {
  const { t } = useLang();

  const sections = [
    {
      kicker: t("WHAT CODALOT IS", "CODALOT NI NINI"),
      title: t("A free, open-source learning playground.", "Uwanja wa kujifunza wa bure na chanzo wazi."),
      body: t(
        "Codalot is a public-good project by RIFT Labs, released under the MIT license. It is free for kids, parents, teachers, and schools. The entire codebase is public at github.com/creova-gif/codalot, and anyone may inspect, self-host, or fork it under that license.",
        "Codalot ni mradi wa manufaa ya umma wa RIFT Labs, umetolewa chini ya leseni ya MIT. Ni bure kwa watoto, wazazi, walimu na shule. Msimbo wote ni wa hadhara kwenye github.com/creova-gif/codalot, na mtu yeyote anaweza kuukagua, kujikimia, au kuufanya nakala chini ya leseni hiyo."
      ),
    },
    {
      kicker: t("YOUR PASSCODE", "NYWILA YAKO"),
      title: t("The 3 icons are the account.", "Ikoni 3 ndizo akaunti."),
      body: t(
        "A kid's room is identified by a 3-icon passcode — there is no username, email, or password. Whoever knows the passcode can open the room, so it should be kept like a house key. A teacher can reset a forgotten passcode without ever seeing it.",
        "Chumba cha mtoto kitambulishwa na nywila ya ikoni 3 — hakuna jina la mtumiaji, barua pepe, au nenosiri. Mtu yeyote anayejua nywila anaweza kufungua chumba, hivyo ihifadhi kama ufunguo wa nyumba. Mwalimu anaweza kuweka upya nywila iliyosahauliwa bila kuijua."
      ),
    },
    {
      kicker: t("SHARED PROJECTS", "MIRADI ILIYOSHIRIKIWA"),
      title: t("Links you choose to give out.", "Viungo unavyochagua kutoa."),
      body: t(
        "A project is only reachable through a share link that a kid or teacher chooses to send. Anyone holding the link can view that project. There are no public galleries, profiles, or feeds — if a link shouldn't be public anymore, the project can simply stop being shared.",
        "Mradi hufikiwa tu kwa kiungo cha kushiriki ambacho mtoto au mwalimu anachagua kutuma. Mtu yeyote mwenye kiungo anaweza kuuona mradi huo. Hakuna matunzio ya hadhara, wasifu, wala hondo — kiungo kisipotakiwa kuwa cha hadhara tena, mradi unaweza kuacha kushirikiwa."
      ),
    },
    {
      kicker: t("ACCEPTABLE USE", "MATUMIZI YANAYOKUBALIKA"),
      title: t("Kind, lawful, and kid-safe.", "Marufuku, halali, na salama kwa watoto."),
      body: t(
        "Don't use Codalot to share content that is harmful, unlawful, or inappropriate for children. Teachers are responsible for how they run their classrooms, and parents for supervising their own kids. We may remove shared projects that violate these terms.",
        "Usitumie Codalot kushiriki maudhui yanayodhuru, yasiyo halali, au yasiyofaa watoto. Walimu wanawajibika kwa jinsi wanavyoendesha madarasa yao, na wazazi kwa kusimamia watoto wao. Tunaweza kuondoa miradi iliyoshirikiwa inayovunja masharti haya."
      ),
    },
    {
      kicker: t("NO WARRANTY", "HAKUNA DHAMANA"),
      title: t("Provided as-is, like all MIT software.", "Inatolewa kama ilivyo, kama programu zote za MIT."),
      body: t(
        "Codalot is provided \"as is\" without warranties of any kind, to the fullest extent the law allows. It is an education tool, not a substitute for a school's own safeguarding, curriculum, or data-protection obligations — schools should evaluate it like any tool they adopt.",
        "Codalot inatolewa \"kama ilivyo\" bila dhamana ya aina yoyote, kwa kiwango kikubwa kinachoruhusiwa na sheria. Ni chombo cha elimu, si badala ya wajibu wa shule wa ulinzi, mtaala, au ulinzi wa data — shule zitathmini kama chombo chochote wanachotumia."
      ),
    },
    {
      kicker: t("CHANGES", "MABADILIKO"),
      title: t("The software and these terms evolve in the open.", "Programu na masharti haya hubadilika waziwazi."),
      body: t(
        "Because Codalot is open source, changes to the product — and to these terms — happen in the public repository. The version on this page is the current one; significant changes land as dated commits anyone can read.",
        "Kwa sababu Codalot ni chanzo wazi, mabadiliko ya bidhaa — na ya masharti haya — hufanyika kwenye hifadhi ya hadhara. Toleo lililo kwenye ukurasa huu ndilo la sasa; mabadiliko makubwa hufika kama kumbukumbu zenye tarehe ambazo mtu yeyote anaweza kusoma."
      ),
    },
  ];

  return (
    <div className="bg-fog font-dmsans">
      <section className="mx-auto flex max-w-[1240px] flex-col gap-[22px] px-6 pb-10 pt-14 lg:px-12">
        <Eyebrow>{t("TERMS OF SERVICE · PLAIN LANGUAGE", "MASHARTI YA HUDUMA · LUGHA WAZI")}</Eyebrow>
        <h1 className="max-w-[820px] font-sans text-[40px] font-black leading-[104%] tracking-[-0.03em] text-forest sm:text-[56px]">
          {t("Simple rules for a shared playground.", "Kanuni rahisi za uwanja wa pamoja.")}
        </h1>
        <p className="max-w-[620px] text-lg leading-[160%] text-slate">
          {t(
            "These terms say what Codalot is, what you're responsible for, and what we are — in language a person can actually read. Last updated December 2026.",
            "Masharti haya yanasema Codalot ni nini, unawajibika kwa nini, na sisi tunawajibika kwa nini — kwa lugha mtu anaweza kusoma. Imesasishwa Desemba 2026."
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
            {t("The MIT license is the real contract.", "Leseni ya MIT ndiyo mkataba halisi.")}
          </h2>
          <p className="text-sm leading-6 text-slate">
            {t(
              "Every right you have to this software is written in the repo.",
              "Kila haki unayo kwenye programu hii imeandikwa kwenye hifadhi."
            )}
          </p>
        </div>
        <div className="flex gap-3">
          <PillLink href="https://github.com/creova-gif/codalot/blob/main/LICENSE" variant="outline">
            {t("Read the license ↗", "Soma leseni ↗")}
          </PillLink>
          <PillLink to="/privacy">
            {t("Privacy & safety →", "Faragha & usalama →")}
          </PillLink>
        </div>
      </section>
    </div>
  );
}
