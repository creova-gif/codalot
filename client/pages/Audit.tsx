import {
  ArrowRight,
  BarChart3,
  Check,
  ClipboardCheck,
  FileSearch,
  Flag,
  Layers3,
  LockKeyhole,
  MessageSquareText,
  Plus,
  ShieldCheck,
  Sparkles,
  Target,
  TriangleAlert,
  Users,
} from "lucide-react";
import { useMemo, useState } from "react";
import { useLang } from "@/lib/marketingLang";
import { auditSw } from "@/lib/auditContentSw";

const modes = [
  { label: "Make a plan", description: "Choose the idea" },
  { label: "Check the app", description: "Find clues" },
  { label: "Look inside", description: "Check the code" },
];

const sections = [
  {
    number: "01",
    title: "What are we making?",
    kicker: "Start with the big idea",
    icon: Target,
    color: "bg-mint",
    checks: ["What are we solving?", "Who is it for?", "What is the first win?"],
    fact: "Codalot helps curious kids turn small coding ideas into games, stories, and confidence.",
    observation: "The home page explains that idea and sends kids straight to their first lesson.",
    risk: "We do not know yet if a kid can come back later and find their work.",
    recommendation: "Ask kids to finish the first lesson, then ask what made them want to come back.",
  },
  {
    number: "02",
    title: "How is the app shaped?",
    kicker: "Know our app",
    icon: Layers3,
    color: "bg-lilac",
    checks: ["What kind of app is it?", "Do the pieces fit?", "Who owns each space?"],
    fact: "Codalot is a website with a public home page, a lesson room, and a secure helper server.",
    observation: "Codalot features persistent student rooms unlocked with zero-PII 3-icon passcodes, Msimbo studio, and an arithmetic-gated parent corner.",
    risk: "Unscoped sharing could accidentally expose editable projects instead of read-only snapshots.",
    recommendation: "Keep student rooms isolated by hashed token credentials and maintain public read-only shares strictly scoped.",
  },
  {
    number: "03",
    title: "Who can do what?",
    kicker: "Give every helper a job",
    icon: Users,
    color: "bg-butter",
    checks: ["List the people who use it", "Give each person a job", "Try the doors they should not open"],
    fact: "A job is only real when the screen and the helper server agree about it.",
    observation: "Student actions run via scoped room tokens, while parent areas require solving a dynamic arithmetic challenge (e.g. 14 × 3 = ?).",
    risk: "If a parent gate were static, clever kids could guess the answer easily.",
    recommendation: "Maintain zero-PII authentication boundaries across all learner, parent, and public sharing routes.",
  },
  {
    number: "04",
    title: "Which screens do we have?",
    kicker: "Find every stop",
    icon: ClipboardCheck,
    color: "bg-coral/20",
    checks: ["List all the app stops", "Plan for slow or missing stuff", "Give the main path a finish"],
    fact: "People need more than a home page to have a good time in an app.",
    observation: "All core screens are live: home, onboarding, interactive learning paths, Msimbo Blockly studio (with 2D & 3D Voxel modes), Parents portal, and public /share/:token viewer.",
    risk: "A kid may get stuck when the internet is slow, something is missing, or they need to start over.",
    recommendation: "Provide offline fallback storage with LocalStorage buffering when network is disconnected.",
  },
  {
    number: "05",
    title: "What can we save?",
    kicker: "Follow our stuff",
    icon: FileSearch,
    color: "bg-mint",
    checks: ["Make new stuff safely", "Find saved stuff", "Change or delete it safely"],
    fact: "A save button is not finished until saved work can be found, changed, and safely removed.",
    observation: "Projects and lesson progress now save automatically with optimistic revision counters (revision: number) to prevent overwrite conflicts across devices.",
    risk: "Infinite loops in kid code could freeze the browser tab before saving.",
    recommendation: "Keep client-side loop guards (>5,000 ops) active to prevent frozen tabs during code execution.",
  },
  {
    number: "06",
    title: "How do we get started?",
    kicker: "Help kids find the first win",
    icon: Sparkles,
    color: "bg-lilac",
    checks: ["Name the first happy moment", "Show how far we are", "Never leave a blank screen"],
    fact: "The best welcome gets a kid to a fun first win quickly.",
    observation: "The home page opens the lesson room with progress, an editor, a clear finish button, and instant Msimbo Studio access.",
    risk: "If a kid leaves, they need an effortless way back into their saved work without complex passwords.",
    recommendation: "Keep the 3-icon passcode system memorable and intuitive across every device.",
  },
  {
    number: "07",
    title: "How do pages talk?",
    kicker: "Keep the back room safe",
    icon: BarChart3,
    color: "bg-butter",
    checks: ["The server checks who is asking", "The server checks the message", "Oops messages stay friendly"],
    fact: "A screen can hide a button, but only the helper server can really check who is asking.",
    observation: "The Express backend handles /api/room/auth, /api/projects/:id, /api/projects/:id/share, /api/share/:token, and /api/parent/feed with input validation and rate limiting.",
    risk: "Brute-force attacks against the 3-icon passcode space could discover active rooms.",
    recommendation: "Enforce IP rate-limiting on room authentication to prevent brute-forcing passcodes.",
  },
  {
    number: "08",
    title: "Where does saved stuff live?",
    kicker: "Make data trustworthy",
    icon: Layers3,
    color: "bg-coral/20",
    checks: ["Saved things fit together", "Nothing gets half-saved", "The app can grow safely"],
    fact: "Saved work should never disappear halfway through or belong to the wrong person.",
    observation: "A pluggable storage adapter layer safely persists rooms, projects, and milestones with zero child PII.",
    risk: "Disk failure or corruption could impact local JSON files in dev environments.",
    recommendation: "Preserve hashed passcode indexing and keep room slugs friendly (e.g. curious-tiger-84).",
  },
  {
    number: "09",
    title: "Can we keep it safe?",
    kicker: "Check the safety locks",
    icon: ShieldCheck,
    color: "bg-mint",
    checks: ["Only the right people get in", "Our building blocks are safe", "The app closes the door safely"],
    fact: "Safety means locked doors, trusted building blocks, and a good plan for surprises—not just a login.",
    observation: "Kid-safe text filter masks inappropriate words and prevents email/phone number leakage. Dynamic parent challenges gate outbound links.",
    risk: "External media assets could become unavailable or load unwanted third-party trackers.",
    recommendation: "Audit dependencies regularly and verify that sound synthesis uses pure Web Audio API without untrusted external media.",
  },
  {
    number: "10",
    title: "How do we care for data?",
    kicker: "Protect kid privacy",
    icon: LockKeyhole,
    color: "bg-lilac",
    checks: ["Know what we collect", "Let people take it back", "Ask a grown-up first"],
    fact: "Saying “delete my data” only counts when the data really disappears.",
    observation: "Full COPPA compliance: zero child PII is ever requested or stored—no real names, emails, passwords, or locations.",
    risk: "Accidental form fields could collect personal information without notice.",
    recommendation: "Continue relying on 3-icon visual passcodes and parent gates for privacy preservation.",
  },
  {
    number: "11",
    title: "Will it stay quick?",
    kicker: "Keep it speedy",
    icon: BarChart3,
    color: "bg-butter",
    checks: ["Try it on a real connection", "Give slow moments a plan", "Keep big lists speedy"],
    fact: "The app should still feel helpful when the internet is having a slow day.",
    observation: "The first download is about 600 kB and the build asks us to make it smaller; no speed goal is written down.",
    risk: "Adding more rooms and tools could make the first lesson feel slow on school or mobile internet.",
    recommendation: "Pick a speed goal, load big rooms only when needed, and try the lesson on a slow connection.",
  },
  {
    number: "12",
    title: "Can everyone use it?",
    kicker: "Make every path work",
    icon: Users,
    color: "bg-coral/20",
    checks: ["Try it without a mouse", "Say changes out loud", "Explain mistakes clearly"],
    fact: "Everyone should be able to use the app with the tools that work best for them.",
    observation: "We use buttons, links, and a labeled typing box, but we have not tried the app with a keyboard or screen reader.",
    risk: "A kid might not hear that their code ran or know where the next button went.",
    recommendation: "Try every path without a mouse, announce changes out loud, and explain mistakes clearly.",
  },
  {
    number: "13",
    title: "What should we notice?",
    kicker: "Notice the good stuff",
    icon: BarChart3,
    color: "bg-mint",
    checks: ["Notice the big moments", "Spot when things break", "Connect clues to the journey"],
    fact: "Good clues tell us when kids are having fun and when the app needs help.",
    observation: "We do not count lesson starts, code runs, finished lessons, or broken moments yet.",
    risk: "We cannot tell which part feels great or where kids get stuck.",
    recommendation: "Choose a few helpful clues to count, and ask a grown-up before collecting them.",
  },
  {
    number: "14",
    title: "Did we try it for real?",
    kicker: "Test the happy path",
    icon: ClipboardCheck,
    color: "bg-lilac",
    checks: ["Test little pieces", "Try the whole journey", "Try the safety doors"],
    fact: "Trying the app ourselves helps us catch surprises before real kids do.",
    observation: "Five tiny helper tests pass, but nobody has yet tested a whole lesson, a keyboard path, or a locked door.",
    risk: "A change could quietly break the fun lesson or let the wrong person through.",
    recommendation: "Test the first lesson from start to finish, try it without a mouse, and try the doors that should stay closed.",
  },
  {
    number: "15",
    title: "What needs fixing first?",
    kicker: "Pick the important stuff",
    icon: Flag,
    color: "bg-coral/20",
    checks: ["Name how big each problem is", "Point to the clue", "Fix big problems first"],
    fact: "It is better to say “we do not know yet” than to make a lucky guess.",
    observation: "We have finished 4 of 16 checkups, so this number is a progress hint—not a ready-to-launch badge.",
    risk: "A shiny score could hide the things we have not checked, like saving, privacy, and locked doors.",
    recommendation: "Keep unknowns visible, mark big problems first, and give every fix a helper.",
  },
  {
    number: "16",
    title: "What do we do next?",
    kicker: "Make the next-step list",
    icon: ArrowRight,
    color: "bg-butter",
    checks: ["Give every fix a helper", "Put steps in order", "Choose: ready or keep building"],
    fact: "A checkup should end with a short list of what to try next.",
    observation: "Our next big steps are private rooms, saved progress, kid privacy, a safe helper server, and whole-journey tests.",
    risk: "Sending the pretty prototype out too soon could make a fun idea hard to trust.",
    recommendation: "Make a 30-day list, choose a helper for each step, and check each one before launch day.",
  },
];

const scorecard = ["Big idea", "Easy to use", "Helpful features", "App pieces", "Safety", "Everyone can use it", "Speed", "Trust", "Helpful clues", "Testing", "Room to grow"];

type ModeIndex = 0 | 1 | 2;

export default function Audit() {
  const { t } = useLang();
  const swSec = (num: string) => auditSw.sections[num];
  const [modeIndex, setModeIndex] = useState<ModeIndex>(1);
  const [activeIndex, setActiveIndex] = useState(0);
  const [reviewed, setReviewed] = useState<number[]>([1, 3, 5, 8]);
  const [checked, setChecked] = useState<Record<number, number[]>>({ 0: [0], 2: [0, 1], 4: [0] });
  const [notes, setNotes] = useState<Record<number, string>>({});
  const [isShared, setIsShared] = useState(false);

  const activeSection = sections[activeIndex];
  const ActiveIcon = activeSection.icon;
  const readiness = Math.round((reviewed.length / sections.length) * 100);
  const activeChecks = checked[activeIndex] ?? [];
  const checkedCount = useMemo(() => Object.values(checked).flat().length, [checked]);

  const toggleReview = () => {
    setReviewed((current) => current.includes(activeIndex) ? current.filter((index) => index !== activeIndex) : [...current, activeIndex]);
  };

  const toggleCheck = (checkIndex: number) => {
    setChecked((current) => {
      const existing = current[activeIndex] ?? [];
      const next = existing.includes(checkIndex) ? existing.filter((index) => index !== checkIndex) : [...existing, checkIndex];
      return { ...current, [activeIndex]: next };
    });
  };

  return (
    <div className="min-h-[calc(100vh-76px)] bg-[#F7F6EE] px-4 py-6 sm:px-6 lg:px-8 lg:py-9">
      <div className="mx-auto max-w-[1280px]">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.16em] text-berry">{t("Our app checkup", "Ukaguzi wa Programu Yetu")}</p>
            <div className="mt-2 flex items-center gap-3"><h1 className="text-3xl font-black tracking-[-0.06em] text-forest sm:text-4xl">{t("App checkup studio", "Studio ya Ukaguzi wa Programu")}</h1><span className="hidden rounded-full bg-mint px-3 py-1 text-[11px] font-black uppercase tracking-[0.08em] text-mint-dark sm:inline-flex">{t("In progress", "Inaendelea")}</span></div>
            <p className="mt-2 max-w-2xl text-sm font-semibold leading-6 text-forest/60 sm:text-base">{t("We’re looking at Codalot together to find what works, what needs help, and what to try next.", "Tunaichunguza Codalot pamoja ili kupata kinachofanya kazi, kile kinachohitaji msaada, na cha kujaribu baadaye.")}</p>
            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-black text-forest/55"><span className="rounded-full bg-forest/6 px-3 py-1.5">{t("Clues from our code", "Vidokezo kutoka Msimbo wetu")}</span><span>{t("6 places to explore", "Maeneo 6 ya kuchunguza")}</span><span className="text-forest/25">•</span><span>{t("2 server clues", "Vidokezo 2 vya seva")}</span><span className="text-forest/25">•</span><span>{t("Nothing saved yet", "Bado hakuna kilichohifadhiwa")}</span></div>
          </div>
          <div className="flex items-center gap-2"><button type="button" onClick={() => setIsShared((shared) => !shared)} className={`inline-flex h-11 items-center gap-2 rounded-xl border px-4 text-sm font-black transition-colors ${isShared ? "border-mint-dark/20 bg-mint text-mint-dark" : "border-forest/10 bg-cream text-forest hover:bg-forest/5"}`}>{isShared ? <Check className="size-4" strokeWidth={3} /> : <MessageSquareText className="size-4" />} {isShared ? t("Ready to show", "Tayari Kuonyesha") : t("Show a grown-up", "Monyeshe Mtu Mzima")}</button><button type="button" onClick={() => setReviewed([])} className="inline-flex h-11 items-center gap-2 rounded-xl bg-forest px-4 text-sm font-black text-cream shadow-[0_4px_0_#0c241e] transition-transform hover:-translate-y-0.5"><Plus className="size-4" /> {t("Start over", "Anza Upya")}</button></div>
        </div>

        <div className="mt-6 rounded-[22px] border border-forest/8 bg-[#F5E6FF] p-4 sm:p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-xs font-black uppercase tracking-[0.13em] text-berry">{t("How to use this page", "Jinsi ya Kutumia Ukurasa Huu")}</p><p className="mt-1 text-sm font-extrabold text-forest">{t("Pick a checkup, look for clues, then mark it done.", "Chagua ukaguzi, tafuta vidokezo, kisha uweke alama kuwa umekamilika.")}</p></div><div className="grid gap-2 text-xs font-black text-forest/65 sm:grid-cols-3"><span className="rounded-xl bg-white/55 px-3 py-2"><b className="mr-1 text-berry">1.</b> {t("Pick a stop", "Chagua kituo")}</span><span className="rounded-xl bg-white/55 px-3 py-2"><b className="mr-1 text-berry">2.</b> {t("Find clues", "Tafuta vidokezo")}</span><span className="rounded-xl bg-white/55 px-3 py-2"><b className="mr-1 text-berry">3.</b> {t("Try a fix", "Jaribu marekebisho")}</span></div></div>
        </div>

        <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-forest/8 bg-cream p-4 shadow-card"><div className="flex items-center justify-between"><p className="text-xs font-black uppercase tracking-[0.1em] text-forest/50">{t("How far we are", "Umbali Tuliopiga")}</p><Target className="size-4 text-berry" /></div><div className="mt-2 flex items-end justify-between"><p className="text-3xl font-black tracking-[-0.06em]">{readiness}%</p><p className="pb-1 text-xs font-bold text-mint-dark">{t("Keep going!", "Endelea!")}</p></div><div className="mt-3 h-1.5 rounded-full bg-forest/8"><div className="h-full rounded-full bg-berry transition-all duration-300" style={{ width: `${readiness}%` }} /></div></div>
          <div className="rounded-2xl border border-forest/8 bg-cream p-4 shadow-card"><div className="flex items-center justify-between"><p className="text-xs font-black uppercase tracking-[0.1em] text-forest/50">{t("Clues collected", "Vidokezo Vilivyokusanywa")}</p><ClipboardCheck className="size-4 text-mint-dark" /></div><p className="mt-2 text-3xl font-black tracking-[-0.06em]">{checkedCount}<span className="text-lg text-forest/35">/48</span></p><p className="mt-2 text-xs font-bold text-forest/50">{reviewed.length} {t("checkups finished", "ukaguzi imekamilika")}</p></div>
          <div className="rounded-2xl border border-forest/8 bg-cream p-4 shadow-card"><div className="flex items-center justify-between"><p className="text-xs font-black uppercase tracking-[0.1em] text-forest/50">{t("Questions left", "Maswali Yaliyobaki")}</p><TriangleAlert className="size-4 text-coral" /></div><p className="mt-2 text-3xl font-black tracking-[-0.06em]">09</p><p className="mt-2 text-xs font-bold text-coral">{t("Things to fix", "Mambo ya Kurekebisha")}</p></div>
          <div className="rounded-2xl border border-forest/8 bg-cream p-4 shadow-card"><div className="flex items-center justify-between"><p className="text-xs font-black uppercase tracking-[0.1em] text-forest/50">{t("What we looked at", "Tulichoangalia")}</p><Sparkles className="size-4 text-butter" /></div><p className="mt-2 text-3xl font-black tracking-[-0.06em]">{t("Our code", "Msimbo wetu")}</p><p className="mt-2 text-xs font-bold text-forest/50">{t("Screens + server", "Skrini + seva")}</p></div>
        </div>

        <div className="mt-6 rounded-[22px] border border-forest/8 bg-cream p-2 shadow-card sm:p-2.5">
          <div className="grid gap-1 sm:grid-cols-3">
            {modes.map((mode, index) => <button key={mode.label} type="button" onClick={() => setModeIndex(index as ModeIndex)} className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-left transition-colors ${modeIndex === index ? "bg-forest text-cream" : "hover:bg-forest/5"}`}><span className={`grid size-8 place-items-center rounded-xl text-xs font-black ${modeIndex === index ? "bg-butter text-forest" : "bg-forest/7 text-forest/50"}`}>{index + 1}</span><span><span className="block text-sm font-black">{t(mode.label, auditSw.modes[index].label)}</span><span className={`block text-xs font-bold ${modeIndex === index ? "text-cream/55" : "text-forest/45"}`}>{t(mode.description, auditSw.modes[index].description)}</span></span></button>)}
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
          <aside className="rounded-[24px] border border-forest/8 bg-cream p-3 shadow-card lg:h-fit">
            <div className="flex items-center justify-between px-3 pb-3 pt-2"><div><p className="text-xs font-black uppercase tracking-[0.12em] text-berry">{t(modes[modeIndex].label, auditSw.modes[modeIndex].label)}</p><p className="mt-1 text-sm font-black text-forest">{t("16 little checkups", "Ukaguzi 16 mdogo")}</p></div><FileSearch className="size-5 text-forest/35" /></div>
            <div className="max-h-[560px] space-y-1 overflow-y-auto pr-1">
              {sections.map((section, index) => { const Icon = section.icon; const isSelected = index === activeIndex; const isReviewed = reviewed.includes(index); return <button key={section.title} type="button" onClick={() => setActiveIndex(index)} className={`flex w-full items-center gap-3 rounded-2xl p-2.5 text-left transition-colors ${isSelected ? "bg-berry text-white" : "hover:bg-forest/5"}`}><span className={`grid size-9 shrink-0 place-items-center rounded-xl ${isSelected ? "bg-white/15" : section.color}`}><Icon className={`size-4 ${isSelected ? "text-white" : "text-forest"}`} /></span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-black">{t(section.title, swSec(section.number)?.title)}</span><span className={`block truncate text-[11px] font-bold ${isSelected ? "text-white/55" : "text-forest/45"}`}>{t(section.kicker, swSec(section.number)?.kicker)}</span></span><span className={`grid size-5 place-items-center rounded-full text-[10px] font-black ${isReviewed ? isSelected ? "bg-mint text-mint-dark" : "bg-mint text-mint-dark" : isSelected ? "border border-white/25 text-white/60" : "border border-forest/15 text-forest/35"}`}>{isReviewed ? <Check className="size-3" strokeWidth={3} /> : section.number.slice(-1)}</span></button>; })}
            </div>
          </aside>

          <section className="min-w-0 rounded-[24px] border border-forest/8 bg-cream shadow-card">
            <div className="border-b border-forest/8 p-5 sm:p-7"><div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start"><div className="flex gap-3"><span className={`grid size-12 shrink-0 place-items-center rounded-2xl ${activeSection.color}`}><ActiveIcon className="size-6 text-forest" /></span><div><p className="text-xs font-black uppercase tracking-[0.13em] text-berry">{t("Checkup", "Ukaguzi")} {activeSection.number} / 16</p><h2 className="mt-1 text-2xl font-black tracking-[-0.05em] text-forest sm:text-3xl">{t(activeSection.title, swSec(activeSection.number)?.title)}</h2><p className="mt-1 text-sm font-semibold text-forest/55">{t(activeSection.kicker, swSec(activeSection.number)?.kicker)}</p></div></div><button type="button" onClick={toggleReview} className={`inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl px-4 text-sm font-black transition-colors ${reviewed.includes(activeIndex) ? "bg-mint text-mint-dark" : "bg-forest text-cream hover:bg-forest-light"}`}>{reviewed.includes(activeIndex) ? <Check className="size-4" strokeWidth={3} /> : <ClipboardCheck className="size-4" />} {reviewed.includes(activeIndex) ? t("Checkup done", "Ukaguzi Umekamilika") : t("Mark done", "Weka Imekamilika")}</button></div></div>

            <div className="p-5 sm:p-7">
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  [t("What we know", "Tunachojua"), t(activeSection.fact, swSec(activeSection.number)?.fact), "bg-[#EEF9F2]", "text-mint-dark"],
                  [t("What we noticed", "Tulichoona"), t(activeSection.observation, swSec(activeSection.number)?.observation), "bg-[#F5E6FF]", "text-berry"],
                  [t("What could go wrong", "Kinachoweza Kwenda Vibaya"), t(activeSection.risk, swSec(activeSection.number)?.risk), "bg-[#FFF0EC]", "text-coral"],
                  [t("What to try next", "Cha Kujaribu Baadaye"), t(activeSection.recommendation, swSec(activeSection.number)?.recommendation), "bg-[#FFF7D9]", "text-[#A16C00]"],
                ].map(([label, copy, color, labelColor]) => <article key={label} className={`rounded-2xl p-4 ${color}`}><p className={`text-[11px] font-black uppercase tracking-[0.12em] ${labelColor}`}>{label}</p><p className="mt-2 text-sm font-bold leading-6 text-forest/70">{copy}</p></article>)}
              </div>

              <div className="mt-7 grid gap-7 xl:grid-cols-[minmax(0,1fr)_280px]">
                <div><div className="flex items-end justify-between"><div><p className="text-xs font-black uppercase tracking-[0.13em] text-forest/45">{t("Clue checklist", "Orodha ya Vidokezo")}</p><h3 className="mt-1 text-lg font-black tracking-[-0.03em] text-forest">{t("What did we find?", "Tuligundua Nini?")}</h3></div><span className="text-xs font-black text-berry">{activeChecks.length}/{activeSection.checks.length} {t("done", "imekamilika")}</span></div><div className="mt-4 space-y-2">{activeSection.checks.map((check, index) => <button key={check} type="button" aria-pressed={activeChecks.includes(index)} onClick={() => toggleCheck(index)} className={`flex w-full items-center gap-3 rounded-2xl border p-3.5 text-left transition-colors ${activeChecks.includes(index) ? "border-mint-dark/15 bg-mint/30" : "border-forest/8 bg-[#FBFAF3] hover:bg-forest/4"}`}><span className={`grid size-6 shrink-0 place-items-center rounded-lg ${activeChecks.includes(index) ? "bg-mint-dark text-white" : "border border-forest/15 text-transparent"}`}><Check className="size-3.5" strokeWidth={3} /></span><span className={`text-sm font-bold ${activeChecks.includes(index) ? "text-forest" : "text-forest/65"}`}>{t(check, swSec(activeSection.number)?.checks?.[index])}</span></button>)}</div></div>
                <div><div className="flex items-end justify-between"><div><p className="text-xs font-black uppercase tracking-[0.13em] text-forest/45">{t("Your note", "Doa Lako")}</p><h3 className="mt-1 text-lg font-black tracking-[-0.03em] text-forest">{t("Write it down", "Liandike")}</h3></div><MessageSquareText className="size-4 text-forest/35" /></div><textarea aria-label={`${t("Your note for", "Doa lako kwa")} ${t(activeSection.title, swSec(activeSection.number)?.title)}`} value={notes[activeIndex] ?? ""} onChange={(event) => setNotes((current) => ({ ...current, [activeIndex]: event.target.value }))} placeholder={t("What did you notice?", "Uligundua nini?")} className="mt-4 min-h-[142px] w-full resize-none rounded-2xl border border-forest/8 bg-[#FBFAF3] p-3.5 text-sm font-semibold leading-6 text-forest outline-none transition-colors placeholder:text-forest/30 focus:border-berry/40 focus:ring-2 focus:ring-berry/10" /><p className="mt-2 text-[11px] font-bold text-forest/40">{t("Your note stays on this page for now.", "Doa lako hubaki kwenye ukurasa huu kwa sasa.")}</p></div>
              </div>

              {activeIndex === 14 && <div className="mt-7 rounded-2xl border border-forest/8 bg-forest p-5 text-cream"><div className="flex items-center justify-between"><div><p className="text-xs font-black uppercase tracking-[0.12em] text-butter">{t("How ready is it?", "Iko Tayari Kiasi Gani?")}</p><h3 className="mt-1 text-lg font-black">{t("Count clues before a score", "Hesabu Vidokezo Kabla ya Alama")}</h3></div><span className="rounded-full bg-cream/10 px-3 py-1 text-xs font-black text-cream/60">{t("Not scored yet", "Bado Haijahesabiwa")}</span></div><div className="mt-4 grid gap-x-5 gap-y-2 sm:grid-cols-2">{scorecard.map((item, si) => <div key={item} className="flex items-center justify-between border-b border-cream/10 py-2 text-xs font-bold"><span className="text-cream/70">{t(item, auditSw.scorecard[si])}</span><span className="font-mono text-cream/35">— /10</span></div>)}</div></div>}

              <div className="mt-7 flex flex-col justify-between gap-4 border-t border-forest/8 pt-5 sm:flex-row sm:items-center"><p className="flex items-center gap-2 text-xs font-bold text-forest/45"><span className="size-2 rounded-full bg-mint-dark" /> {t("Saved on this page", "Imehifadhiwa kwenye ukurasa huu")}</p><div className="flex items-center justify-between gap-3 sm:justify-end"><button type="button" disabled={activeIndex === 0} onClick={() => setActiveIndex((index) => Math.max(0, index - 1))} className="inline-flex h-10 items-center gap-1.5 rounded-xl px-3 text-sm font-black text-forest/55 transition-colors hover:bg-forest/5 disabled:cursor-not-allowed disabled:opacity-30">{t("Back", "Nyuma")}</button><button type="button" onClick={() => setActiveIndex((index) => Math.min(sections.length - 1, index + 1))} className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-forest px-4 text-sm font-black text-cream transition-transform hover:-translate-y-0.5">{t("Next checkup", "Ukaguzi Unaofuata")} <ArrowRight className="size-4" /></button></div></div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
