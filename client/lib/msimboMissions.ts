export type MsimboLanguage = "en" | "sw";

export type MsimboMissionCopy = {
  title: string;
  story: string;
  goal: string;
  hint: string;
  steps?: string[];
};

export type MsimboCheck = {
  minSay?: number;
  minMove?: number;
  minMoveRight?: number;
  requireIf?: boolean;
  sayIncludes?: string;
};

export type MsimboMission = {
  id: number;
  emoji: string;
  concept: string;
  en: MsimboMissionCopy;
  sw: MsimboMissionCopy;
  check: MsimboCheck;
};

export const msimboUi = {
  en: {
    hint: "Hint",
    run: "Run",
    ready: "Ready.",
    ok: "Yes! Mission complete. ",
    almost: "Almost. Try the hint.",
    broke: "Something in the blocks broke.",
    aiOff: "AI hints are turned off for this class.",
    englishOnly: "EN only",
    aiOffLabel: "AI off",
    guideTitle: "How to build it",
    guideDone: "All steps ticked? Press Run!",
    map: "Map",
    journeyTitle: "Njia ya Msimbo",
    journeySub: "Pick a mission to visit",
  },
  sw: {
    hint: "Kidokezo",
    run: "Endesha",
    ready: "Tayari.",
    ok: "Hongera! Umefaulu. ",
    almost: "Karibu! Jaribu kidokezo.",
    broke: "Kosa katika vitalu.",
    aiOff: "AI imezimwa na mwalimu wa darasa.",
    englishOnly: "Kiingereza tu",
    aiOffLabel: "AI imezimwa",
    guideTitle: "Jinsi ya kujenga",
    guideDone: "Hatua zimekwisha? Bonyeza Endesha!",
    map: "Ramani",
    journeyTitle: "Njia ya Msimbo",
    journeySub: "Chagua safari ya kwenda",
  },
} as const;

export const msimboMissions: MsimboMission[] = [
  {
    id: 1,
    emoji: "🚌",
    concept: "sequence",
    en: {
      title: "Karibu Arusha",
      story: "The bajaj is at the Clock Tower. Make it greet Arusha in two languages.",
      goal: "Say two greetings",
      hint: "Use two yellow Say blocks under When run.",
      steps: [
        "Drag a yellow Say block from the toolbox on the left.",
        "Snap it under the orange When run block.",
        "Click its text and type a greeting — like Habari Arusha!",
        "Snap a second Say block under the first, with a greeting in another language.",
        "Press Run (or Space) — the bajaj greets Arusha!",
      ],
    },
    sw: {
      title: "Karibu Arusha",
      story: "Bajaj iko Clock Tower. Iambie isalimie Arusha kwa lugha mbili.",
      goal: "Salamu mbili",
      hint: "Tumia vitalu viwili vya Sema chini ya Anza.",
      steps: [
        "Buruta kitalu cha njano Sema kutoka kwenye sanduku kushoto.",
        "Kigandishe chini ya kitalu cha chungwa Anza.",
        "Bonyeza maandishi yake uandike salamu — kama Habari Arusha!",
        "Gandisha kitalu cha pili cha Sema chini ya kwanza, kwa lugha nyingine.",
        "Bonyeza Endesha — bajaj inasalimia Arusha!",
      ],
    },
    check: { minSay: 2 },
  },
  {
    id: 2,
    emoji: "🍌",
    concept: "repeat",
    en: {
      title: "Count the bananas",
      story: "Mama mboga has bananas. Count them out loud three times.",
      goal: "Repeat a say 3 times",
      hint: "Wrap Say inside Repeat 3 times.",
      steps: [
        "Drag a green Repeat block from Loops and snap it under When run.",
        "Drag a yellow Say block inside the Repeat — inside, not under!",
        "Click the text and type what the market seller calls out.",
        "Press Run — the call repeats three times, like counting bananas.",
      ],
    },
    sw: {
      title: "Hesabu ndizi",
      story: "Mama mboga ana ndizi. Hesabu kwa sauti mara tatu.",
      goal: "Sema mara 3",
      hint: "Weka Sema ndani ya Rudia mara 3.",
      steps: [
        "Buruta kitalu cha kijani Rudia kutoka Loops, kigandishe chini ya Anza.",
        "Weka kitalu cha njano Sema ndani ya Rudia — ndani, sio chini!",
        "Bonyeza maandishi uandike lile ambalo muuzaji huita.",
        "Bonyeza Endesha — wito unarudiwa mara tatu, kama kuhesabu ndizi.",
      ],
    },
    check: { minSay: 3 },
  },
  {
    id: 3,
    emoji: "🚌",
    concept: "move",
    en: {
      title: "Bajaj to Njiro",
      story: "Drive the bajaj right toward Njiro.",
      goal: "Move right at least twice",
      hint: "Two Move right blocks, or Repeat 2 times.",
      steps: [
        "Drag a blue Move block from Move and snap it under When run.",
        "Make sure the arrow points right — toward Njiro.",
        "Snap a second Move right block under the first.",
        "Press Run — the bajaj rolls toward Njiro!",
      ],
    },
    sw: {
      title: "Bajaj kwenda Njiro",
      story: "Endesha bajaj kulia kuelekea Njiro.",
      goal: "Sogea kulia mara 2",
      hint: "Sogea kulia mara mbili.",
      steps: [
        "Buruta kitalu cha bluu Sogea kutoka Move, kigandishe chini ya Anza.",
        "Hakikisha mshale unaelekea kulia — kuelekea Njiro.",
        "Gandisha kitalu cha pili cha Sogea kulia chini ya kwanza.",
        "Bonyeza Endesha — bajaj inaenda Njiro!",
      ],
    },
    check: { minMoveRight: 2 },
  },
  {
    id: 4,
    emoji: "🌧️",
    concept: "if",
    en: {
      title: "Too much rain?",
      story: "If it is raining, say chukua mwavuli (take an umbrella).",
      goal: "Use an if block",
      hint: "If-block with a true value, then Say.",
      steps: [
        "Drag a dark If block from Logic and snap it under When run.",
        "Drag the small true block and drop it into the If's mouth.",
        "Put a Say block inside the If: type chukua mwavuli.",
        "Press Run — the program checks, then decides to speak!",
      ],
    },
    sw: {
      title: "Mvua nyingi?",
      story: "Kama inanyesha, sema chukua mwavuli.",
      goal: "Tumia kama",
      hint: "Kitalu cha kama + Sema.",
      steps: [
        "Buruta kitalu cheusi Kama kutoka Logic, kigandishe chini ya Anza.",
        "Weka kitalu kidogo cha kweli ndani ya kinywa cha Kama.",
        "Weka Sema ndani ya Kama: andika chukua mwavuli.",
        "Bonyeza Endesha — programu hukagua, kisha inaamua kusema!",
      ],
    },
    check: { requireIf: true, minSay: 1 },
  },
  {
    id: 5,
    emoji: "🦒",
    concept: "loop+counter",
    en: {
      title: "Giraffe count",
      story: "At the park gate, count four giraffes.",
      goal: "Repeat 4 times",
      hint: "Repeat 4 + Say giraffe.",
      steps: [
        "Drag a green Repeat block from Loops and snap it under When run.",
        "Click the Repeat's number and change it to 4 — four giraffes.",
        "Drag a yellow Say block inside the Repeat and type twiga.",
        "Press Run — you count the giraffes at the gate!",
      ],
    },
    sw: {
      title: "Hesabu twiga",
      story: "Langoni la hifadhi, hesabu twiga wanne.",
      goal: "Rudia 4",
      hint: "Rudia 4 + Sema twiga.",
      steps: [
        "Buruta kitalu cha kijani Rudia kutoka Loops, kigandishe chini ya Anza.",
        "Bonyeza namba ya Rudia ubadilishe kuwa 4 — twiga wanne.",
        "Weka kitalu cha njano Sema ndani ya Rudia, andika twiga.",
        "Bonyeza Endesha — unahesabu twiga langoni!",
      ],
    },
    check: { minSay: 4 },
  },
  {
    id: 6,
    emoji: "🏔️",
    concept: "nested-loop-lite",
    en: {
      title: "Kilimanjaro steps",
      story: "Climb in three short steps. Each step is a move.",
      goal: "Move three times",
      hint: "Repeat 3 times: Move.",
      steps: [
        "Drag a green Repeat block from Loops under When run.",
        "Set the Repeat number to 3 — three climbing steps.",
        "Put a blue Move block inside the Repeat.",
        "Press Run — climb, climb, climb up Kilimanjaro!",
      ],
    },
    sw: {
      title: "Ngazi za Kilimanjaro",
      story: "Panda hatua tatu fupi.",
      goal: "Sogea mara 3",
      hint: "Rudia 3: Sogea.",
      steps: [
        "Buruta kitalu cha kijani Rudia kutoka Loops chini ya Anza.",
        "Weka namba ya Rudia kuwa 3 — hatua tatu za kupanda.",
        "Weka kitalu cha bluu Sogea ndani ya Rudia.",
        "Bonyeza Endesha — panda, panda, panda Kilimanjaro!",
      ],
    },
    check: { minMove: 3 },
  },
  {
    id: 7,
    emoji: "🔔",
    concept: "events",
    en: {
      title: "School bell",
      story: "When the program runs, the class says Tumeanza!",
      goal: "One clear greeting",
      hint: "When run → Say Tumeanza!",
      steps: [
        "Drag one yellow Say block and snap it under When run.",
        "Click the text and type Tumeanza!",
        "Press Run — the school bell rings out your greeting.",
      ],
    },
    sw: {
      title: "Kengele ya shule",
      story: "Programu inapoanza, darasa lasema Tumeanza!",
      goal: "Salamu moja",
      hint: "Anza → Sema Tumeanza!",
      steps: [
        "Buruta kitalu kimoja cha njano Sema, kigandishe chini ya Anza.",
        "Bonyeza maandishi uandike Tumeanza!",
        "Bonyeza Endesha — kengele ya shule inalia salamu yako.",
      ],
    },
    check: { minSay: 1 },
  },
  {
    id: 8,
    emoji: "🔐",
    concept: "compare",
    en: {
      title: "Password gate",
      story: "The gate opens only if you say the secret word open.",
      goal: "Say the word open",
      hint: "Say block with the text open.",
      steps: [
        "Drag a yellow Say block and snap it under When run.",
        "Click the text and type the secret word: open.",
        "Press Run — the gate hears the password and opens!",
      ],
    },
    sw: {
      title: "Lango la nenosiri",
      story: "Lango linafunguka ukisema neno open.",
      goal: "Sema open",
      hint: "Sema neno open.",
      steps: [
        "Buruta kitalu cha njano Sema, kigandishe chini ya Anza.",
        "Bonyeza maandishi uandike nenosiri: open.",
        "Bonyeza Endesha — lango linasikia nenosiri linafunguka!",
      ],
    },
    check: { sayIncludes: "open" },
  },
  {
    id: 9,
    emoji: "🧮",
    concept: "operators",
    en: {
      title: "Mama mboga change",
      story: "Say the change out loud at least twice (price then change).",
      goal: "Two say blocks",
      hint: "Say the price, then say the change.",
      steps: [
        "Snap a yellow Say block under When run and type the price — like Mia mbili!",
        "Snap a second Say block under it and type the change — like Chenji hamsini!",
        "Press Run — mama mboga calls the price and the change.",
      ],
    },
    sw: {
      title: "Chenji ya mama mboga",
      story: "Sema bei na chenji.",
      goal: "Sema mara 2",
      hint: "Sema bei, kisha chenji.",
      steps: [
        "Gandisha kitalu cha njano Sema chini ya Anza, andika bei — kama Mia mbili!",
        "Gandisha kitalu cha pili cha Sema, andika chenji — kama Chenji hamsini!",
        "Bonyeza Endesha — mama mboga anasema bei na chenji.",
      ],
    },
    check: { minSay: 2 },
  },
  {
    id: 10,
    emoji: "🥾",
    concept: "nested-repeat",
    en: {
      title: "Two camps",
      story: "Walk two stages up the mountain. Each stage has two steps.",
      goal: "Move at least 4 times",
      hint: "Repeat 2 outside, Repeat 2 inside, Move.",
      steps: [
        "Drag a green Repeat block under When run — this is the outer loop.",
        "Put a second Repeat block inside the first one.",
        "Put a blue Move block inside the inner Repeat.",
        "Press Run — two stages, two steps each: four moves!",
      ],
    },
    sw: {
      title: "Kambi mbili",
      story: "Panda hatua mbili, mara mbili.",
      goal: "Sogea mara 4",
      hint: "Rudia 2 nje, Rudia 2 ndani, Sogea.",
      steps: [
        "Buruta kitalu cha kijani Rudia chini ya Anza — hiki ni cha nje.",
        "Weka kitalu cha pili cha Rudia ndani ya cha kwanza.",
        "Weka kitalu cha bluu Sogea ndani ya Rudia ya ndani.",
        "Bonyeza Endesha — hatua mbili, mara mbili kila moja: mara 4!",
      ],
    },
    check: { minMove: 4 },
  },
  {
    id: 11,
    emoji: "🛤️",
    concept: "else-if",
    en: {
      title: "Two roads",
      story: "At Usa River the road splits. Use if, then say which way you go.",
      goal: "If + say",
      hint: "If true, Say left or right.",
      steps: [
        "Drag a dark If block from Logic under When run.",
        "Drop the small true block into the If's mouth.",
        "Put a Say block inside the If: type which road — left or right.",
        "Press Run — the program picks a road and announces it!",
      ],
    },
    sw: {
      title: "Barabara mbili",
      story: "Usa River barabara inagawanyika. Tumia kama, kisha sema njia.",
      goal: "Kama + sema",
      hint: "Kama kweli, Sema kushoto au kulia.",
      steps: [
        "Buruta kitalu cheusi Kama kutoka Logic chini ya Anza.",
        "Weka kitalu kidogo cha kweli ndani ya kinywa cha Kama.",
        "Weka Sema ndani ya Kama: andika njia — kushoto au kulia.",
        "Bonyeza Endesha — programu inachagua njia, inatangaza!",
      ],
    },
    check: { requireIf: true, minSay: 1 },
  },
  {
    id: 12,
    emoji: "📋",
    concept: "lists-intro",
    en: {
      title: "Class register",
      story: "Call three names from the register, one after another.",
      goal: "Say three names",
      hint: "Three Say blocks, or Repeat 3.",
      steps: [
        "Snap a yellow Say block under When run and type a friend's name.",
        "Snap a second Say block with another name.",
        "Snap a third Say block — the register calls three names.",
        "Press Run — roll call!",
      ],
    },
    sw: {
      title: "Rejesta ya darasa",
      story: "Ita majina matatu, moja baada ya jingine.",
      goal: "Sema majina 3",
      hint: "Vitalu vitatu vya Sema, au Rudia 3.",
      steps: [
        "Gandisha kitalu cha njano Sema chini ya Anza, andika jina la rafiki.",
        "Gandisha kitalu cha pili cha Sema na jina lingine.",
        "Gandisha kitalu cha tatu cha Sema — rejesta inaita majina matatu.",
        "Bonyeza Endesha — kuhesabiwa!",
      ],
    },
    check: { minSay: 3 },
  },
  {
    id: 13,
    emoji: "⚽",
    concept: "list-pick",
    en: {
      title: "Football scores",
      story: "Announce the winner, then cheer twice.",
      goal: "Say then repeat cheer",
      hint: "Say the team, Repeat 2, Say goal.",
      steps: [
        "Snap a Say block under When run and type your team's name.",
        "Snap a green Repeat block under it and set it to 2.",
        "Put a Say block inside the Repeat that says goal!",
        "Press Run — announce the winner, then cheer twice!",
      ],
    },
    sw: {
      title: "Matokeo ya mpira",
      story: "Tangaza mshindi, kisha shangilia mara mbili.",
      goal: "Sema kisha shangilia",
      hint: "Sema timu, Rudia 2, Sema goal.",
      steps: [
        "Gandisha kitalu cha Sema chini ya Anza, andika jina la timu yako.",
        "Gandisha kitalu cha kijani Rudia chini yake, weka 2.",
        "Weka kitalu cha Sema ndani ya Rudia kinachosema goal!",
        "Bonyeza Endesha — tangaza mshindi, shangilia mara mbili!",
      ],
    },
    check: { minSay: 3 },
  },
  {
    id: 14,
    emoji: "🌤️",
    concept: "reuse",
    en: {
      title: "Weather week",
      story: "Greet the class, then greet again as if you reused the same idea.",
      goal: "Say twice",
      hint: "Two Say blocks with a greeting.",
      steps: [
        "Snap a Say block under When run and type a greeting — like Habari.",
        "Snap a second Say block under it with the same greeting again.",
        "Press Run — the same idea, used twice. That's reuse!",
      ],
    },
    sw: {
      title: "Hali ya hewa",
      story: "Salimia darasa, kisha salimia tena.",
      goal: "Sema mara 2",
      hint: "Vitalu viwili vya Sema.",
      steps: [
        "Gandisha kitalu cha Sema chini ya Anza, andika salamu — kama Habari.",
        "Gandisha kitalu cha pili cha Sema na salamu ile ile tena.",
        "Bonyeza Endesha — wazo moja, likitumika mara mbili!",
      ],
    },
    check: { minSay: 2 },
  },
  {
    id: 15,
    emoji: "🚙",
    concept: "params-lite",
    en: {
      title: "Ngorongoro jeep",
      story: "The jeep inches forward three times around the crater rim.",
      goal: "Move 3 times",
      hint: "Repeat 3 + Move.",
      steps: [
        "Drag a green Repeat block under When run and set it to 3.",
        "Put a blue Move block inside the Repeat.",
        "Press Run — the jeep inches along the crater rim!",
      ],
    },
    sw: {
      title: "Jipu la Ngorongoro",
      story: "Jipu inasogea hatua tatu pembezoni mwa korongo.",
      goal: "Sogea mara 3",
      hint: "Rudia 3 + Sogea.",
      steps: [
        "Buruta kitalu cha kijani Rudia chini ya Anza, weka 3.",
        "Weka kitalu cha bluu Sogea ndani ya Rudia.",
        "Bonyeza Endesha — jipu inasogea pembezoni mwa korongo!",
      ],
    },
    check: { minMove: 3 },
  },
  {
    id: 16,
    emoji: "🐐",
    concept: "while-lite",
    en: {
      title: "Lost goat",
      story: "Keep calling the goat until you have called three times.",
      goal: "Say 3 times",
      hint: "Repeat 3 + Say mbuzi.",
      steps: [
        "Drag a green Repeat block under When run, set to 3.",
        "Put a Say block inside the Repeat and type mbuzi!",
        "Press Run — keep calling until the goat hears you!",
      ],
    },
    sw: {
      title: "Mbuzi aliyepotea",
      story: "Ita mbuzi hadi mara tatu.",
      goal: "Sema mara 3",
      hint: "Rudia 3 + Sema mbuzi.",
      steps: [
        "Buruta kitalu cha kijani Rudia chini ya Anza, weka 3.",
        "Weka kitalu cha Sema ndani ya Rudia, andika mbuzi!",
        "Bonyeza Endesha — ita mbuzi hadi asikie!",
      ],
    },
    check: { minSay: 3 },
  },
  {
    id: 17,
    emoji: "🗺️",
    concept: "coords",
    en: {
      title: "Market map",
      story: "Go right, say the stall name, go right again.",
      goal: "Move and talk",
      hint: "Move, Say, Move.",
      steps: [
        "Snap a blue Move block under When run — go to the first stall.",
        "Snap a Say block under it and type the stall's name.",
        "Snap one more Move block — on to the next stall.",
        "Press Run — walk the market and call out the stalls!",
      ],
    },
    sw: {
      title: "Ramani ya soko",
      story: "Sogea kulia, sema jina la duka, sogea tena.",
      goal: "Sogea na sema",
      hint: "Sogea, Sema, Sogea.",
      steps: [
        "Gandisha kitalu cha bluu Sogea chini ya Anza — nenda dukani la kwanza.",
        "Gandisha kitalu cha Sema chini yake, andika jina la duka.",
        "Gandisha kitalu kingine cha Sogea — endelea kwa duka linalofuata.",
        "Bonyeza Endesha — tembea sokoni, tangaza maduka!",
      ],
    },
    check: { minMove: 2, minSay: 1 },
  },
  {
    id: 18,
    emoji: "❓",
    concept: "input-if",
    en: {
      title: "Quiz master",
      story: "Ask a question with Say, then use If to give the answer.",
      goal: "If + two says",
      hint: "Say the question, If, Say the answer.",
      steps: [
        "Snap a Say block under When run and type a quiz question.",
        "Snap a dark If block under it, with the true block in its mouth.",
        "Put a Say block inside the If and type the answer.",
        "Press Run — ask, then reveal the answer!",
      ],
    },
    sw: {
      title: "Mwalimu wa maswali",
      story: "Uliza swali kwa Sema, kisha Kama ili kutoa jibu.",
      goal: "Kama + sema 2",
      hint: "Sema swali, Kama, Sema jibu.",
      steps: [
        "Gandisha kitalu cha Sema chini ya Anza, andika swali la maswali.",
        "Gandisha kitalu cheusi Kama chini yake, na kitalu cha kweli kinywani.",
        "Weka kitalu cha Sema ndani ya Kama, andika jibu.",
        "Bonyeza Endesha — uliza, kisha funua jibu!",
      ],
    },
    check: { requireIf: true, minSay: 2 },
  },
  {
    id: 19,
    emoji: "🥭",
    concept: "combine",
    en: {
      title: "Catch the mangoes",
      story: "Move to the tree, call three mangoes down.",
      goal: "Move + say 3",
      hint: "Move once, Repeat 3, Say mango.",
      steps: [
        "Snap a blue Move block under When run — walk to the mango tree.",
        "Snap a green Repeat block under it, set to 3.",
        "Put a Say block inside the Repeat that says embe!",
        "Press Run — call three mangoes down from the tree!",
      ],
    },
    sw: {
      title: "Shika maembe",
      story: "Sogea kwenye mti, ita maembe matatu.",
      goal: "Sogea + sema 3",
      hint: "Sogea mara moja, Rudia 3, Sema embe.",
      steps: [
        "Gandisha kitalu cha bluu Sogea chini ya Anza — nenda kwenye mwembe.",
        "Gandisha kitalu cha kijani Rudia chini yake, weka 3.",
        "Weka kitalu cha Sema ndani ya Rudia kinachosema embe!",
        "Bonyeza Endesha — ita maembe matatu kutoka mtini!",
      ],
    },
    check: { minMove: 1, minSay: 3 },
  },
  {
    id: 20,
    emoji: "🌟",
    concept: "showcase",
    en: {
      title: "My Arusha story",
      story: "Tell your own short Arusha story: move, talk, and use a repeat or an if.",
      goal: "Move, say twice, and if or 3+ says",
      hint: "Combine Move, Say, and Repeat or If.",
      steps: [
        "Plan your short story: where do you go, and what do you say?",
        "Snap a Move block under When run — start the journey.",
        "Add Say blocks for your story's words — at least two.",
        "Add a Repeat or an If block to make it interesting.",
        "Press Run and tell your Arusha story to the class!",
      ],
    },
    sw: {
      title: "Hadithi yangu ya Arusha",
      story: "Simulia hadithi fupi: sogea, sema, na tumia rudia au kama.",
      goal: "Sogea, sema mara 2, na kama au sema 3+",
      hint: "Unganisha Sogea, Sema, na Rudia au Kama.",
      steps: [
        "Panga hadithi yako fupi: unaenda wapi, unasema nini?",
        "Gandisha kitalu cha Sogea chini ya Anza — anza safari.",
        "Ongeza vitalu vya Sema kwa maneno ya hadithi — angalau viwili.",
        "Ongeza kitalu cha Rudia au Kama kuifanya ya kufurahisha.",
        "Bonyeza Endesha, simulia hadithi yako ya Arusha kwa darasa!",
      ],
    },
    check: { minMove: 1, minSay: 2 },
  },
];
