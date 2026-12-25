/**
 * Kiswahili copies for the Learn hub content, keyed by content id.
 * Render sites fall back to English whenever a key is missing —
 * see `t(english, swMap[id]?.field)` in client/pages/Learn.tsx.
 * Register matches msimboMissions.ts: Tanzanian, kid-simple.
 */

export const lessonSw: Record<
  string,
  { title: string; detail: string; prompt: string; instructions: string }
> = {
  // ---- Idea Quest 101 ----
  crew: {
    title: "Kutana na timu ya mawazo",
    detail: "Somo 1 · dak 8",
    prompt: "Sema habari kwa timu yako mpya ya mawazo.",
    instructions: "Kutana na mawazo madogo yanayofanya kila mradi ufanye kazi pamoja.",
  },
  hello: {
    title: "Mfanye Nova aseme habari",
    detail: "Somo 2 · dak 12",
    prompt: "Hebu tumfundishe Nova kumsalimia rafiki.",
    instructions:
      "Badilisha jina ndani ya alama za kunukuu, kisha endesha code yako uone Nova akisema habari.",
  },
  adventure: {
    title: "Chagua safari yako mwenyewe",
    detail: "Somo 3 · dak 15",
    prompt: "Ipe hadithi yako mapinduzi mawili ya kushangaza.",
    instructions:
      "Tumia uchaguzi kumpeleka shujaa wako mahali mapya. Hakuna safari mbaya.",
  },
  variables: {
    title: "Ipe mawazo yako majina",
    detail: "Somo 4 · dak 10",
    prompt: "Saidia code yako kukumbuka vitu vitatu unavyovipenda.",
    instructions:
      "Tengeneza lebo za rangi, vitafunio, na nguvu maalum, kisha vionyeshe Nova.",
  },
  dance: {
    title: "Ifanye icheze",
    detail: "Somo 5 · dak 14",
    prompt: "Ongeza mtikisiko mdogo kwa mradi wako.",
    instructions:
      "Badilisha mwendo ili mhusika wako aruke, azunguke, au acheze njia unayoweza kubuni wewe pekee.",
  },
  story: {
    title: "Simulia hadithi kwa code",
    detail: "Somo 6 · dak 16",
    prompt: "Jenga hadithi ndogo yenye mwanzo, katikati, na mshangao.",
    instructions:
      "Panga hatua za hadithi yako kwa mpangilio na uache msomaji agundue mshangao.",
  },
  pet: {
    title: "Jenga gwaride la wanyama",
    detail: "Mradi · dak 20",
    prompt: "Ilete gwaride zima la wanyama uhai.",
    instructions:
      "Chagua wanyama, sauti zao, na mpangilio wanaovuka skrini.",
  },
  finale: {
    title: "Mchezo wako mwenyewe mdogo",
    detail: "Changamoto · dak 25",
    prompt: "Changanya nguvu zako pendwa za code katika mchezo mmoja mdogo.",
    instructions:
      "Chagua lengo, ongeza mshangao, na utengeneze mchezo unaofanana nawe.",
  },

  // ---- Game Makers ----
  "game-start": {
    title: "Kutana na ulimwengu wako wa mchezo",
    detail: "Somo 1 · dak 10",
    prompt: "Chagua ulimwengu wa mchezo wako wa kwanza.",
    instructions:
      "Chagua mahali, shujaa, na kitu kimoja mchezaji wako anaweza kugundua.",
  },
  "game-score": {
    title: "Fanya alama ing'are",
    detail: "Somo 2 · dak 14",
    prompt: "Mpe mchezaji wako sababu ya kushangilia.",
    instructions:
      "Ongeza nyota kwenye alama kila mchezaji wako anapopata kitu maalum.",
  },
  "game-rules": {
    title: "Buni kanuni ya mchezo",
    detail: "Somo 3 · dak 16",
    prompt: "Tengeneza kanuni moja inayobadilisha kila kitu.",
    instructions:
      "Jaribu kipima muda, mlango wa siri, au kiumbe rafiki anayetoa kidokezo.",
  },
  "game-build": {
    title: "Jenga kiwango chako cha kwanza",
    detail: "Mradi · dak 25",
    prompt: "Buni kiwango chenye mshangao mmoja wa akili.",
    instructions:
      "Weka mawazo yako kwenye njia ambayo marafiki zako wanaweza kucheza kuanzia mwanzo hadi mwisho.",
  },

  // ---- Web Wonderers ----
  "web-start": {
    title: "Sema habari kwa wavuti",
    detail: "Somo 1 · dak 9",
    prompt: "Tengeneza kona yako ya kwanza ya wavuti.",
    instructions:
      "Chagua kichwa kinachofanya mtu awe na hamu ya kutembelea.",
  },
  "web-color": {
    title: "Paka rangi kwa code",
    detail: "Somo 2 · dak 13",
    prompt: "Ipe ukurasa wako hadithi ya rangi.",
    instructions:
      "Chagua rangi zinazofanya ukurasa wako uonekane wa jua, wa siri, au wako kabisa.",
  },
  "web-link": {
    title: "Jenga kiungo rafiki",
    detail: "Somo 3 · dak 12",
    prompt: "Saidia wageni kupata kitu kipya kizuri.",
    instructions:
      "Andika lebo ya kiungo inayowaambia watu haswa itakapeleka wapi.",
  },
  "web-publish": {
    title: "Sambaza kona yako ya wavuti",
    detail: "Mradi · dak 22",
    prompt: "Weka mawazo yako mahali marafiki wanaweza kutembelea.",
    instructions:
      "Angalia ukurasa wako, ushiriki na mkubwa, na usherehekee uzinduzi.",
  },

  // ---- Python Pioneers ----
  "python-variables": {
    title: "Pa jina wazo lako la kwanza",
    detail: "Misheni 1 · dak 12",
    prompt: "Ipe mawazo yako ya Python majina muhimu.",
    instructions:
      "Tengeneza variable kwa rangi unayoipenda, kisha muulize Python kuionyesha.",
  },
  "python-loops": {
    title: "Rudia ajabu ndogo",
    detail: "Misheni 2 · dak 15",
    prompt: "Tumia loop kufanya wazo moja litokee mara tatu.",
    instructions:
      "Chagua kitu cha furaha cha kurudia na uangalie programu yako ikifanya kazi.",
  },
  "python-functions": {
    title: "Jenga function ya kusaidia",
    detail: "Misheni 3 · dak 18",
    prompt: "Fundisha Python hila inayoweza kutumika tena.",
    instructions:
      "Andika function inayomsalimia rafiki, kisha uiite kwa jina jipya.",
  },
  "python-project": {
    title: "Tengeneza kalkuleta ya mfukoni",
    detail: "Mradi · dak 25",
    prompt: "Changanya variables na functions kuwa chombo muhimu.",
    instructions:
      "Chagua namba mbili, zionganishe, na ufanye matokeo yasomeke kwa urahisi.",
  },

  // ---- Logic Lab ----
  "logic-patterns": {
    title: "Vunja mfumo",
    detail: "Misheni 1 · dak 8",
    prompt: "Tafuta kinachofuata na ueleze kidokezo chako.",
    instructions:
      "Tafuta kanuni iliyojificha kwenye mfululizo kabla hujachagua jibu.",
  },
  "logic-conditions": {
    title: "Fungua mlango wa siri",
    detail: "Misheni 2 · dak 12",
    prompt: "Tumia masharti kuchagua njia sahihi.",
    instructions:
      "Angalia kidokezo, kisha msaidie mchunguzi wako kuamua mlango gani wa kufungua.",
  },
  "logic-debug": {
    title: "Tafuta hitilafu tatu ndogo",
    detail: "Changamoto · dak 20",
    prompt: "Kuwa mvuaji wa hitilafu na utengeneze programu ya kushangaza.",
    instructions:
      "Soma vidokezo, fanya mabadiliko moja kwa wakati, na ujaribu mawazo yako.",
  },

  // ---- Creative Studio ----
  "creative-motion": {
    title: "Fanya umbo licheze",
    detail: "Misheni 1 · dak 10",
    prompt: "Ipe umbo mwendo ambao wewe pekee unaweza kubuni.",
    instructions:
      "Chagua mwelekeo na mpigo, kisha fikiria jinsi uhuishaji wako unavyohisi.",
  },
  "creative-story": {
    title: "Tunga hadithi ndogo",
    detail: "Misheni 2 · dak 14",
    prompt: "Changanya mhusika, mahali, na mshangao.",
    instructions:
      "Panga hatua tatu za hadithi kwa mpangilio na uache msomaji agundue mshangao.",
  },
  "creative-showcase": {
    title: "Tengeneza bango la wazo lako",
    detail: "Mradi · dak 22",
    prompt: "Onyesha ulimwengu unachotaka kujua.",
    instructions:
      "Chagua kichwa, rangi, na sentensi moja inayofanya mtu ataka kuchunguza.",
  },
};

export const pathwaySw: Record<
  string,
  { title: string; description: string; lessons: string; badge: string }
> = {
  quest: {
    title: "Safari ya Mawazo 101",
    description: "Nguvu zako za kwanza za coding na hadithi za Nova",
    lessons: "misheni 8",
    badge: "Mwanzo",
  },
  games: {
    title: "Watengenezaji wa Michezo",
    description: "Jenga ulimwengu wa 3D voxel unaoweza kucheza",
    lessons: "misheni 10",
    badge: "Shirikishi",
  },
  web: {
    title: "Wachunguzi wa Wavuti",
    description: "Tengeneza kona hai ya wavuti inayohuishwa",
    lessons: "misheni 12",
    badge: "Ubunifu",
  },
  python: {
    title: "Waanzilishi wa Python",
    description: "Geuza mawazo kuwa programu halisi na mantiki",
    lessons: "misheni 9",
    badge: "Code Halisi",
  },
  logic: {
    title: "Maabara ya Mantiki",
    description: "Vunja algoriti, ona mitindo na tengeneza hitilafu",
    lessons: "misheni 7",
    badge: "Kutatua Matatizo",
  },
  creative: {
    title: "Studio ya Ubunifu",
    description: "Tengeneza muziki, sauti, mwendo na hadithi",
    lessons: "misheni 8",
    badge: "Sanaa & Sauti",
  },
};

export const levelSw: Record<number, { title: string; message: string }> = {
  1: { title: "Mchunguzi wa Cheche", message: "Unachukua hatua zako za kwanza za ubunifu!" },
  2: { title: "Mgunduzi wa Mitindo", message: "Unaona jinsi code inavyorudia." },
  3: { title: "Mjengaji wa Ulimwengu", message: "Unajenga ulimwengu wengine wanaweza kucheza." },
  4: { title: "Bingwa wa Mantiki", message: "Unaunganisha mawazo makubwa pamoja." },
};

export const lessonTypeSw: Record<string, string> = {
  Welcome: "Karibu",
  Lesson: "Somo",
  Mission: "Misheni",
  Project: "Mradi",
  Challenge: "Changamoto",
  Puzzle: "Fumbo",
  Debugging: "Urekebishaji",
  "Story lab": "Maabara ya hadithi",
  Animation: "Uhuishaji",
};

export const homeworkSw: Record<
  string,
  { title: string; kind: string; detail: string; due: string; progress: string; tasks: string[] }
> = {
  steps: {
    title: "Kiamsha kinywa kwa mpangilio",
    kind: "Mpangilio",
    detail: "Karatasi & penseli · dak 10",
    due: "Leo",
    progress: "Tayari kuanza",
    tasks: [
      "Andika hatua 6 za kutengeneza kiamsha kinywa",
      "Zipange kwa mpangilio sahihi",
      "Muulize mkubwa: nini kitatokea ikiwa hatua ya 3 itakuja kwanza?",
    ],
  },
  loop: {
    title: "Makofi & maguto loop",
    kind: "Mizunguko",
    detail: "Kutembea · dak 10",
    due: "Leo",
    progress: "Tayari kuanza",
    tasks: [
      "Tengeneza mfano: kofi, kofi, guto",
      "Mfundishe mtu nyumbani",
      "Imejirudia mara ngapi? Andika namba",
    ],
  },
  sketch: {
    title: "Chora ramani ya mchezo",
    kind: "Tengeneza nyumbani",
    detail: "Karatasi & penseli · dak 15",
    due: "Kesho",
    progress: "Hatua 1 kati ya 3",
    tasks: [
      "Chora vyumba vitatu kwenye karatasi",
      "Ongeza nyota moja ya siri",
      "Mwanishie rafiki mahali pa kuanzia",
    ],
  },
  cond: {
    title: "Kanuni za kama-basi za nyumbani",
    kind: "Masharti",
    detail: "Maneno & mawazo · dak 15",
    due: "Wiki hii",
    progress: "Tayari kuanza",
    tasks: [
      "Andika kanuni 3 kama: KAMA mvua inanyesha BASI tunakaa ndani",
      "Tunga kanuni moja ya kuchekesha",
      "Zijaribu kwa mkubwa",
    ],
  },
  count: {
    title: "Matematembezi ya kuhesabu",
    kind: "Loop + kihesabu",
    detail: "Matematembezi mafupi · dak 15",
    due: "Wiki hii",
    progress: "Tayari kuanza",
    tasks: [
      "Chagua kitu cha kuhesabu unapotembea (milango, miti, mbwa)",
      "Kihesabu na mkubwa",
      "Andika namba yako kwa tarakimu kubwa na uonyeshe jinsi loop inaweza kuhesabu",
    ],
  },
  story: {
    title: "Simulia hadithi ya sehemu tatu",
    kind: "Maabara ya hadithi",
    detail: "Maneno & vidokezo · dak 20",
    due: "Wiki hii",
    progress: "Tayari kuanza",
    tasks: [
      "Andika kidokezo cha mwanzo",
      "Ongeza mshangao katikati",
      "Chagua mwisho wa furaha",
    ],
  },
  robot: {
    title: "Mfundishe roboti wa kibinadamu",
    kind: "Tengeneza nyumbani",
    detail: "Kutembea · dak 10",
    due: "Wiki hii",
    progress: "Tayari kuanza",
    tasks: [
      "Andika amri tatu rahisi",
      "Muombe mkubwa azifuate",
      "Rekebisha makanganyiko yoyote ya kuchekesha",
    ],
  },
  list: {
    title: "Mhifadhi wa orodha ya soko",
    kind: "Orodha",
    detail: "Karatasi & jikoni · dak 15",
    due: "Wiki hii",
    progress: "Tayari kuanza",
    tasks: [
      "Andika orodha ya ununuzi ya vitu 5",
      "Futa kimoja na uongeze kipya — hiyo ni update!",
      "Uliza: kompyuta ingekumbukaje orodha nzima?",
    ],
  },
};

export const quizSw: { question: string; options: string[] }[] = [
  {
    question: "Variable ni kama nini?",
    options: [
      "Sanduku lenye lebo linalohifadhi wazo",
      "Kitufe kinachozima kompyuta",
      "Uchawi unaofanya kazi mara moja tu",
    ],
  },
  {
    question: "Kwa nini waprogramu hutumia loops?",
    options: [
      "Kurudia vitendo bila kuziandika tena",
      "Kufuta kazi zao haraka",
      "Kufanya skrini ifike giza",
    ],
  },
  {
    question: "Unapaswa kufanya nini kwanza code inapovunjika?",
    options: [
      "Badilisha kidokezo kimoja kidogo na ujaribu tena",
      "Futa kila kitu na uanze upya",
      "Muulize kompyuta kwa nini imekasirika",
    ],
  },
];
