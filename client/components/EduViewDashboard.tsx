import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Clock,
  Code2,
  Compass,
  Cpu,
  Flame,
  Gamepad2,
  Heart,
  Home,
  Layers,
  Lock,
  Music,
  Play,
  RotateCcw,
  Sparkles,
  Star,
  Trophy,
  Users,
  Zap,
} from "lucide-react";
import { ActiveRoomState } from "@/lib/roomSession";
import { PASSCODE_ICONS } from "@shared/lib/icons";
import { playPop, playSnap } from "@/lib/soundFx";

interface EduViewDashboardProps {
  activeRoom: ActiveRoomState | null;
  xp: number;
  onOpenSoundStudio: () => void;
  onOpenArScanner: () => void;
  onOpenPasscodeModal: () => void;
}

export function EduViewDashboard({
  activeRoom,
  xp,
  onOpenSoundStudio,
  onOpenArScanner,
  onOpenPasscodeModal,
}: EduViewDashboardProps) {
  const [activeTimeframe, setActiveTimeframe] = useState<"weekly" | "monthly">("weekly");
  const [activeSubject, setActiveSubject] = useState<string>("All subjects");

  const kidIconObj = PASSCODE_ICONS.find((i) => i.id === activeRoom?.avatar);
  const avatarEmoji = kidIconObj ? kidIconObj.emoji : "🐯";
  const studentName = activeRoom ? activeRoom.roomSlug : "Riley";

  const weeklyBars = [
    { day: "Mon", lessons: 39, height: "65%" },
    { day: "Tue", lessons: 14, height: "30%" },
    { day: "Wed", lessons: 48, height: "90%", isCurrent: true },
    { day: "Thr", lessons: 24, height: "45%" },
    { day: "Fri", lessons: 22, height: "42%" },
  ];

  const calendarDays = [
    { day: "Mon", date: 20, done: true },
    { day: "Tue", date: 21, done: true },
    { day: "Wed", date: 22, done: true },
    { day: "Thr", date: 23, done: true },
    { day: "Fri", date: 24, done: true },
    { day: "Sat", date: 25, done: false },
    { day: "Sun", date: 26, done: false },
  ];

  return (
    <div className="relative mx-auto max-w-[1320px] space-y-6 pb-28">
      {/* 1. Deep Slate Island Command Header (EduView Reference Image 1) */}
      <header className="flex flex-col justify-between gap-4 rounded-[28px] bg-[#1A1F2C] px-6 py-4 text-white shadow-xl sm:flex-row sm:items-center">
        {/* Brand & Mode */}
        <div className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-500 shadow-md">
            <Layers className="size-6 text-white" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-black tracking-tight text-white">EduView</span>
              <span className="rounded-full bg-purple-500/20 px-2 py-0.5 text-[10px] font-bold text-purple-300">
                LittleMinds 3D
              </span>
            </div>
            <p className="text-xs font-semibold text-white/50">Creative Coding & STEM Studio</p>
          </div>
        </div>

        {/* Center Pill Tab Switcher */}
        <div className="flex items-center gap-1 rounded-full bg-[#121620] p-1.5 border border-white/5 self-center">
          <button
            type="button"
            className="flex items-center gap-2 rounded-full bg-[#272E40] px-4 py-1.5 text-xs font-black text-white shadow"
          >
            <Home className="size-3.5" /> Dashboard
          </button>
          <Link
            to="/msimbo"
            className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold text-white/60 hover:text-white"
          >
            <Gamepad2 className="size-3.5" /> Arcade
          </Link>
          <button
            type="button"
            onClick={onOpenSoundStudio}
            className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold text-white/60 hover:text-white"
          >
            <Music className="size-3.5" /> Chiptune
          </button>
          <button
            type="button"
            onClick={onOpenArScanner}
            className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold text-white/60 hover:text-white"
          >
            <Zap className="size-3.5" /> AR Cards
          </button>
        </div>

        {/* Learner Greeting & Room Avatar */}
        <div className="flex items-center gap-3 justify-end">
          <div className="text-right">
            <p className="text-xs font-black text-white">Hello, {studentName}</p>
            <p className="text-[11px] font-bold text-purple-300 flex items-center justify-end gap-1">
              <Sparkles className="size-3 text-butter" /> Progress: 76%
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenPasscodeModal}
            title="Room Passcode & Profile"
            className="grid size-10 place-items-center rounded-full bg-[#2A3144] border-2 border-purple-400/40 text-xl shadow-inner hover:scale-105 transition-transform"
          >
            {avatarEmoji}
          </button>
        </div>
      </header>

      {/* 2. Bento-Grid Layout (Image 1 + Image 2 Fusion) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* ================= LEFT COLUMN (4 Cols) ================= */}
        <div className="space-y-5 lg:col-span-4">
          {/* Hero Purple Card (Olympiads / Math Adventure) */}
          <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-[#6C5CE7] to-[#4834DF] p-6 text-white shadow-lg flex flex-col justify-between min-h-[290px]">
            <div className="absolute -right-6 -bottom-6 text-9xl opacity-20 pointer-events-none select-none">
              🏆
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-[11px] font-black backdrop-blur">
                <Sparkles className="size-3 text-butter" /> Safari Code Olympiad
              </div>
              <h2 className="mt-3 text-2xl font-black leading-tight tracking-tight">
                A series of Olympiads
              </h2>
              <p className="mt-2 text-xs font-medium text-white/80 leading-relaxed max-w-[240px]">
                Creative coding quests for erudite young builders from all over the world.
              </p>
            </div>

            <div className="mt-6 flex items-center justify-between">
              <Link
                to="/msimbo"
                onClick={playPop}
                className="grid size-12 place-items-center rounded-full bg-[#1A1F2C] text-white shadow-[0_4px_0_#0D111A] hover:-translate-y-0.5 transition-transform"
              >
                <ArrowRight className="size-5" />
              </Link>
              <div className="flex items-center gap-1 text-xs font-black text-butter">
                <Star className="size-4 fill-butter" /> 500 XP Prize
              </div>
            </div>
          </div>

          {/* Quick Stats Pair (Lessons 78, Hours 43) */}
          <div className="grid grid-cols-2 gap-3.5">
            <div className="flex items-center gap-3 rounded-[24px] bg-white p-4 shadow-sm border border-forest/8">
              <span className="grid size-11 place-items-center rounded-2xl bg-amber-100 text-amber-700">
                <BookOpen className="size-5" />
              </span>
              <div>
                <p className="text-[11px] font-bold text-forest/50">Lessons</p>
                <p className="text-2xl font-black text-forest">78</p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-[24px] bg-white p-4 shadow-sm border border-forest/8">
              <span className="grid size-11 place-items-center rounded-2xl bg-purple-100 text-purple-700">
                <Clock className="size-5" />
              </span>
              <div>
                <p className="text-[11px] font-bold text-forest/50">Hours</p>
                <p className="text-2xl font-black text-forest">43</p>
              </div>
            </div>
          </div>

          {/* Topic Pills */}
          <div className="flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-xs font-extrabold text-emerald-800">
              📚 Literature
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 border border-rose-200 px-3 py-1.5 text-xs font-extrabold text-rose-800">
              🧮 Math
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 border border-sky-200 px-3 py-1.5 text-xs font-extrabold text-sky-800">
              🧬 Biology
            </span>
          </div>

          {/* Dark Interactive Bento Card: Geometry in Action */}
          <div className="relative overflow-hidden rounded-[28px] bg-[#161B26] p-5 text-white shadow-md">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black uppercase tracking-wider text-purple-400">
                3D Voxel Geometry in Action
              </span>
              <Link to="/msimbo" className="text-white/40 hover:text-white">
                <ArrowRight className="size-4" />
              </Link>
            </div>
            <h3 className="mt-2 text-base font-black text-white">
              Creative approaches to plane & 3D shapes
            </h3>
            <div className="mt-4 flex items-center justify-between">
              <div className="flex items-center -space-x-2">
                <span className="grid size-7 place-items-center rounded-full bg-amber-400 text-[10px] font-black text-forest border-2 border-[#161B26]">
                  🐯
                </span>
                <span className="grid size-7 place-items-center rounded-full bg-sky-400 text-[10px] font-black text-forest border-2 border-[#161B26]">
                  🦒
                </span>
                <span className="grid size-7 place-items-center rounded-full bg-purple-400 text-[10px] font-black text-white border-2 border-[#161B26]">
                  🚀
                </span>
                <span className="pl-3 text-[11px] font-bold text-white/50">+43 peers</span>
              </div>
              <Link
                to="/msimbo"
                className="grid size-9 place-items-center rounded-full bg-white/10 hover:bg-white/20 text-white"
              >
                <Play className="size-3.5 fill-current ml-0.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* ================= CENTER COLUMN (5 Cols) ================= */}
        <div className="space-y-5 lg:col-span-5">
          {/* Orange Progress Bento Card (EduView Central Feature) */}
          <div className="rounded-[32px] bg-[#FFA066] p-6 text-white shadow-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="grid size-8 place-items-center rounded-xl bg-black/20 text-white">
                  <Zap className="size-4" />
                </span>
                <h3 className="text-lg font-black text-forest">Progress</h3>
              </div>
              <div className="flex items-center rounded-full bg-black/10 p-1 text-xs font-bold text-forest">
                <button
                  type="button"
                  onClick={() => setActiveTimeframe("weekly")}
                  className={`rounded-full px-3 py-1 ${activeTimeframe === "weekly" ? "bg-white text-forest shadow-sm" : ""}`}
                >
                  Weekly
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTimeframe("monthly")}
                  className={`rounded-full px-3 py-1 ${activeTimeframe === "monthly" ? "bg-white text-forest shadow-sm" : ""}`}
                >
                  Month
                </button>
              </div>
            </div>

            <div className="mt-4 flex items-baseline gap-6">
              <div>
                <span className="text-3xl font-black text-forest">48</span>
                <span className="ml-1 text-xs font-bold text-forest/70">lessons</span>
              </div>
              <div>
                <span className="text-3xl font-black text-forest">12</span>
                <span className="ml-1 text-xs font-bold text-forest/70">hours</span>
              </div>
            </div>

            {/* Vertical Bar Chart (Mon-Fri) with striped highlight */}
            <div className="mt-6 flex items-end justify-between gap-3 h-36 px-2">
              {weeklyBars.map((bar) => (
                <div key={bar.day} className="flex flex-col items-center gap-2 flex-1 h-full justify-end">
                  <div
                    className={`w-full rounded-2xl transition-all duration-500 relative flex items-center justify-center ${
                      bar.isCurrent
                        ? "bg-forest shadow-md border-2 border-white/40"
                        : "bg-[#7A3E26]/40 hover:bg-[#7A3E26]/60"
                    }`}
                    style={{ height: bar.height }}
                  >
                    <span className="text-[11px] font-black text-white">{bar.lessons}</span>
                  </div>
                  <span className="text-[11px] font-extrabold text-forest">{bar.day}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Rating of Students (Top 10 Coders) */}
          <div className="flex items-center justify-between rounded-[24px] bg-white p-4 shadow-sm border border-forest/8">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-2xl bg-amber-100 text-amber-700">
                <Award className="size-5" />
              </span>
              <div>
                <p className="text-sm font-black text-forest">Rating of students</p>
                <p className="text-xs font-bold text-forest/50">10 best safari creators</p>
              </div>
            </div>
            <div className="flex -space-x-2">
              <span className="grid size-8 place-items-center rounded-full bg-mint text-forest font-black text-xs border-2 border-white">
                M
              </span>
              <span className="grid size-8 place-items-center rounded-full bg-butter text-forest font-black text-xs border-2 border-white">
                K
              </span>
              <span className="grid size-8 place-items-center rounded-full bg-coral text-white font-black text-xs border-2 border-white">
                Z
              </span>
            </div>
          </div>

          {/* Structured Lesson Steps List */}
          <div className="rounded-[28px] bg-white p-5 shadow-sm border border-forest/8 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-black text-forest">Current Safari Modules</h4>
              <span className="text-xs font-bold text-purple-600">3 Parts</span>
            </div>

            {/* Item 1 */}
            <div className="flex items-center justify-between rounded-2xl bg-[#F8F9FE] p-3 border border-forest/5">
              <div className="flex items-center gap-3">
                <span className="grid size-9 place-items-center rounded-xl bg-sky-100 text-sky-700">
                  <Compass className="size-4" />
                </span>
                <div>
                  <p className="text-xs font-black text-forest">Introduction</p>
                  <p className="text-[10px] font-bold text-forest/50">1 lesson · Basics</p>
                </div>
              </div>
              <div className="flex items-center gap-1 text-xs font-bold text-forest/60">
                <Clock className="size-3.5" /> 4:54
              </div>
            </div>

            {/* Item 2 */}
            <div className="flex items-center justify-between rounded-2xl bg-[#F8F9FE] p-3 border border-forest/5">
              <div className="flex items-center gap-3">
                <span className="grid size-9 place-items-center rounded-xl bg-purple-100 text-purple-700">
                  <Layers className="size-4" />
                </span>
                <div>
                  <p className="text-xs font-black text-forest">Base part: Kilimanjaro</p>
                  <p className="text-[10px] font-bold text-forest/50">4 lessons · Loops</p>
                </div>
              </div>
              <div className="flex items-center gap-1 text-xs font-bold text-forest/60">
                <Clock className="size-3.5" /> 3:00
              </div>
            </div>

            {/* Item 3 */}
            <div className="flex items-center justify-between rounded-2xl bg-[#F8F9FE] p-3 border border-forest/5 opacity-70">
              <div className="flex items-center gap-3">
                <span className="grid size-9 place-items-center rounded-xl bg-rose-100 text-rose-700">
                  <Award className="size-4" />
                </span>
                <div>
                  <p className="text-xs font-black text-forest">Arcade Test Mission</p>
                  <p className="text-[10px] font-bold text-forest/50">1 mission · Complete prior</p>
                </div>
              </div>
              <Lock className="size-4 text-rose-400" />
            </div>
          </div>
        </div>

        {/* ================= RIGHT COLUMN (3 Cols) ================= */}
        <div className="space-y-5 lg:col-span-3">
          {/* Today's Reading / Coding Ready */}
          <div className="rounded-[28px] bg-white p-5 shadow-sm border border-forest/8">
            <h4 className="text-sm font-black text-forest">Today’s mission is ready 📚</h4>
            <p className="text-xs font-bold text-amber-600 flex items-center gap-1 mt-0.5">
              <Sparkles className="size-3" /> Charge your mind
            </p>

            {/* Calendar Tracker */}
            <div className="mt-4 flex items-center justify-between">
              {calendarDays.slice(0, 5).map((d) => (
                <div key={d.day} className="flex flex-col items-center gap-1 text-center">
                  <span className="text-[10px] font-extrabold text-forest/50">{d.day}</span>
                  <span className="text-xs font-black text-forest">{d.date}</span>
                  <span className="grid size-5 place-items-center rounded-full bg-emerald-100 text-emerald-600 mt-0.5">
                    <CheckCircle2 className="size-3" />
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Progress Performance Stacked Bar */}
          <div className="rounded-[28px] bg-white p-5 shadow-sm border border-forest/8">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-xs font-black uppercase tracking-wider text-forest/70">
                Progress performance
              </h4>
            </div>

            {/* Stacked multi-color meter */}
            <div className="flex h-4 w-full rounded-full overflow-hidden bg-forest/5 gap-0.5">
              <div className="bg-[#FFA066] w-1/3" title="June: 23 lessons" />
              <div className="bg-[#6C5CE7] w-1/2" title="July: 43 lessons" />
              <div className="bg-emerald-400 w-1/6" title="August: 12 lessons" />
            </div>

            <div className="mt-3 flex justify-between text-[11px] font-bold text-forest/60">
              <span>June · 23</span>
              <span>July · 43</span>
              <span>Aug · 12</span>
            </div>
          </div>

          {/* Reading / Coding Habit Card */}
          <div className="rounded-[28px] bg-gradient-to-tr from-[#A29BFE] to-[#6C5CE7] p-5 text-white shadow-md">
            <span className="text-2xl">📖</span>
            <h4 className="mt-2 text-sm font-black">Daily routine increases memory</h4>
            <p className="text-xs font-medium text-white/80 mt-1">
              Active learning streak: 7 days in a row!
            </p>
          </div>

          {/* Recommended for You Cards */}
          <div className="rounded-[28px] bg-white p-5 shadow-sm border border-forest/8 space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-forest/70">
              Recommended for you
            </h4>

            {/* Card A: Wonders of Science */}
            <div className="rounded-2xl bg-amber-50 p-3.5 border border-amber-200/60 flex items-center justify-between">
              <div>
                <p className="text-xs font-black text-amber-900">Discovering Science</p>
                <p className="text-[10px] font-bold text-amber-700/80">The Solar System · 20 min</p>
              </div>
              <span className="text-2xl">🚀</span>
            </div>

            {/* Card B: Animal Kingdom */}
            <div className="rounded-2xl bg-sky-50 p-3.5 border border-sky-200/60 flex items-center justify-between">
              <div>
                <p className="text-xs font-black text-sky-900">Savanna Animal Kingdom</p>
                <p className="text-[10px] font-bold text-sky-700/80">Habitats & Loops · 15 min</p>
              </div>
              <span className="text-2xl">🦒</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Floating Bottom Navigation Dock (Matching Image 2 Reference) */}
      <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2 rounded-full border-2 border-forest/15 bg-white/95 px-5 py-2.5 shadow-2xl backdrop-blur-md">
        <Link
          to="/"
          className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-black text-forest/70 hover:text-forest"
        >
          <Home className="size-4" /> Home
        </Link>
        <button
          type="button"
          className="flex items-center gap-1.5 rounded-full bg-purple-600 px-4 py-1.5 text-xs font-black text-white shadow"
        >
          <Layers className="size-4" /> EduView
        </button>
        <Link
          to="/msimbo"
          className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-black text-forest/70 hover:text-forest"
        >
          <Gamepad2 className="size-4" /> Studio
        </Link>
        <button
          type="button"
          onClick={onOpenSoundStudio}
          className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-black text-forest/70 hover:text-forest"
        >
          <Music className="size-4" /> Chiptune
        </button>
        <Link
          to="/parents"
          className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-black text-forest/70 hover:text-forest"
        >
          <Trophy className="size-4" /> Grown-Ups
        </Link>
      </nav>
    </div>
  );
}
