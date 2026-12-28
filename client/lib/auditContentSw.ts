/** Kiswahili content map for the /audit checkup studio, keyed by section number. */
export const auditSw = {
  modes: [
    { label: "Tengeneza mpango", description: "Chagua wazo" },
    { label: "Kagua programu", description: "Tafuta vidokezo" },
    { label: "Angalia ndani", description: "Kagua msimbo" },
  ],
  scorecard: [
    "Wazo kubwa",
    "Rahisi kutumia",
    "Vipengele vya kusaidia",
    "Vipande vya programu",
    "Usalama",
    "Kila mtu anaweza kuitumia",
    "Kasi",
    "Uamini",
    "Vidokezo vya kusaidia",
    "Majaribio",
    "Nafasi ya kukua",
  ],
  sections: {
    "01": {
      title: "Tunatengeneza nini?",
      kicker: "Anza na wazo kubwa",
      checks: ["Tunatatua nini?", "Ni kwa ajili ya nani?", "Ushindi wa kwanza ni nini?"],
      fact: "Codalot huwasaidia watoto wenye udadisi kugeuza mawazo madogo ya programu kuwa michezo, hadithi, na kujiamini.",
      observation:
        "Ukurasa wa nyumbani hueleza wazo hilo na kuwapeleka watoto moja kwa moja kwenye somo lao la kwanza.",
      risk: "Bado hatujui kama mtoto anaweza kurudi baadaye na kupata kazi yake.",
      recommendation:
        "Waulize watoto wamalize somo la kwanza, kisha waulize ni nini kiliwafanya watamani kurudi.",
    },
    "02": {
      title: "Programu imeumbwa vipi?",
      kicker: "Ijue programu yetu",
      checks: ["Ni aina gani ya programu?", "Je, vipande vinakaa sawa?", "Nani anamiliki kila eneo?"],
      fact: "Codalot ni tovuti yenye ukurasa wa nyumbani wa umma, chumba cha masomo, na seva ya usaidizi salama.",
      observation:
        "Codalot ina vyumba vya wanafunzi vinavyodumu vilivyofunguliwa kwa nambari za siri za aikoni 3 bila PII, studio ya Msimbo, na kona ya wazazi yenye mlango wa hisabati.",
      risk: "Ushiriki usiopangwa ungeweza kufichua miradi inayoweza kuhaririwa badala ya picha za kusoma tu.",
      recommendation:
        "Weka vyumba vya wanafunzi vyawe megwa kwa vidhibiti vya tokeni zilizofichwa na udumishe viungo vya umma vya kusoma tu.",
    },
    "03": {
      title: "Nani anaweza kufanya nini?",
      kicker: "Mpe kila msaidizi kazi",
      checks: [
        "Orodhesha watu wanaoitumia",
        "Mpe kila mtu kazi",
        "Jaribu milango wasiyopaswa kufungua",
      ],
      fact: "Kazi ni halisi tu wakati skrini na seva ya usaidizi wanakubaliana kuhusu hilo.",
      observation:
        "Vitendo vya wanafunzi hufanywa kupitia tokeni za vyumba zilizopangwa, huku maeneo ya wazazi yakitaka kutatua changamoto ya hisabati (mf. 14 × 3 = ?).",
      risk: "Ikiwa mlango wa wazazi utakuwa wa kudumu, watoto wajanja wanaweza kukisia jibu kwa urahisi.",
      recommendation:
        "Dumisha mipaka ya uthibitishaji ya sifuri-PII katika njia zote za wanafunzi, wazazi, na ushiriki wa umma.",
    },
    "04": {
      title: "Tuna skrini zipi?",
      kicker: "Tafuta kila kituo",
      checks: [
        "Orodhesha vituo vyote vya programu",
        "Panga kwa mambo ya polepole au yaliyopotea",
        "Kamilisha njia kuu",
      ],
      fact: "Watu wanahitaji zaidi ya ukurasa wa nyumbani ili kufurahia programu.",
      observation:
        "Skrini zote kuu zinafanya kazi: nyumbani, onboarding, njia za kujifunza, studio ya Msimbo Blockly (yenye hali za 2D na 3D Voxel), portal ya Wazazi, na kitazamaji cha umma /share/:token.",
      risk: "Mtoto anaweza kukwama wakati mtandao ni polepole, kitu kimepotea, au wanahitaji kuanza upya.",
      recommendation:
        "Toa hifadhi ya nje ya mtandao yenye ulinzi wa LocalStorage wakati mtandao umekatika.",
    },
    "05": {
      title: "Tunaweza kuhifadhi nini?",
      kicker: "Fuatilia mambo yetu",
      checks: [
        "Tengeneza mambo mapya kwa usalama",
        "Tafuta mambo yaliyohifadhiwa",
        "Badilisha au futa kwa usalama",
      ],
      fact: "Kitufe cha kuhifadhi hakijakamilika mpaka kazi iliyohifadhiwa iweze kupatikana, kubadilishwa, na kuondolewa kwa usalama.",
      observation:
        "Miradi na maendeleo ya masomo sasa huhifadhiwa kiotomatiki kwa vihesabio vya marejeleo (revision: number) kuzuia migongano ya kubadilishwa kati ya vifaa.",
      risk: "Vitanzi vya kudumu katika msimbo wa mtoto vinaweza kugandisha kichupo cha kivinjari kabla ya kuhifadhi.",
      recommendation:
        "Weka walinzi wa vitanzi upande wa mteja (>5,000 ops) kuzuia vichupo kugandisha wakati wa utekelezaji wa msimbo.",
    },
    "06": {
      title: "Tunaanzaje?",
      kicker: "Saidia watoto kupata ushindi wa kwanza",
      checks: [
        "Taja wakati wa kwanza wa furaha",
        "Onyesha umbali tuliopiga",
        "Usiache skrini tupu",
      ],
      fact: "Karibisho bora humfikisha mtoto kwenye ushindi wa kwanza wa kufuraha haraka.",
      observation:
        "Ukurasa wa nyumbani hufungua chumba cha masomo chenye maendeleo, mhariri, kitufe cha kumaliza wazi, na ufikiaji wa papo hapo wa Studio ya Msimbo.",
      risk: "Mtoto akiondoka, anahitaji njia rahisi ya kurudi kwenye kazi yake iliyohifadhiwa bila nywila ngumu.",
      recommendation: "Weka mfumo wa nambari ya siri ya aikoni 3 rahisi kukumbuka na angavu kwenye kila kifaa.",
    },
    "07": {
      title: "Kurasa huongea vipi?",
      kicker: "Linda chumba cha nyuma",
      checks: [
        "Seva hukagua nani anauliza",
        "Seva hukagua ujumbe",
        "Ujumbe wa hitilafu hubaki wa kirafiki",
      ],
      fact: "Skrini inaweza kuficha kitufe, lakini seva ya usaidizi pekee ndiyo inaweza kukagua kweli nani anauliza.",
      observation:
        "Mservaji wa Express hushughulikia /api/room/auth, /api/projects/:id, /api/projects/:id/share, /api/share/:token, na /api/parent/feed kwa uthibitishaji wa ingizo na ukomo wa kiwango.",
      risk: "Mashambulizi ya nguvu dhidi ya nafasi ya nambari ya siri ya aikoni 3 yanaweza kugundua vyumba vilivyo hai.",
      recommendation: "Lazimisha ukomo wa kiwango cha IP kwenye uthibitishaji wa chumba kuzuia uvamizi wa nambari za siri.",
    },
    "08": {
      title: "Mambo yaliyohifadhiwa huishi wapi?",
      kicker: "Fanya data kuwa ya kuaminika",
      checks: [
        "Mambo yaliyohifadhiwa yanalingana",
        "Hakuna kinachohifadhiwa nusu",
        "Programu inaweza kukua kwa usalama",
      ],
      fact: "Kazi iliyohifadhiwa haipaswi kutoweka katikati au kumilikiwa na mtu asiye sahihi.",
      observation:
        "Safu ya adapta ya uhifadhi inayobadilishwa huhifadhi kwa usalama vyumba, miradi, na hatua bila PII yoyote ya mtoto.",
      risk: "Kushindwa au uharibifu wa disk kunaweza kuathiri faili za JSON za ndani katika mazingira ya maendeleo.",
      recommendation:
        "Hifadhi uorodheshaji wa nambari za siri zilizofichwa na uweke vipeperushi vya vyumba kirafiki (mf. curious-tiger-84).",
    },
    "09": {
      title: "Tunaweza kuliweka salama?",
      kicker: "Kagua kufuli za usalama",
      checks: [
        "Watu sahihi pekee huingia",
        "Vitalu vyetu vya ujenzi ni salama",
        "Programu hufunga mlango kwa usalama",
      ],
      fact: "Usalama humaanisha milango iliyofungwa, vitalu vya ujenzi vya kuaminika, na mpango mzuri wa mshangao — si tu kuingia.",
      observation:
        "Kichujio cha maandishi salama kwa watoto huficha maneno yasiyofaa na kuzuia uvujaji wa barua pepe/namba za simu. Changamoto za wazazi zinazobadilika huzuia viungo vya nje.",
      risk: "Rasilimali za media za nje zinaweza kutopatikana au kupakia vifuatiliaji vya wahusika wa tatu.",
      recommendation:
        "Kagua tegemezi mara kwa mara na uhakikishe usanisi wa sauti unatumia Web Audio API safi bila media za nje zisizoaminika.",
    },
    "10": {
      title: "Tunajali vipi data?",
      kicker: "Linda faragha ya mtoto",
      checks: ["Jua tunachokusanya", "Wauruhusu watu kukirudisha", "Uliza mtu mzima kwanza"],
      fact: "Kusema “futa data yangu” huwa na maana tu wakati data inatoweka kweli.",
      observation:
        "Utiifu kamili wa COPPA: hakuna PII ya mtoto inayoombwa au kuhifadhiwa — hakuna majina halisi, barua pepe, nywila, au maeneo.",
      risk: "Sehemu za fomu bila makusudi zinaweza kukusanya taarifa binafsi bila taarifa.",
      recommendation: "Endelea kutegemea nambari za siri za aikoni 3 na milango ya wazazi kwa uhifadhi wa faragha.",
    },
    "11": {
      title: "Itabaki haraka?",
      kicker: "Iweke kwa kasi",
      checks: [
        "Ijaribu kwenye muunganisho halisi",
        "Panga nyakati za polepole",
        "Weka orodha kubwa kwa kasi",
      ],
      fact: "Programu inapaswa kubaki kusaidia hata wakati mtandao una siku ya polepole.",
      observation:
        "Upakuaji wa kwanza ni karibu kB 600 na ujenzi hutuomba tuifanye iwe ndogo; hakuna lengo la kasi lililoandikwa.",
      risk: "Kuongeza vyumba na zana zaidi kunaweza kufanya somo la kwanza lihisike polepole kwenye mtandao wa shule au simu.",
      recommendation:
        "Chagua lengo la kasi, pakia vyumba vikubwa tu inapohitajika, na jaribu somo kwenye muunganisho wa polepole.",
    },
    "12": {
      title: "Kila mtu anaweza kuitumia?",
      kicker: "Fanya kila njia ifanye kazi",
      checks: ["Ijaribu bila kipanya", "Sema mabadiliko kwa sauti", "Eleza makosa kwa uwazi"],
      fact: "Kila mtu anapaswa kuweza kutumia programu kwa zana zinazofaa kwake.",
      observation:
        "Tunatumia vitufe, viungo, na kisanduku cha kuandika kilichopachikwa jina, lakini hatujajaribu programu kwa kibodi au msomaji wa skrini.",
      risk: "Mtoto asisikie msimbo wake ulifanya kazi au ajue kitufe kinaenda wapi.",
      recommendation: "Jaribu kila njia bila kipanya, tangaza mabadiliko kwa sauti, na eleza makosa kwa uwazi.",
    },
    "13": {
      title: "Tunapaswa kuangalia nini?",
      kicker: "Angalia mambo mazuri",
      checks: [
        "Angalia matukio makuu",
        "Tambua mambo yanapovunjika",
        "Unganisha vidokezo na safari",
      ],
      fact: "Vidokezo vizuri hutuambia watoto wanafurahi lini na programu inahitaji msaada lini.",
      observation: "Hatujahesabu mwanzo wa masomo, utekelezaji wa msimbo, masomo yaliyokamilika, au nyakati za kuvunjika bado.",
      risk: "Hatuwezi kujua sehemu gani inahisi vizuri au wapi watoto wanakwama.",
      recommendation: "Chagua vidokezo vichache vya kusaidia vya kuhesabu, na uliza mtu mzima kabla ya kuvikusanya.",
    },
    "14": {
      title: "Tulijaribu kweli?",
      kicker: "Jaribu njia ya furaha",
      checks: ["Jaribu vipande vidogo", "Jaribu safari nzima", "Jaribu milango ya usalama"],
      fact: "Kujaribu programu wenyewe hutusaidia kupata mshangao kabla ya watoto halisi.",
      observation:
        "Majaribio madogo matano ya misaidizi hufaulu, lakini hakuna aliyajaribu somo nzima, njia ya kibodi, au mlango uliofungwa.",
      risk: "Mabadiliko yanaweza kuvunja kimya kimya somo la kufuraha au kumruhusu mtu asiye sahihi.",
      recommendation:
        "Jaribu somo la kwanza kutoka mwanzo hadi mwisho, jaribu bila kipanya, na jaribu milango inayopaswa kubaki imefungwa.",
    },
    "15": {
      title: "Nini kinahitaji kurekebishwa kwanza?",
      kicker: "Chagua mambo muhimu",
      checks: [
        "Taja ukubwa wa kila tatizo",
        "Elekeza kwenye kidokezo",
        "Rekebisha matatizo makubwa kwanza",
      ],
      fact: "Ni bora kusema “bado hatujui” kuliko kubahatisha.",
      observation:
        "Tumemaliza 4 kati ya ukaguzi 16, kwa hivyo nambari hii ni ishara ya maendeleo — si beji ya kuwa tayari kuzindua.",
      risk: "Alama inayong'aa inaweza kuficha mambo ambayo hatujayakagua, kama kuhifadhi, faragha, na milango iliyofungwa.",
      recommendation: "Weka mambo yasiyojulikana yawe ya kuonekana, weka alama matatizo makubwa kwanza, na upe kila marekebisho msaidizi.",
    },
    "16": {
      title: "Tunafanya nini baadaye?",
      kicker: "Tengeneza orodha ya hatua zinazofuata",
      checks: [
        "Mpe kila marekebisho msaidizi",
        "Weka hatua kwa mpangilio",
        "Chagua: tayari au endelea kujenga",
      ],
      fact: "Ukaguzi unapaswa kuisha na orodha fupi ya vya kujaribu baadaye.",
      observation:
        "Hatua zetu kuu zinazofuata ni vyumba vya kibinafsi, maendeleo yaliyohifadhiwa, faragha ya mtoto, seva ya usaidizi salama, na majaribio ya safari nzima.",
      risk: "Kutuma mfano mzuri mapema sana kunaweza kufanya wazo la kufuraha liwe gumu kuaminiwa.",
      recommendation:
        "Tengeneza orodha ya siku 30, chagua msaidizi kwa kila hatua, na kagua kila moja kabla ya siku ya uzinduzi.",
    },
  } as Record<
    string,
    { title: string; kicker: string; checks: string[]; fact: string; observation: string; risk: string; recommendation: string }
  >,
} as const;
