export type LessonPlan = {
  id: string;
  title: string;
  duration: string;
  concept: string;
  missions: string;
  objective: string;
  flow: string[];
  boardNote: string;
};

export const lessonPlans: LessonPlan[] = [
  {
    id: "lesson-1",
    title: "Karibu Arusha — first build",
    duration: "40 min",
    concept: "Sequencing: blocks run in order",
    missions: "Mission 1",
    objective: "Every explorer joins the class and makes the bajaj greet Arusha in two languages.",
    flow: [
      "Write the class code on the board. Kids open the join link and pick their 3 secret icons.",
      "Open Msimbo Studio together. Point at the toolbox, the canvas, and the Run button.",
      "Explorers follow the on-screen step guide — walk the room while they build.",
      "Press Run together. Listen for the class cheering at the bajaj's greeting.",
      "Invite 2–3 volunteers to show their greetings. First stars land on the roster.",
    ],
    boardNote: "The step guide on the canvas does the demo for you — resist explaining blocks first.",
  },
  {
    id: "lesson-2",
    title: "Loops are magic",
    duration: "45 min",
    concept: "Repetition: one block, many actions",
    missions: "Missions 2–3",
    objective: "Explorers wrap a Say inside Repeat, then drive the bajaj right twice.",
    flow: [
      "Warm-up: clap a pattern 3 times. 'Who wants to do it 30 times?' — that's a loop.",
      "Mission 2: count the bananas. Watch for Say inside vs under the Repeat — the classic mix-up.",
      "Mission 3: drive the bajaj to Njiro. Two Move blocks or a Repeat 2 — both count.",
      "Early finishers: swap a Repeat around one Move and compare.",
      "Close by counting stars on the teacher dashboard together.",
    ],
    boardNote: "Draw a circle arrow on the board — Repeat means 'do it again'.",
  },
  {
    id: "lesson-3",
    title: "Decisions and weather",
    duration: "45 min",
    concept: "Conditionals: if this, then that",
    missions: "Mission 4 (+ Mission 7 bonus)",
    objective: "Explorers use an If block so the program decides what to say.",
    flow: [
      "Role-play: 'If it is raining…' — kids shout 'chukua mwavuli!' That is an if-statement.",
      "Mission 4: put an If block under When run, drop a true inside it, then a Say.",
      "Ask the class: what happens if the condition is false? (Nothing — and that's correct.)",
      "Mission 7 bonus: the school bell — one clean greeting on run.",
      "Wrap: who can explain 'if' to the person next to them in one sentence?",
    ],
    boardNote: "Write 'KAMA … basi …' on the board — if and then are already in their language.",
  },
];
