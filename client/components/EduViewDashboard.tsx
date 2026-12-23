import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Award,
  BookOpen,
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
  const [activeSubject, setActiveSubject] = useState<string>("All subjects");

  const kidIconObj = PASSCODE_ICONS.find((i) => i.id === activeRoom?.avatar);
  const avatarEmoji = kidIconObj ? kidIconObj.emoji : "🐯";
  const studentName = activeRoom ? activeRoom.roomSlug : "Riley";

  // Real progress derived from the persisted room session
  const done = activeRoom?.completedMissions ?? [];
  const missionsDone = done.filter((m) => m.startsWith("msimbo-")).length;
  const lessonsDone = done.filter((m) => m.startsWith("lesson:")).length;
  const makesDone = done.filter((m) => m.startsWith("make:")).length;
  const quizzesDone = done.filter((m) => m.startsWith("quiz:")).length;
  const totalDone = done.length;
  const stars = activeRoom?.stars ?? 0;
  const doneMissionIds = new Set(
    done.filter((m) => m.startsWith("msimbo-")).map((m) => Number(m.slice(7)))
  );

  const missionGroups = [
    { title: "Karibu basics", range: [1, 4], icon: Compass, color: "bg-sky-100 text-sky-700" },
    { title: "Loops & patterns", range: [5, 10], icon: Layers, color: "bg-purple-100 text-purple-700" },
    { title: "Decisions & combos", range: [11, 16], icon: Zap, color: "bg-rose-100 text-rose-700" },
    { title: "Maker showcase", range: [17, 20], icon: Award, color: "bg-amber-100 text-amber-700" },
  ] as const;

  const today = new Date();
  const monday = new Date(today);
  monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));
  const weekDays = ["Mon", "Tue", "Wed", "Thr", "Fri", "Sat", "Sun"].map((day, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return { day, date: d.getDate(), isToday: i === (today.getDay() + 6) % 7 };
  });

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
                Codalot 3D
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
              <span className="rounded-full bg-black/10 px-3 py-1 text-xs font-bold text-forest">
                {missionsDone}/20
              </span>
            </div>

            <div className="mt-4 flex items-baseline gap-6">
              <div>
                <span className="text-3xl font-black text-forest">{missionsDone}</span>
                <span className="ml-1 text-xs font-bold text-forest/70">missions</span>
              </div>
              <div>
                <span className="text-3xl font-black text-forest">{stars}</span>
                <span className="ml-1 text-xs font-bold text-forest/70">stars</span>
              </div>
            </div>

            {/* Mission progress strip — one tick per journey mission */}
            <div className="mt-6 px-2">
              <div className="grid grid-cols-10 gap-1.5">
                {Array.from({ length: 20 }, (_, i) => i + 1).map((id) => (
                  <div
                    key={id}
                    title={`Mission ${id}${doneMissionIds.has(id) ? " · done" : ""}`}
                    className={`flex h-8 items-center justify-center rounded-xl text-[10px] font-black transition-all duration-500 ${
                      doneMissionIds.has(id)
                        ? "bg-forest text-white shadow-sm"
                        : "bg-[#7A3E26]/15 text-forest/40"
                    }`}
                  >
                    {doneMissionIds.has(id) ? "★" : id}
                  </div>
                ))}
              </div>
              <p className="mt-2 text-[10px] font-bold text-forest/50">
                Each star is a mission you finished on the Msimbo trail.
              </p>
            </div>
          </div>

          {/* Your explorer card */}
          <div className="flex items-center justify-between rounded-[24px] bg-white p-4 shadow-sm border border-forest/8">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-2xl bg-amber-100 text-amber-700">
                <Award className="size-5" />
              </span>
              <div>
                <p className="text-sm font-black text-forest">Your explorer rank</p>
                <p className="text-xs font-bold text-forest/50">
                  {missionsDone === 0
                    ? "Finish a mission to earn your first star"
                    : missionsDone < 5
                      ? "Trail Beginner"
                      : missionsDone < 12
                        ? "Safari Coder"
                        : "Msimbo Champion"}
                </p>
              </div>
            </div>
            <span className="grid size-10 place-items-center rounded-full bg-mint text-lg border-2 border-white shadow-sm">
              {avatarEmoji}
            </span>
          </div>

          {/* Structured Lesson Steps List */}
          <div className="rounded-[28px] bg-white p-5 shadow-sm border border-forest/8 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-black text-forest">Msimbo trail</h4>
              <span className="text-xs font-bold text-purple-600">{missionsDone} done</span>
            </div>

            {missionGroups.map((group) => {
              const [start, end] = group.range;
              const total = end - start + 1;
              const groupDone = Array.from(
                { length: total },
                (_, i) => start + i
              ).filter((id) => doneMissionIds.has(id)).length;
              const allDone = groupDone === total;
              return (
                <Link
                  key={group.title}
                  to="/msimbo"
                  className={`flex items-center justify-between rounded-2xl bg-[#F8F9FE] p-3 border border-forest/5 hover:border-forest/15 transition-colors ${
                    allDone ? "opacity-70" : ""
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={`grid size-9 place-items-center rounded-xl ${group.color}`}>
                      <group.icon className="size-4" />
                    </span>
                    <div>
                      <p className="text-xs font-black text-forest">{group.title}</p>
                      <p className="text-[10px] font-bold text-forest/50">
                        Missions {start}–{end}
                      </p>
                    </div>
                  </div>
                  {allDone ? (
                    <CheckCircle2 className="size-4 text-emerald-500" />
                  ) : (
                    <span className="text-xs font-bold text-forest/60">
                      {groupDone}/{total}
                    </span>
                  )}
                </Link>
              );
            })}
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

            {/* This week — real dates, today highlighted */}
            <div className="mt-4 flex items-center justify-between">
              {weekDays.map((d) => (
                <div key={d.day} className="flex flex-col items-center gap-1 text-center">
                  <span className="text-[10px] font-extrabold text-forest/50">{d.day}</span>
                  <span
                    className={`grid size-6 place-items-center rounded-full text-xs font-black ${
                      d.isToday ? "bg-forest text-white" : "text-forest"
                    }`}
                  >
                    {d.date}
                  </span>
                  {d.isToday ? (
                    <span className="text-[9px] font-black text-emerald-600 mt-0.5">today</span>
                  ) : (
                    <span className="mt-0.5 text-[9px] text-transparent">·</span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Progress mix — real counts by activity type */}
          <div className="rounded-[28px] bg-white p-5 shadow-sm border border-forest/8">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-xs font-black uppercase tracking-wider text-forest/70">
                Your progress mix
              </h4>
            </div>

            {totalDone === 0 ? (
              <p className="text-xs font-bold text-forest/50">
                Finish a mission, lesson or quiz and this chart fills up.
              </p>
            ) : (
              <>
                <div className="flex h-4 w-full rounded-full overflow-hidden bg-forest/5 gap-0.5">
                  {missionsDone > 0 && (
                    <div
                      className="bg-[#6C5CE7]"
                      style={{ width: `${(missionsDone / totalDone) * 100}%` }}
                      title={`${missionsDone} missions`}
                    />
                  )}
                  {lessonsDone > 0 && (
                    <div
                      className="bg-[#FFA066]"
                      style={{ width: `${(lessonsDone / totalDone) * 100}%` }}
                      title={`${lessonsDone} lessons`}
                    />
                  )}
                  {makesDone > 0 && (
                    <div
                      className="bg-emerald-400"
                      style={{ width: `${(makesDone / totalDone) * 100}%` }}
                      title={`${makesDone} makes`}
                    />
                  )}
                  {quizzesDone > 0 && (
                    <div
                      className="bg-rose-400"
                      style={{ width: `${(quizzesDone / totalDone) * 100}%` }}
                      title={`${quizzesDone} quizzes`}
                    />
                  )}
                </div>

                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] font-bold text-forest/60">
                  {missionsDone > 0 && <span>Missions · {missionsDone}</span>}
                  {lessonsDone > 0 && <span>Lessons · {lessonsDone}</span>}
                  {makesDone > 0 && <span>Makes · {makesDone}</span>}
                  {quizzesDone > 0 && <span>Quizzes · {quizzesDone}</span>}
                </div>
              </>
            )}
          </div>

          {/* Reading / Coding Habit Card */}
          <div className="rounded-[28px] bg-gradient-to-tr from-[#A29BFE] to-[#6C5CE7] p-5 text-white shadow-md">
            <span className="text-2xl">📖</span>
            <h4 className="mt-2 text-sm font-black">Daily routine increases memory</h4>
            <p className="text-xs font-medium text-white/80 mt-1">
              Every star you earn stays forever — come back tomorrow for the next one.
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
