import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleHelp,
  ClipboardCheck,
  Code2,
  Eye,
  FileText,
  Flame,
  FolderOpen,
  Gamepad2,
  GraduationCap,
  HeartHandshake,
  Info,
  KeyRound,
  LockKeyhole,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
  TerminalSquare,
  Trophy,
  Users,
  Video,
  Zap,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { getActiveRoom, reportRoomProgress, subscribeRoom, ActiveRoomState } from "@/lib/roomSession";
import { getClassRoster } from "@/lib/classSession";
import type { ClassRosterResponse } from "@shared/api";
import { PASSCODE_ICONS } from "@shared/lib/icons";
import { PasscodeModal } from "@/components/PasscodeModal";
import { useLang } from "@/lib/marketingLang";
import { lessonSw, pathwaySw, levelSw, lessonTypeSw, homeworkSw, quizSw } from "@/lib/learnContentSw";
import { StudioDashboard } from "@/components/StudioDashboard";
import { SoundStudioModal } from "@/components/SoundStudioModal";
import { ArScannerModal } from "@/components/ArScannerModal";
import { playPop, playSnap, playCoin, playVictory, playBoing } from "@/lib/soundFx";

type PathwayId = "quest" | "games" | "web" | "python" | "logic" | "creative";
type HubTab = "lessons" | "homework" | "quiz" | "leaderboard";

type Lesson = {
  id: string;
  title: string;
  detail: string;
  type: string;
  prompt: string;
  instructions: string;
  starter: string;
  word: string;
  locked?: boolean;
};

const pathways: {
  id: PathwayId;
  title: string;
  description: string;
  lessons: string;
  badge: string;
  emoji: string;
  gradient: string;
  color: string;
}[] = [
  {
    id: "quest",
    title: "Idea Quest 101",
    description: "Your first coding superpowers & Nova stories",
    lessons: "8 missions",
    badge: "Beginner",
    emoji: "🚀",
    gradient: "from-mint-dark to-forest",
    color: "bg-mint/60 border-mint text-mint-dark",
  },
  {
    id: "games",
    title: "Game Makers",
    description: "Build 3D voxel worlds that you can play",
    lessons: "10 missions",
    badge: "Interactive",
    emoji: "🎮",
    gradient: "from-coral to-[#B44A3C]",
    color: "bg-coral/10 border-coral/25 text-coral",
  },
  {
    id: "web",
    title: "Web Wonderers",
    description: "Make a living animated corner of the web",
    lessons: "12 missions",
    badge: "Creative",
    emoji: "🌐",
    gradient: "from-berry to-berry-deep",
    color: "bg-lilac/50 border-lilac text-berry-deep",
  },
  {
    id: "python",
    title: "Python Pioneers",
    description: "Turn ideas into real typed programs & logic",
    lessons: "9 missions",
    badge: "Real Code",
    emoji: "🐍",
    gradient: "from-[#E3A72F] to-[#A87B1B]",
    color: "bg-butter/40 border-butter text-[#8A6A14]",
  },
  {
    id: "logic",
    title: "Logic Lab",
    description: "Crack algorithms, spot patterns & debug bugs",
    lessons: "7 missions",
    badge: "Problem Solving",
    emoji: "🧩",
    gradient: "from-forest to-forest-deep",
    color: "bg-fog border-rule text-forest",
  },
  {
    id: "creative",
    title: "Creative Studio",
    description: "Synthesize music, sound FX, motion & story labs",
    lessons: "8 missions",
    badge: "Art & Sound",
    emoji: "🎨",
    gradient: "from-berry-deep to-[#5B2B57]",
    color: "bg-lilac/40 border-lilac/60 text-berry-deep",
  },
];

const lessonPlans: Record<PathwayId, Lesson[]> = {
  quest: [
    { id: "crew", title: "Meet the idea crew", detail: "Lesson 1 · 8 min", type: "Welcome", prompt: "Say hello to your new idea crew.", instructions: "Meet the tiny ideas that make every project work together.", starter: "// Meet your code crew!\nconst buddy = \"Nova\";\n\nintroduce(buddy);", word: "const" },
    { id: "hello", title: "Make Nova say hello", detail: "Lesson 2 · 12 min", type: "Lesson", prompt: "Let’s teach Nova how to greet a friend.", instructions: "Change the name between the quotation marks, then run your code to see Nova say hello.", starter: '// Make Nova say hello!\nconst friend = "Riley";\n\nsayHello(friend);', word: "const" },
    { id: "adventure", title: "Choose your own adventure", detail: "Lesson 3 · 15 min", type: "Lesson", prompt: "Give your story two surprising turns.", instructions: "Use a choice to send your hero somewhere new. There is no wrong adventure.", starter: "// Choose a path!\nconst path = \"moon\";\n\nstartAdventure(path);", word: "if" },
    { id: "variables", title: "Give your ideas names", detail: "Lesson 4 · 10 min", type: "Lesson", prompt: "Help your code remember three favorite things.", instructions: "Create labels for a color, a snack, and a superpower, then show them to Nova.", starter: '// Give your ideas names!\nconst color = "blue";\nconst snack = "popcorn";\n\nshowIdeas(color, snack);', word: "variable" },
    { id: "dance", title: "Make it dance", detail: "Lesson 5 · 14 min", type: "Lesson", prompt: "Add a little wiggle to your project.", instructions: "Change the move so your character bounces, spins, or does a dance only you could invent.", starter: "// Make it dance!\nconst move = \"spin\";\n\ndance(move);", word: "function" },
    { id: "story", title: "Tell a story with code", detail: "Lesson 6 · 16 min", type: "Story lab", prompt: "Build a tiny story with a beginning, middle, and twist.", instructions: "Put your story beats in order and let your reader discover the surprise.", starter: "// A tiny story!\nconst beginning = \"Once upon a time\";\n\nshareStory(beginning);", word: "sequence" },
    { id: "pet", title: "Build a pet parade", detail: "Project · 20 min", type: "Project", prompt: "Bring a whole pet parade to life.", instructions: "Choose the pets, their sounds, and the order they march across the screen.", starter: "// Pet parade!\nconst pets = [\"cat\", \"dog\"];\n\nstartParade(pets);", word: "array" },
    { id: "finale", title: "Your very own mini game", detail: "Challenge · 25 min", type: "Challenge", prompt: "Mix your favorite code powers into one mini game.", instructions: "Pick a goal, add a surprise, and make a game that feels like you.", starter: "// Your mini game!\nconst goal = \"find the star\";\n\nlaunchGame(goal);", word: "event", locked: true },
  ],
  games: [
    { id: "game-start", title: "Meet your game world", detail: "Lesson 1 · 10 min", type: "Welcome", prompt: "Choose a world for your first game.", instructions: "Pick a setting, a hero, and one thing your player can discover.", starter: "// Choose your world!\nconst world = \"cloud city\";\n\nopenWorld(world);", word: "scene" },
    { id: "game-score", title: "Make a score sparkle", detail: "Lesson 2 · 14 min", type: "Lesson", prompt: "Give your player a reason to cheer.", instructions: "Add a star to the score whenever your player finds something special.", starter: "// Add a star!\nlet score = 0;\n\ncollectStar(score);", word: "let" },
    { id: "game-rules", title: "Invent a game rule", detail: "Lesson 3 · 16 min", type: "Lesson", prompt: "Make one rule that changes everything.", instructions: "Try a timer, a secret door, or a friendly creature who gives clues.", starter: "// A new rule!\nconst rule = \"find the key\";\n\nplayBy(rule);", word: "rule" },
    { id: "game-build", title: "Build your first level", detail: "Project · 25 min", type: "Project", prompt: "Design a level with one clever surprise.", instructions: "Put your ideas in a path your friends can play from start to finish.", starter: "// Build a level!\nconst level = [\"start\", \"bridge\", \"star\"];\n\nopenLevel(level);", word: "array" },
  ],
  web: [
    { id: "web-start", title: "Say hello to the web", detail: "Lesson 1 · 9 min", type: "Welcome", prompt: "Make your very first web corner.", instructions: "Choose a title that makes someone curious to look around.", starter: "// Your web corner!\nconst title = \"Riley's rocket club\";\n\nshowTitle(title);", word: "title" },
    { id: "web-color", title: "Paint with code", detail: "Lesson 2 · 13 min", type: "Lesson", prompt: "Give your page a color story.", instructions: "Pick colors that make your page feel sunny, mysterious, or completely you.", starter: '// Pick a color!\nconst color = "sunset";\n\npaintPage(color);', word: "style" },
    { id: "web-link", title: "Build a friendly link", detail: "Lesson 3 · 12 min", type: "Lesson", prompt: "Help visitors find the next cool thing.", instructions: "Write a link label that tells people exactly where it will take them.", starter: '// Add a link!\nconst label = "See my projects";\n\naddLink(label);', word: "link" },
    { id: "web-publish", title: "Share your web corner", detail: "Project · 22 min", type: "Project", prompt: "Put your ideas somewhere friends can visit.", instructions: "Check your page, share it with a grown-up, and celebrate the launch.", starter: "// Ready to share!\nconst page = \"my bright corner\";\n\nsharePage(page);", word: "publish" },
  ],
  python: [
    { id: "python-variables", title: "Name your first idea", detail: "Mission 1 · 12 min", type: "Welcome", prompt: "Give your Python ideas useful names.", instructions: "Create a variable for a favorite color, then ask Python to show it.", starter: 'color = "sunset"\n\nprint(color)', word: "variable" },
    { id: "python-loops", title: "Repeat a tiny wonder", detail: "Mission 2 · 15 min", type: "Mission", prompt: "Use a loop to make one idea happen three times.", instructions: "Choose something joyful to repeat and watch your program do the work.", starter: 'for star in range(3):\n    print("shine")', word: "loop" },
    { id: "python-functions", title: "Build a helper function", detail: "Mission 3 · 18 min", type: "Mission", prompt: "Teach Python a reusable trick.", instructions: "Write a function that greets a friend, then call it with a new name.", starter: 'def greet(name):\n    print("Hi, " + name)\n\ngreet("Riley")', word: "function" },
    { id: "python-project", title: "Make a pocket calculator", detail: "Project · 25 min", type: "Project", prompt: "Combine variables and functions into a useful tool.", instructions: "Choose two numbers, add them together, and make the result easy to read.", starter: 'first = 8\nsecond = 5\n\nprint(first + second)', word: "input" },
  ],
  logic: [
    { id: "logic-patterns", title: "Crack the pattern", detail: "Mission 1 · 8 min", type: "Puzzle", prompt: "Find what comes next and explain your clue.", instructions: "Look for the rule hiding in the sequence before you choose an answer.", starter: "// Pattern: 2, 4, 6, ?\nconst next = 8;\n\nexplain(next);", word: "pattern" },
    { id: "logic-conditions", title: "Open the secret door", detail: "Mission 2 · 12 min", type: "Mission", prompt: "Use a condition to choose the right path.", instructions: "Check the clue, then help your explorer decide which door to open.", starter: 'const key = "moon";\n\nif (key === "moon") {\n  openDoor();\n}', word: "condition" },
    { id: "logic-debug", title: "Find three tiny bugs", detail: "Challenge · 20 min", type: "Debugging", prompt: "Be a bug hunter and repair a surprising program.", instructions: "Read the clues, make one change at a time, and test your thinking.", starter: "// Something is not right yet!\nconst answer = 3 + 3;\n\ncheck(answer);", word: "debug" },
  ],
  creative: [
    { id: "creative-motion", title: "Make a shape dance", detail: "Mission 1 · 10 min", type: "Animation", prompt: "Give a shape a movement only you would invent.", instructions: "Pick a direction and a rhythm, then imagine how your animation feels.", starter: 'const move = "spin";\n\nanimate(move);', word: "event" },
    { id: "creative-story", title: "Compose a tiny story", detail: "Mission 2 · 14 min", type: "Story lab", prompt: "Mix a character, a place, and a surprise.", instructions: "Put three story beats in order and let your reader discover the twist.", starter: 'const hero = "a brave moon mouse";\n\ntellStory(hero);', word: "sequence" },
    { id: "creative-showcase", title: "Create your idea poster", detail: "Project · 22 min", type: "Project", prompt: "Show the world what you are curious about.", instructions: "Choose a title, a color, and one sentence that makes someone want to explore.", starter: 'const title = "My next big idea";\n\nmakePoster(title);', word: "design" },
  ],
};

const levels = [
  { level: 1, title: "Spark Explorer", minXp: 0, message: "Taking your first creative steps!" },
  { level: 2, title: "Pattern Spotter", minXp: 80, message: "Seeing how code loops and repeats." },
  { level: 3, title: "World Builder", minXp: 180, message: "Creating worlds others can play." },
  { level: 4, title: "Logic Master", minXp: 300, message: "Connecting big ideas together." },
];

const homework = [
  { id: "steps", title: "Breakfast in order", kind: "Sequence", detail: "Paper & pencil · 10 min", color: "bg-mint/40", due: "Today", progress: "Ready to start", tasks: ["Write the 6 steps for making breakfast", "Number them in the right order", "Ask a grown-up: what happens if step 3 comes first?"] },
  { id: "loop", title: "Clap & stomp loop", kind: "Loops", detail: "Moving around · 10 min", color: "bg-butter/50", due: "Today", progress: "Ready to start", tasks: ["Make a pattern: clap, clap, stomp", "Teach it to someone at home", "How many times did it repeat? Write the number down"] },
  { id: "sketch", title: "Draw a game map", kind: "Make at home", detail: "Paper & pencil · 15 min", color: "bg-mint/40", due: "Tomorrow", progress: "Step 1 of 3", tasks: ["Draw three rooms on paper", "Add one secret star", "Show a friend where to start"] },
  { id: "cond", title: "If-then house rules", kind: "Conditionals", detail: "Words & thinking · 15 min", color: "bg-lilac/45", due: "This week", progress: "Ready to start", tasks: ["Write 3 rules like: IF it rains THEN we stay inside", "Make up one funny rule", "Test them on a grown-up"] },
  { id: "count", title: "The counting walk", kind: "Loop + counter", detail: "A short walk · 15 min", color: "bg-mint/40", due: "This week", progress: "Ready to start", tasks: ["Pick something to count on a walk (doors, trees, dogs)", "Count it with a grown-up", "Write your number in big digits and show how a loop could count it"] },
  { id: "story", title: "Tell a three-part tale", kind: "Story lab", detail: "Words & clues · 20 min", color: "bg-lilac/45", due: "This week", progress: "Ready to start", tasks: ["Write the beginning clue", "Add a surprise in the middle", "Choose a happy ending"] },
  { id: "robot", title: "Teach a human robot", kind: "Make at home", detail: "Moving around · 10 min", color: "bg-butter/50", due: "This week", progress: "Ready to start", tasks: ["Write three simple commands", "Ask a grown-up to follow them", "Fix any funny mix-ups"] },
  { id: "list", title: "Market list keeper", kind: "Lists", detail: "Paper & kitchen · 15 min", color: "bg-coral/30", due: "This week", progress: "Ready to start", tasks: ["Write a shopping list of 5 things", "Cross one off and add a new one — that's update!", "Ask: how would a computer remember the whole list?"] },
];

// XP points per event-id prefix — must match the amounts passed to awardXp
const XP_EVENT_POINTS: Record<string, number> = { run: 10, lesson: 40, make: 30, quiz: 60 };

const friendScores = [
  { name: "Maya", initials: "M", color: "bg-mint", level: 3, missions: 8, stars: 24, focus: "Game Makers" },
  { name: "Kofi", initials: "K", color: "bg-butter", level: 2, missions: 5, stars: 14, focus: "Idea Quest" },
  { name: "Zoe", initials: "Z", color: "bg-coral/30", level: 2, missions: 4, stars: 10, focus: "Logic Lab" },
];

const quizQuestions = [
  { question: "What is a variable like?", options: ["A labeled box that holds an idea", "A button that turns off the computer", "A magic spell that only works once"], correct: 0 },
  { question: "Why do programmers use loops?", options: ["To repeat actions without writing them again", "To delete their work quickly", "To make the screen go dark"], correct: 0 },
  { question: "What should you do first when code breaks?", options: ["Change one small clue and test again", "Erase everything and start over", "Ask the computer why it is mad"], correct: 0 },
];

export default function Learn() {
  const { lang, t } = useLang();
  const [searchParams] = useSearchParams();
  const [activePathway, setActivePathway] = useState<PathwayId>("quest");
  const [activeLessonIndex, setActiveLessonIndex] = useState(1);
  const [hubTab, setHubTab] = useState<HubTab>("lessons");
  // Hydrate XP + already-earned events from the persisted room session so
  // kids keep progress across reloads and never double-award stars.
  const initialXpEvents = (getActiveRoom()?.completedMissions ?? []).filter(
    (id) => XP_EVENT_POINTS[id.split(":")[0]]
  );
  const [xpEvents, setXpEvents] = useState<string[]>(initialXpEvents);
  const [xp, setXp] = useState(() =>
    initialXpEvents.reduce((sum, id) => sum + (XP_EVENT_POINTS[id.split(":")[0]] ?? 0), 0)
  );
  const [completedLessons, setCompletedLessons] = useState<string[]>(() =>
    (getActiveRoom()?.completedMissions ?? [])
      .filter((m) => m.startsWith("lesson:"))
      .map((m) => m.slice(7))
  );
  const [pathwayProgress, setPathwayProgress] = useState<Record<PathwayId, number>>(() => {
    const done = new Set(
      (getActiveRoom()?.completedMissions ?? [])
        .filter((m) => m.startsWith("lesson:"))
        .map((m) => m.slice(7))
    );
    const progress = { quest: 0, games: 0, web: 0, python: 0, logic: 0, creative: 0 };
    for (const pid of Object.keys(lessonPlans) as PathwayId[]) {
      const lessons = lessonPlans[pid];
      progress[pid] = Math.round((lessons.filter((l) => done.has(l.id)).length / lessons.length) * 100);
    }
    return progress;
  });
  const [selectedHomeworkId, setSelectedHomeworkId] = useState("steps");
  const [homeworkChecks, setHomeworkChecks] = useState<Record<string, number[]>>({});
  const [completedHomework, setCompletedHomework] = useState<string[]>(() =>
    (getActiveRoom()?.completedMissions ?? [])
      .filter((m) => m.startsWith("make:"))
      .map((m) => m.slice(5))
  );
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizFinished, setQuizFinished] = useState(() =>
    (getActiveRoom()?.completedMissions ?? []).includes("quiz:complete")
  );
  const [classRoster, setClassRoster] = useState<ClassRosterResponse | null>(null);
  const [dismissedAnnounceAt, setDismissedAnnounceAt] = useState<string | null>(null);
  const [challengeSentTo, setChallengeSentTo] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [runResult, setRunResult] = useState<string>("");
  const [proctorPreview, setProctorPreview] = useState(false);

  // Room Session State
  const [activeRoom, setActiveRoom] = useState<ActiveRoomState | null>(() => getActiveRoom());

  useEffect(() => {
    const room = getActiveRoom();
    if (!room?.classCode) {
      setClassRoster(null);
      return;
    }
    let cancelled = false;
    const load = () => {
      getClassRoster(room.classCode!, room.token)
        .then((data) => { if (!cancelled) setClassRoster(data); })
        .catch(() => { if (!cancelled) setClassRoster(null); });
    };
    load();
    const timer = setInterval(load, 15000);
    return () => { cancelled = true; clearInterval(timer); };
  }, [activeRoom?.classCode]);
  const [isPasscodeModalOpen, setIsPasscodeModalOpen] = useState(false);
  const [isSoundStudioOpen, setIsSoundStudioOpen] = useState(false);
  const [isArScannerOpen, setIsArScannerOpen] = useState(false);
  const [displayMode, setDisplayMode] = useState<"dashboard" | "lessons">("dashboard");

  useEffect(() => {
    return subscribeRoom((room) => setActiveRoom(room));
  }, []);

  const requestedLanguage = searchParams.get("language");
  const requestedTab = searchParams.get("tab");

  useEffect(() => {
    if (requestedLanguage === "python") {
      setActivePathway("python");
      setDisplayMode("lessons");
    } else if (requestedLanguage === "javascript") {
      setActivePathway("web");
      setDisplayMode("lessons");
    }
    if (requestedTab === "lessons") {
      setDisplayMode("lessons");
    }
  }, [requestedLanguage, requestedTab]);

  const currentLevel = useMemo(() => {
    return [...levels].reverse().find((item) => xp >= item.minXp) ?? levels[0];
  }, [xp]);

  const nextLevel = useMemo(() => {
    return levels.find((item) => item.minXp > xp);
  }, [xp]);

  const levelProgress = useMemo(() => {
    if (!nextLevel) return 100;
    const base = currentLevel.minXp;
    return Math.min(100, Math.max(0, Math.round(((xp - base) / (nextLevel.minXp - base)) * 100)));
  }, [currentLevel.minXp, nextLevel, xp]);

  const pathway = pathways.find((item) => item.id === activePathway) ?? pathways[0];
  const currentLessons = lessonPlans[activePathway];
  const activeLesson = currentLessons[activeLessonIndex] ?? currentLessons[0];
  const activeHomework = homework.find((item) => item.id === selectedHomeworkId) ?? homework[0];
  const currentQuestion = lang === "sw" && quizSw[quizIndex]
    ? { ...quizQuestions[quizIndex], ...quizSw[quizIndex] }
    : quizQuestions[quizIndex];
  const activeHomeworkTasks =
    lang === "sw" ? (homeworkSw[activeHomework.id]?.tasks ?? activeHomework.tasks) : activeHomework.tasks;
  const completedQuizAnswers = Object.keys(quizAnswers).length;

  const quizScore = useMemo(() => {
    return Object.entries(quizAnswers).reduce((total, [qIdx, aIdx]) => {
      return aIdx === quizQuestions[Number(qIdx)]?.correct ? total + 1 : total;
    }, 0);
  }, [quizAnswers]);

  const codeKey = `${activePathway}:${activeLesson.id}`;
  const activeCode = drafts[codeKey] ?? activeLesson.starter;

  const lessonProgress = useMemo(() => {
    const done = completedLessons.filter((id) => currentLessons.some((l) => l.id === id)).length;
    return Math.round((done / currentLessons.length) * 100);
  }, [completedLessons, currentLessons]);

  const languageLabel = activePathway === "python" ? "Python" : "JavaScript";
  const languageFileType = activePathway === "python" ? "py" : "js";

  const kidIconObj = PASSCODE_ICONS.find((i) => i.id === activeRoom?.avatar);
  const avatarEmoji = kidIconObj ? kidIconObj.emoji : "🐯";

  const awardXp = (eventId: string, amount: number, pathwayId: PathwayId = activePathway) => {
    if (xpEvents.includes(eventId)) return;
    setXpEvents((current) => [...current, eventId]);
    setXp((current) => current + amount);
    setPathwayProgress((current) => ({
      ...current,
      [pathwayId]: Math.min(100, current[pathwayId] + Math.max(2, Math.round(amount / 4))),
    }));
    reportRoomProgress({
      starsDelta: Math.max(1, Math.round(amount / 20)),
      completedMission: eventId.startsWith("run:") ? undefined : eventId,
    });
  };

  const handlePathwayChange = (pathwayId: PathwayId) => {
    playSnap();
    setActivePathway(pathwayId);
    setActiveLessonIndex(pathwayId === "quest" ? 1 : 0);
    setHubTab("lessons");
    setRunResult("");
  };

  const selectLesson = (index: number) => {
    if (currentLessons[index]?.locked) return;
    playPop();
    setActiveLessonIndex(index);
    setRunResult("");
  };

  const updateCode = (value: string) => {
    setDrafts((current) => ({ ...current, [codeKey]: value }));
    setRunResult("");
  };

  const runCode = () => {
    playPop();
    if (activeLesson.id === "hello") {
      const match = activeCode.match(/\b(?:friend|friendName)\s*=\s*["']([^"']+)["']/);
      setRunResult(t(`Nice job! Nova says: “Hi, ${match?.[1] || "friend"}!”`, `Kazi nzuri! Nova anasema: “Habari, ${match?.[1] || "rafiki"}!”`));
      awardXp(`run:${activeLesson.id}`, 10);
      playVictory();
      return;
    }
    setRunResult(t(
      `It works! Your ${activeLesson.title.toLowerCase()} is coming to life.`,
      `Inafanya kazi! ${lessonSw[activeLesson.id]?.title ?? activeLesson.title} yako inakuja hai.`
    ));
    awardXp(`run:${activeLesson.id}`, 10);
    playVictory();
  };

  const finishLesson = () => {
    if (!runResult) return;
    playCoin();
    setCompletedLessons((current) => current.includes(activeLesson.id) ? current : [...current, activeLesson.id]);
    awardXp(`lesson:${activeLesson.id}`, 40);
  };

  const toggleHomeworkTask = (index: number) => {
    playSnap();
    setHomeworkChecks((current) => {
      const currentChecks = current[activeHomework.id] ?? [];
      const nextChecks = currentChecks.includes(index) ? currentChecks.filter((item) => item !== index) : [...currentChecks, index];
      return { ...current, [activeHomework.id]: nextChecks };
    });
  };

  const submitHomework = () => {
    playVictory();
    setCompletedHomework((current) => current.includes(activeHomework.id) ? current : [...current, activeHomework.id]);
    awardXp(`make:${activeHomework.id}`, 30);
  };

  const chooseQuizAnswer = (answerIndex: number) => {
    if (quizFinished) return;
    playPop();
    setQuizAnswers((current) => ({ ...current, [quizIndex]: answerIndex }));
  };

  const advanceQuiz = () => {
    if (quizIndex === quizQuestions.length - 1) {
      setQuizFinished(true);
      playVictory();
      awardXp("quiz:complete", 60);
    } else {
      playSnap();
      setQuizIndex((current) => current + 1);
    }
  };

  const resetQuiz = () => {
    setQuizIndex(0);
    setQuizAnswers({});
    setQuizFinished(false);
  };

  const tabs: { id: HubTab; label: string; icon: typeof BookOpen }[] = [
    { id: "lessons", label: t("Idea Trail", "Njia ya Mawazo"), icon: BookOpen },
    { id: "homework", label: t("Make At Home", "Tengeneza Nyumbani"), icon: ClipboardCheck },
    { id: "quiz", label: t("Quick Check", "Jaribio la Haraka"), icon: GraduationCap },
    { id: "leaderboard", label: t("Friend Cheer", "Wenzie"), icon: Users },
  ];

  const sortedFriends = useMemo(() => {
    const byStars = (a: { stars: number; missions: number }, b: { stars: number; missions: number }) =>
      b.stars - a.stars || b.missions - a.missions;
    if (classRoster && classRoster.members.length > 0) {
      const palette = ["bg-mint", "bg-butter", "bg-coral/30", "bg-berry/30", "bg-forest/10"];
      return classRoster.members
        .map((m, i) => ({
          roomSlug: m.roomSlug,
          name: m.displayName,
          initials: PASSCODE_ICONS.find((ic) => ic.id === m.avatar)?.emoji ?? m.displayName.charAt(0),
          color: m.roomSlug === activeRoom?.roomSlug ? "bg-berry" : palette[i % palette.length],
          level: 1 + Math.floor(m.missionsCompleted / 4),
          missions: m.missionsCompleted,
          stars: m.stars,
          focus: classRoster.className,
          online: m.online,
        }))
        .sort(byStars);
    }
    const currentLearner = {
      roomSlug: activeRoom?.roomSlug || "riley",
      name: activeRoom?.roomSlug || "Riley",
      initials: "R",
      color: "bg-berry",
      level: currentLevel.level,
      missions: (activeRoom?.completedMissions ?? []).filter((m) => m.startsWith("msimbo-")).length,
      stars: activeRoom?.stars ?? 0,
      focus: languageLabel,
      online: false,
    };
    const mockFriends = friendScores.map((f) => ({ ...f, roomSlug: f.name.toLowerCase(), online: false }));
    return [currentLearner, ...mockFriends].sort(byStars);
  }, [activeRoom?.roomSlug, activeRoom?.completedMissions, activeRoom?.stars, classRoster, currentLevel.level, languageLabel]);

  return (
    <div className="min-h-screen bg-[#F7F6EE] px-4 py-6 sm:px-6 lg:px-8 pb-24">
      {displayMode === "dashboard" ? (
        <div>
          {/* View mode toggle banner */}
          <div className="mx-auto max-w-[1320px] mb-4 flex items-center justify-between">
            <span className="text-xs font-bold text-forest/60">
              {t("Welcome to Codalot Studio · 3D Voxel & Creative Coding", "Karibu Codalot Studio · Voxel 3D & Creative Coding")}
            </span>
            <button
              type="button"
              onClick={() => {
                playPop();
                setDisplayMode("lessons");
              }}
              className="inline-flex items-center gap-2 rounded-full border border-forest/15 bg-white px-4 py-2 text-xs font-black text-forest shadow-sm hover:bg-forest/5 hover:-translate-y-0.5 transition-all"
            >
              <Code2 className="size-3.5 text-mint-dark" /> {t("Open Code Missions & IDE ➔", "Fungua Misheni ya Code & IDE ➔")}
            </button>
          </div>

          <StudioDashboard
            activeRoom={activeRoom}
            xp={xp}
            classRoster={classRoster}
            onOpenSoundStudio={() => setIsSoundStudioOpen(true)}
            onOpenArScanner={() => setIsArScannerOpen(true)}
            onOpenPasscodeModal={() => setIsPasscodeModalOpen(true)}
          />
        </div>
      ) : (
        <div className="mx-auto max-w-[1240px]">
          {/* Back to Studio Dashboard banner */}
          <div className="mb-4">
            <button
              type="button"
              onClick={() => {
                playPop();
                setDisplayMode("dashboard");
              }}
              className="inline-flex items-center gap-2 rounded-full border border-forest/15 bg-white px-4 py-2 text-xs font-black text-forest shadow-sm hover:bg-forest/5 hover:-translate-y-0.5 transition-all"
            >
              ⬅ {t("Back to Studio Dashboard", "Rudi kwa Dashibodi")}
            </button>
          </div>

          {/* Top Header Capsule Bar */}
          <div className="mb-6 flex flex-col justify-between gap-4 rounded-3xl border border-forest/10 bg-white/90 p-4 shadow-sm backdrop-blur sm:flex-row sm:items-center sm:px-6 sm:py-3.5">
          <div className="flex items-center gap-3">
            <span className="grid size-12 place-items-center rounded-2xl bg-forest text-2xl shadow-inner">
              {avatarEmoji}
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-black text-forest">
                  {t("Good day", "Habari")}, {activeRoom ? activeRoom.roomSlug : "Riley"}! 👋
                </h1>
                <span className="rounded-full bg-mint/40 px-2.5 py-0.5 text-[10px] font-black text-forest">
                  {t("Level", "Kiwango")} {currentLevel.level}
                </span>
              </div>
              <p className="text-xs font-bold text-forest/60">
                {t(currentLevel.title, levelSw[currentLevel.level]?.title)} · {xp} {t("XP Earned", "XP Uliyopata")}
              </p>
            </div>
          </div>

          {/* Quick Metrics & Session Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            {activeRoom ? (
              <div className="inline-flex items-center gap-2 rounded-full border border-forest/15 bg-cream px-3 py-1.5 text-xs font-black text-forest">
                <span className="size-2 rounded-full bg-mint-dark animate-pulse" />
                <span className="font-mono text-[11px]">{activeRoom.roomSlug}</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setIsPasscodeModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full bg-forest px-4 py-2 text-xs font-black text-cream shadow-[0_3px_0_#0c241e] hover:-translate-y-0.5 transition-transform"
              >
                <KeyRound size={13} className="text-butter" /> {t("Unlock Secret Room", "Fungua Chumba cha Siri")}
              </button>
            )}

            <div className="inline-flex items-center gap-1.5 rounded-full bg-coral/15 px-3 py-1.5 text-xs font-black text-coral">
              <Flame size={14} className="fill-current" />
              <span>⭐ {activeRoom?.stars ?? 0} {t("stars", "nyota")}</span>
            </div>

            <Link
              to="/msimbo"
              className="inline-flex items-center gap-1.5 rounded-full bg-mint px-4 py-2 text-xs font-black text-forest shadow-[0_3px_0_#1a8052] hover:-translate-y-0.5 transition-transform"
            >
              <Sparkles size={13} /> {t("Open Studio", "Fungua Studio")}
            </Link>
          </div>
        </div>

        {/* Bento Row 1: Spotlight Hero Banner & Weekly Progress Calendar */}
        <div className="mb-8 grid gap-5 lg:grid-cols-12">
          {/* Spotlight Hero Banner */}
          <div className={`relative overflow-hidden rounded-[32px] bg-gradient-to-br ${pathway.gradient} p-6 sm:p-8 text-white shadow-card lg:col-span-8 flex flex-col justify-between`}>
            <div className="absolute right-4 -top-6 text-9xl opacity-20 pointer-events-none select-none">
              {pathway.emoji}
            </div>

            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-white/20 backdrop-blur px-3 py-1 text-xs font-black">
                <Sparkles size={12} className="text-butter" />
                <span>{t("Featured Adventure", "Safari Maalum")} · {t(pathway.badge, pathwaySw[pathway.id]?.badge)}</span>
              </div>

              <h2 className="mt-4 text-3xl sm:text-4xl font-black tracking-tight leading-tight">
                {t(pathway.title, pathwaySw[pathway.id]?.title)}
              </h2>
              <p className="mt-2 max-w-lg text-sm sm:text-base font-semibold text-white/85 leading-relaxed">
                {t(pathway.description, pathwaySw[pathway.id]?.description)}. {t("Next up:", "Inayofuata:")} <strong className="text-butter">{t(activeLesson.title, lessonSw[activeLesson.id]?.title)}</strong>
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-white/20 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex-1 max-w-xs">
                <div className="flex justify-between text-xs font-black mb-1.5">
                  <span>{t("Adventure Progress", "Maendeleo ya Safari")}</span>
                  <span className="text-butter">{lessonProgress}% {t("Complete", "Imekamilika")}</span>
                </div>
                <div className="h-3 w-full rounded-full bg-black/25 overflow-hidden">
                  <div
                    className="h-full bg-butter rounded-full transition-all duration-500 shadow-sm"
                    style={{ width: `${Math.max(10, lessonProgress)}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    playPop();
                    setHubTab("lessons");
                  }}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-white px-6 text-sm font-black text-forest shadow-lg hover:bg-cream hover:scale-105 active:scale-95 transition-all"
                >
                  <span>{t("Continue Lesson", "Endelea Somo")}</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
          </div>

          {/* Weekly Progress Tracker Card */}
          <div className="rounded-[32px] border border-forest/10 bg-white p-6 shadow-card lg:col-span-4 flex flex-col justify-between">
            <div className="flex items-center justify-between pb-3 border-b border-forest/8">
              <div>
                <p className="text-xs font-black uppercase tracking-wider text-berry">{t("Daily Rhythm", "Mpigo wa Kila Siku")}</p>
                <h3 className="text-lg font-black text-forest">{t("This Week's Goal", "Lengo la Wiki Hii")}</h3>
              </div>
              <span className="grid size-10 place-items-center rounded-2xl bg-coral/15 text-coral">
                <Flame size={20} className="fill-current" />
              </span>
            </div>

            {/* Mon-Fri Day Pills — real dates, today highlighted */}
            <div className="my-4 grid grid-cols-5 gap-1.5 text-center">
              {(() => {
                const today = new Date();
                const monday = new Date(today);
                monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));
                return (lang === "sw"
                  ? ["Jtt", "Jne", "Jto", "Alh", "Ijm"]
                  : ["Mon", "Tue", "Wed", "Thu", "Fri"]
                ).map((day, i) => {
                  const d = new Date(monday);
                  d.setDate(monday.getDate() + i);
                  const isToday = i === (today.getDay() + 6) % 7;
                  return (
                    <div
                      key={day}
                      className={`rounded-2xl p-2.5 flex flex-col items-center justify-between transition-colors ${
                        isToday ? "bg-mint/35 border border-mint-dark/20 text-forest" : "bg-forest/5 text-forest/40"
                      }`}
                    >
                      <span className="text-[10px] font-black uppercase">{day}</span>
                      <span className="my-1 font-mono text-sm font-black">{d.getDate()}</span>
                      <span className="grid size-5 place-items-center rounded-full bg-white shadow-sm">
                        {isToday ? <span className="size-2 rounded-full bg-mint-dark" /> : <span className="size-1.5 rounded-full bg-forest/20" />}
                      </span>
                    </div>
                  );
                });
              })()}
            </div>

            {/* Quick Stats Pill Row */}
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-forest/8 text-center">
              <div className="rounded-xl bg-forest/5 p-2.5">
                <p className="text-[10px] font-black uppercase text-forest/50">{t("Missions", "Misheni")}</p>
                <p className="text-xl font-black text-forest">
                  {(getActiveRoom()?.completedMissions ?? []).filter((m) => m.startsWith("msimbo-")).length}
                </p>
              </div>
              <div className="rounded-xl bg-butter/40 p-2.5">
                <p className="text-[10px] font-black uppercase text-forest/50">{t("Stars Earned", "Nyota Ulizopata")}</p>
                <p className="text-xl font-black text-forest">⭐ {getActiveRoom()?.stars ?? 0}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Bento Row 2: Topic Worlds Cards Grid (Laptop Interface Style) */}
        <section className="mb-8" aria-labelledby="topics-heading">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-black uppercase tracking-wider text-berry">{t("Learning Tracks", "Njia za Kujifunza")}</p>
              <h2 id="topics-heading" className="text-2xl font-black tracking-tight text-forest">
                {t("Explore Topic Worlds", "Chunguza Ulimwengu wa Mada")}
              </h2>
            </div>
            <span className="text-xs font-bold text-forest/50">{t("6 Worlds · Bilingual Blockly & Python", "Viumba 6 · Blockly & Python Lugha Mbili")}</span>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {pathways.map((item) => {
              const isActive = item.id === activePathway;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handlePathwayChange(item.id)}
                  className={`group relative overflow-hidden rounded-[26px] p-5 text-left border-2 transition-all ${
                    isActive
                      ? "border-forest bg-white shadow-[0_6px_0_#173E35]"
                      : "border-forest/8 bg-white shadow-card hover:-translate-y-1 hover:border-forest/20"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <span className="text-4xl transform group-hover:scale-110 transition-transform">
                      {item.emoji}
                    </span>
                    <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider ${item.color}`}>
                      {t(item.badge, pathwaySw[item.id]?.badge)}
                    </span>
                  </div>

                  <h3 className="mt-4 text-lg font-black text-forest group-hover:text-berry transition-colors">
                    {t(item.title, pathwaySw[item.id]?.title)}
                  </h3>
                  <p className="mt-1 text-xs font-semibold text-forest/60 line-clamp-2">
                    {t(item.description, pathwaySw[item.id]?.description)}
                  </p>

                  <div className="mt-4 flex items-center justify-between pt-3 border-t border-forest/6 text-xs font-black">
                    <span className="text-forest/50">{t(item.lessons, pathwaySw[item.id]?.lessons)}</span>
                    <div className="flex items-center gap-1.5 text-berry">
                      <span>{pathwayProgress[item.id]}%</span>
                      <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Teacher announcement — picked up on the roster poll */}
        {classRoster?.announce && classRoster.announce.at !== dismissedAnnounceAt && (
          <div
            className="mx-auto mb-6 flex max-w-2xl items-center justify-between gap-3 rounded-3xl border border-butter bg-butter/30 px-5 py-3 shadow-sm"
            data-testid="class-announce-banner"
          >
            <p className="text-sm font-black text-forest">
              📣 {classRoster.announce.text}
            </p>
            <button
              type="button"
              onClick={() => setDismissedAnnounceAt(classRoster.announce!.at)}
              className="shrink-0 rounded-full bg-forest/10 px-3 py-1 text-xs font-black text-forest hover:bg-forest/20"
              data-testid="class-announce-dismiss"
            >
              OK
            </button>
          </div>
        )}

        {/* Class goal — live progress from the roster poll */}
        {classRoster?.goal && (
          <div
            className="mx-auto mb-6 max-w-2xl rounded-3xl border border-mint-dark/25 bg-mint/20 px-5 py-3.5 shadow-sm"
            data-testid="class-goal-banner"
          >
            <div className="flex items-center justify-between text-sm font-black text-forest">
              <span>🎯 {t("Class goal: finish", "Lengo la darasa: maliza")} “{classRoster.goal.title}”</span>
              <span>{classRoster.goal.done}/{classRoster.goal.total} {t("done", "zeko")}</span>
            </div>
            <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-forest/10">
              <div
                className="h-full rounded-full bg-mint-dark transition-all"
                style={{ width: `${classRoster.goal.total ? Math.round((classRoster.goal.done / classRoster.goal.total) * 100) : 0}%` }}
              />
            </div>
          </div>
        )}

        {/* Tab Switcher Pills */}
        <div className="mb-6 flex justify-center">
          <div className="inline-flex rounded-full border border-forest/10 bg-white p-1.5 shadow-sm">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = hubTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    playSnap();
                    setHubTab(tab.id);
                  }}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-black transition-all ${
                    isActive
                      ? "bg-forest text-cream shadow-sm"
                      : "text-forest/60 hover:text-forest hover:bg-forest/5"
                  }`}
                >
                  <Icon size={14} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab 1: Interactive Lessons & Code Runner */}
        {hubTab === "lessons" && (
          <div className="grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
            {/* Left Lesson Index Sidebar */}
            <aside className="rounded-[28px] border border-forest/10 bg-white p-5 shadow-card">
              <div className="mb-4 flex items-center justify-between pb-3 border-b border-forest/8">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-wider text-berry">{t("Missions", "Misheni")}</p>
                  <h3 className="font-black text-forest">{t(pathway.title, pathwaySw[pathway.id]?.title)}</h3>
                </div>
                <span className="rounded-full bg-mint/40 px-2.5 py-0.5 text-[10px] font-black text-forest">
                  {languageLabel}
                </span>
              </div>

              <div className="space-y-2">
                {currentLessons.map((lesson, index) => {
                  const isSelected = index === activeLessonIndex;
                  const isLocked = lesson.locked;
                  const isDone = completedLessons.includes(lesson.id);

                  return (
                    <button
                      key={lesson.id}
                      type="button"
                      disabled={isLocked}
                      onClick={() => selectLesson(index)}
                      className={`flex w-full items-center gap-3 rounded-2xl p-3 text-left transition-all ${
                        isSelected
                          ? "bg-forest text-cream shadow-sm"
                          : isLocked
                          ? "opacity-40 cursor-not-allowed"
                          : "hover:bg-forest/5 text-forest"
                      }`}
                    >
                      <span
                        className={`grid size-7 shrink-0 place-items-center rounded-xl text-xs font-black ${
                          isSelected
                            ? "bg-white/20 text-cream"
                            : isDone
                            ? "bg-mint text-forest"
                            : "bg-forest/10 text-forest/70"
                        }`}
                      >
                        {isDone ? <Check size={13} strokeWidth={3} /> : index + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-black">{t(lesson.title, lessonSw[lesson.id]?.title)}</span>
                        <span className={`block text-[10px] font-bold ${isSelected ? "text-cream/60" : "text-forest/40"}`}>
                          {t(lesson.detail, lessonSw[lesson.id]?.detail)}
                        </span>
                      </div>
                      {isSelected && <ChevronRight size={14} className="shrink-0 text-butter" />}
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* Right Interactive Code Runner */}
            <main className="rounded-[28px] border border-forest/10 bg-white p-6 shadow-card">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-forest/8 gap-3">
                <div>
                  <span className="rounded-full bg-berry/15 px-3 py-1 text-[11px] font-black uppercase text-berry">
                    {t(activeLesson.type, lessonTypeSw[activeLesson.type])} · {t(activeLesson.detail, lessonSw[activeLesson.id]?.detail)}
                  </span>
                  <h3 className="mt-2 text-2xl font-black text-forest">{t(activeLesson.title, lessonSw[activeLesson.id]?.title)}</h3>
                </div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-butter/40 px-3 py-1 text-xs font-black text-forest">
                  <Star size={14} className="fill-current text-butter" />
                  <span>{t("+15 Stars", "+Nyota 15")}</span>
                </div>
              </div>

              {/* Instructions Prompt */}
              <div className="mt-4 rounded-2xl bg-mint/30 p-4 border border-mint-dark/15 text-forest">
                <p className="font-black text-sm">{t(activeLesson.prompt, lessonSw[activeLesson.id]?.prompt)}</p>
                <p className="mt-1 text-xs font-semibold text-forest/70">{t(activeLesson.instructions, lessonSw[activeLesson.id]?.instructions)}</p>
              </div>

              {/* Code Box */}
              <div className="mt-4 rounded-2xl bg-[#091512] border-2 border-forest/40 overflow-hidden shadow-inner">
                <div className="flex items-center justify-between border-b border-white/10 px-4 py-2 bg-black/30 text-xs font-mono text-white/50">
                  <span className="flex items-center gap-1.5 text-mint">
                    <TerminalSquare size={13} /> {activeLesson.id}.{languageFileType}
                  </span>
                  <span>{t("Interactive Editor", "Kihariri Shirikishi")}</span>
                </div>
                <textarea
                  value={activeCode}
                  onChange={(e) => updateCode(e.target.value)}
                  className="w-full h-36 bg-transparent p-4 font-mono text-xs text-mint outline-none resize-none leading-relaxed"
                  aria-label="Code editor"
                />
                <div className="flex items-center justify-between border-t border-white/10 px-4 py-2 bg-black/20">
                  <span className="text-[11px] font-mono text-white/40">{t("Small changes make big magic!", "Mabadiliko madogo huleta uchawi mkubwa!")}</span>
                  <button
                    type="button"
                    onClick={runCode}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-mint px-4 py-2 text-xs font-black text-forest shadow-sm hover:bg-mint/80"
                  >
                    <Play size={13} className="fill-current" /> {t("Run Code", "Endesha Code")}
                  </button>
                </div>
              </div>

              {/* Execution Feedback */}
              <div className={`mt-4 rounded-2xl p-4 border text-xs font-bold ${
                runResult ? "bg-mint/30 border-mint-dark/20 text-forest" : "bg-forest/5 border-dashed border-forest/15 text-forest/50"
              }`}>
                {runResult || t("Tap 'Run Code' to see what Nova does!", "Gusa 'Endesha Code' kuona Nova anachofanya!")}
              </div>

              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  disabled={!runResult || completedLessons.includes(activeLesson.id)}
                  onClick={finishLesson}
                  className={`inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-black transition-all ${
                    completedLessons.includes(activeLesson.id)
                      ? "bg-mint text-forest"
                      : runResult
                      ? "bg-berry text-white shadow-[0_3px_0_#823A7B] hover:-translate-y-0.5"
                      : "bg-forest/20 text-forest/40 cursor-not-allowed"
                  }`}
                >
                  {completedLessons.includes(activeLesson.id) ? (
                    <>
                      <Check size={14} strokeWidth={3} /> {t("Star Collected!", "Nyota Imepatikana!")}
                    </>
                  ) : (
                    <>
                      {t("Complete Lesson", "Maliza Somo")} <ArrowRight size={14} />
                    </>
                  )}
                </button>
              </div>
            </main>
          </div>
        )}

        {/* Tab 2: Make At Home */}
        {hubTab === "homework" && (
          <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
            <div className="space-y-3">
              {homework.map((item) => {
                const isSelected = item.id === selectedHomeworkId;
                const done = completedHomework.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedHomeworkId(item.id)}
                    className={`w-full rounded-2xl border p-4 text-left transition-all ${
                      isSelected
                        ? "border-forest bg-white shadow-[0_4px_0_#173E35]"
                        : "border-forest/8 bg-white shadow-sm hover:-translate-y-0.5"
                    }`}
                  >
                    <p className="text-xs font-black uppercase text-berry">{t(item.kind, homeworkSw[item.id]?.kind)}</p>
                    <h4 className="font-black text-forest mt-1">{t(item.title, homeworkSw[item.id]?.title)}</h4>
                    <p className="text-xs text-forest/50 mt-1">{t(item.detail, homeworkSw[item.id]?.detail)}</p>
                    {done && <span className="inline-flex items-center gap-1 text-[10px] font-black text-mint-dark mt-2">✓ {t("Finished", "Imekwisha")}</span>}
                  </button>
                );
              })}
            </div>

            <div className="rounded-[28px] border border-forest/10 bg-white p-6 shadow-card">
              <h3 className="text-2xl font-black text-forest">{t(activeHomework.title, homeworkSw[activeHomework.id]?.title)}</h3>
              <p className="text-sm font-semibold text-forest/60 mt-1">{t(activeHomework.detail, homeworkSw[activeHomework.id]?.detail)}</p>

              <div className="mt-5 space-y-2">
                {activeHomeworkTasks.map((task, idx) => {
                  const checked = (homeworkChecks[activeHomework.id] ?? []).includes(idx);
                  return (
                    <button
                      key={task}
                      type="button"
                      onClick={() => toggleHomeworkTask(idx)}
                      className={`flex w-full items-center gap-3 rounded-2xl border p-3.5 text-left transition-colors ${
                        checked ? "bg-mint/30 border-mint-dark/20 text-forest font-bold" : "bg-forest/5 border-forest/10 text-forest/70"
                      }`}
                    >
                      <span className={`grid size-6 place-items-center rounded-lg ${checked ? "bg-mint-dark text-white" : "border border-forest/20"}`}>
                        {checked && <Check size={14} strokeWidth={3} />}
                      </span>
                      <span className="text-sm">{task}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={submitHomework}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-forest px-6 py-3 text-xs font-black text-cream shadow-sm hover:-translate-y-0.5 transition-transform"
              >
                {t("Turn In Activity", "Wasilisha Shughuli")} <Check size={14} />
              </button>
            </div>
          </div>
        )}

        {/* Tab 3: Quick Check Quiz */}
        {hubTab === "quiz" && (
          <div className="rounded-[28px] border border-forest/10 bg-white p-6 sm:p-8 shadow-card max-w-2xl mx-auto">
            {quizFinished ? (
              <div className="text-center py-8">
                <span className="text-6xl">🏆</span>
                <h3 className="text-2xl font-black text-forest mt-4">{t("Quiz Complete!", "Jaribio Limekamilika!")}</h3>
                <p className="text-sm text-forest/70 mt-1">{t("Score", "Alama")}: {quizScore} {t("of", "kati ya")} {quizQuestions.length} {t("correct", "sahihi")}</p>
                <button
                  type="button"
                  onClick={resetQuiz}
                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-forest px-6 py-2.5 text-xs font-black text-cream"
                >
                  <RotateCcw size={13} /> {t("Try Again", "Jaribu Tena")}
                </button>
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-forest/8 mb-4">
                  <span className="text-xs font-black uppercase text-berry">
                    {t("Question", "Swali")} {quizIndex + 1} {t("of", "kati ya")} {quizQuestions.length}
                  </span>
                  <span className="font-mono text-xs text-forest/50">{quizScore} {t("points", "alama")}</span>
                </div>

                <h3 className="text-xl font-black text-forest mb-5">{currentQuestion.question}</h3>

                <div className="space-y-3">
                  {currentQuestion.options.map((option, idx) => {
                    const isSelected = quizAnswers[quizIndex] === idx;
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => chooseQuizAnswer(idx)}
                        className={`w-full p-4 rounded-2xl border text-left font-bold text-sm transition-all ${
                          isSelected
                            ? "border-forest bg-forest text-cream shadow-sm"
                            : "border-forest/10 bg-forest/5 hover:bg-forest/10 text-forest"
                        }`}
                      >
                        {String.fromCharCode(65 + idx)}. {option}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-6 flex justify-end">
                  <button
                    type="button"
                    disabled={quizAnswers[quizIndex] === undefined}
                    onClick={advanceQuiz}
                    className="inline-flex items-center gap-2 rounded-full bg-forest px-6 py-3 text-xs font-black text-cream disabled:opacity-30"
                  >
                    {quizIndex === quizQuestions.length - 1 ? t("Submit Answers", "Wasilisha Majibu") : t("Next Question", "Swali Lifuatalo")} <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Friends Leaderboard */}
        {hubTab === "leaderboard" && (
          <div className="rounded-[28px] border border-forest/10 bg-white p-6 shadow-card max-w-2xl mx-auto">
            <div className="flex items-center justify-between pb-4 border-b border-forest/8 mb-4">
              <div>
                <p className="text-xs font-black uppercase text-berry">{t("Peer Cheer", "Mshangao wa Wenzie")}</p>
                <h3 className="text-xl font-black text-forest">
                  {classRoster ? `${classRoster.className} ${t("Circle", "Duara")}` : t("Growing Coders Circle", "Duara la Wacoder")}
                </h3>
                {!classRoster && (
                  <p className="mt-0.5 text-[11px] font-bold text-forest/45">
                    {t("Sample board — join a class with a code to cheer real classmates", "Bodi ya mfano — jiunga na darasa kwa msimbo kuona wenzie halisi")}
                  </p>
                )}
              </div>
              <span className="grid size-10 place-items-center rounded-2xl bg-butter text-forest">
                <Trophy size={18} />
              </span>
            </div>

            <div className="space-y-2.5">
              {sortedFriends.map((f, i) => (
                <div
                  key={f.roomSlug}
                  className={`flex items-center justify-between p-3.5 rounded-2xl border ${
                    f.roomSlug === (activeRoom?.roomSlug || "riley")
                      ? "border-berry bg-berry/10 text-forest font-black"
                      : "border-forest/8 bg-forest/5 text-forest/80"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-black text-forest/40">#{i + 1}</span>
                    <span className={`relative grid size-9 place-items-center rounded-xl ${f.color} text-xs font-black`}>
                      {f.initials}
                      {f.online && (
                        <span className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-mint-dark border-2 border-white" />
                      )}
                    </span>
                    <div>
                      <p className="text-sm font-black">{f.name}</p>
                      <p className="text-[10px] text-forest/50">{t("Level", "Kiwango")} {f.level} · {f.focus}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-sm font-black text-forest">★ {f.stars}</p>
                    <span className="text-[10px] text-mint-dark font-black">{f.missions} {t("missions", "misheni")}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Class gallery — classmates' shared projects, from the roster poll */}
        {hubTab === "leaderboard" && classRoster?.gallery && classRoster.gallery.length > 0 && (
          <div className="mx-auto mt-6 max-w-2xl rounded-[28px] border border-forest/10 bg-white p-6 shadow-card" data-testid="class-gallery">
            <div className="flex items-center justify-between pb-4 border-b border-forest/8 mb-4">
              <div>
                <p className="text-xs font-black uppercase text-berry">{t("Class Gallery", "Matunzio ya Darasa")}</p>
                <h3 className="text-xl font-black text-forest">{t("What your class built", "Walichojenga darasa lako")}</h3>
              </div>
              <span className="grid size-10 place-items-center rounded-2xl bg-mint/50 text-forest">
                <FolderOpen size={18} />
              </span>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {classRoster.gallery.map((g) => (
                <Link
                  key={`${g.roomSlug}-${g.projectId}`}
                  to={g.shareUrl ?? "#"}
                  className="flex items-center gap-3 rounded-2xl border border-forest/8 bg-forest/5 p-3.5 transition-all hover:-translate-y-0.5 hover:border-berry/40"
                  data-testid={`gallery-item-${g.projectId}`}
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-xl shadow-sm">
                    {PASSCODE_ICONS.find((i) => i.id === g.avatar)?.emoji ?? g.avatar}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-black text-forest">{g.title}</p>
                    <p className="truncate text-[11px] font-bold text-forest/50">
                      by {g.displayName ?? g.roomSlug} · {new Date(g.updatedAt).toLocaleDateString()}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
        </div>
      )}

      {/* Reusable Global Modals */}
      <PasscodeModal
        isOpen={isPasscodeModalOpen}
        onClose={() => setIsPasscodeModalOpen(false)}
        onSuccess={(room) => setActiveRoom(room)}
      />

      <SoundStudioModal
        isOpen={isSoundStudioOpen}
        onClose={() => setIsSoundStudioOpen(false)}
      />

      <ArScannerModal
        isOpen={isArScannerOpen}
        onClose={() => setIsArScannerOpen(false)}
      />
    </div>
  );
}
