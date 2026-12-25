import { Link } from "react-router-dom";
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Compass,
  Gamepad2,
  Home,
  Layers,
  Music,
  Play,
  Sparkles,
  Star,
  Users,
  Zap,
} from "lucide-react";
import { ActiveRoomState } from "@/lib/roomSession";
import { PASSCODE_ICONS } from "@shared/lib/icons";
import { playPop } from "@/lib/soundFx";
import { useLang } from "@/lib/marketingLang";
import type { ClassRosterResponse } from "@shared/api";

interface StudioDashboardProps {
  activeRoom: ActiveRoomState | null;
  xp: number;
  classRoster?: ClassRosterResponse | null;
  onOpenSoundStudio: () => void;
  onOpenArScanner: () => void;
  onOpenPasscodeModal: () => void;
}

export function StudioDashboard({
  activeRoom,
  xp,
  classRoster,
  onOpenSoundStudio,
  onOpenArScanner,
  onOpenPasscodeModal,
}: StudioDashboardProps) {
  const { lang, t } = useLang();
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
  const progressPct = Math.round((missionsDone / 20) * 100);
  const doneMissionIds = new Set(
    done.filter((m) => m.startsWith("msimbo-")).map((m) => Number(m.slice(7)))
  );
  const nextMissionId = Array.from({ length: 20 }, (_, i) => i + 1).find(
    (id) => !doneMissionIds.has(id)
  );

  const missionGroups = [
    { title: t("Karibu basics", "Misingi ya Karibu"), range: [1, 4], icon: Compass, color: "bg-mint text-forest" },
    { title: t("Loops & patterns", "Mizunguko & mitindo"), range: [5, 10], icon: Layers, color: "bg-lilac text-berry-deep" },
    { title: t("Decisions & combos", "Maamuzi & michanganyo"), range: [11, 16], icon: Zap, color: "bg-butter/60 text-forest" },
    { title: t("Maker showcase", "Onyesho la wabunifu"), range: [17, 20], icon: Award, color: "bg-coral/20 text-coral" },
  ] as const;

  const today = new Date();
  const monday = new Date(today);
  monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));
  const weekDays = (lang === "sw"
    ? ["Jtt", "Jne", "Jto", "Alh", "Ijm", "Jms", "Jpl"]
    : ["Mon", "Tue", "Wed", "Thr", "Fri", "Sat", "Sun"]
  ).map((day, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return { day, date: d.getDate(), isToday: i === (today.getDay() + 6) % 7 };
  });

  return (
    <div className="relative mx-auto max-w-[1320px] space-y-6 pb-28">
      {/* 1. Command header — fog surface, forest ink */}
      <header className="flex flex-col justify-between gap-4 rounded-[28px] bg-white px-6 py-4 text-forest shadow-card sm:flex-row sm:items-center">
        {/* Brand & Mode */}
        <div className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-2xl bg-forest shadow-sm">
            <Layers className="size-6 text-butter" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-black tracking-tight text-forest">Codalot Studio</span>
              <span className="rounded-full bg-mint px-2 py-0.5 text-[10px] font-bold text-forest">
                3D
              </span>
            </div>
            <p className="text-xs font-semibold text-slate">{t("Creative Coding & STEM Studio", "Studio ya Coding & STEM")}</p>
          </div>
        </div>

        {/* Center Pill Tab Switcher */}
        <div className="flex items-center gap-1 self-center rounded-full border border-rule bg-fog p-1.5">
          <button
            type="button"
            className="flex items-center gap-2 whitespace-nowrap rounded-full bg-forest px-4 py-1.5 text-xs font-black text-cream shadow"
          >
            <Home className="size-3.5" /> {t("Dashboard", "Dashibodi")}
          </button>
          <Link
            to="/msimbo"
            className="flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold text-slate hover:text-forest"
          >
            <Gamepad2 className="size-3.5" /> {t("Arcade", "Michezo")}
          </Link>
          <button
            type="button"
            onClick={onOpenSoundStudio}
            className="flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold text-slate hover:text-forest"
          >
            <Music className="size-3.5" /> {t("Chiptune", "Sauti")}
          </button>
          <button
            type="button"
            onClick={onOpenArScanner}
            className="flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold text-slate hover:text-forest"
          >
            <Zap className="size-3.5" /> {t("AR Cards", "Kadi za AR")}
          </button>
        </div>

        {/* Learner Greeting & Room Avatar */}
        <div className="flex items-center justify-end gap-3">
          <div className="text-right">
            <p className="text-xs font-black text-forest">{t("Hello", "Habari")}, {studentName}</p>
            <p className="flex items-center justify-end gap-1 text-[11px] font-bold text-mint-dark">
              <Sparkles className="size-3 text-butter" /> {t("Progress", "Maendeleo")}: {progressPct}%
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenPasscodeModal}
            title={t("Room Passcode & Profile", "Msimbo wa Siri & Wasifu")}
            className="grid size-10 place-items-center rounded-full border-2 border-mint bg-mint/40 text-xl shadow-sm transition-transform hover:scale-105"
          >
            {avatarEmoji}
          </button>
        </div>
      </header>

      {/* 2. Bento-grid layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* ================= LEFT COLUMN (4 Cols) ================= */}
        <div className="space-y-5 lg:col-span-4">
          {/* Hero card — forest ground, sunflower accent */}
          <div className="relative flex min-h-[290px] flex-col justify-between overflow-hidden rounded-[32px] bg-forest p-6 text-cream shadow-float">
            <div className="pointer-events-none absolute -bottom-6 -right-6 select-none text-9xl opacity-20">
              🏆
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-black">
                <Sparkles className="size-3 text-butter" /> {t("Safari Code Olympiad", "Olimpiadi ya Safari Code")}
              </div>
              <h2 className="mt-3 text-2xl font-black leading-tight tracking-tight">
                {t("A series of Olympiads", "Mfululizo wa olimpiadi")}
              </h2>
              <p className="mt-2 max-w-[240px] text-xs font-medium leading-relaxed text-cream/80">
                {t("Creative coding quests for erudite young builders from all over the world.", "Misheni ya coding kwa wabunifu wadogo kutoka kila mahali.")}
              </p>
            </div>

            <div className="mt-6 flex items-center justify-between">
              <Link
                to="/msimbo"
                onClick={playPop}
                className="grid size-12 place-items-center rounded-full bg-butter text-forest shadow-[0_4px_0_#C9A33F] transition-transform hover:-translate-y-0.5"
              >
                <ArrowRight className="size-5" />
              </Link>
              <div className="flex items-center gap-1 text-xs font-black text-butter">
                <Star className="size-4 fill-butter" /> {t("500 XP Prize", "Zawadi ya XP 500")}
              </div>
            </div>
          </div>

          {/* Quick stats pair — real counters */}
          <div className="grid grid-cols-2 gap-3.5">
            <div className="flex items-center gap-3 rounded-[24px] border border-forest/8 bg-white p-4 shadow-sm">
              <span className="grid size-11 place-items-center rounded-2xl bg-mint text-mint-dark">
                <BookOpen className="size-5" />
              </span>
              <div>
                <p className="text-[11px] font-bold text-slate">{t("Missions", "Misheni")}</p>
                <p className="text-2xl font-black text-forest">{missionsDone}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-[24px] border border-forest/8 bg-white p-4 shadow-sm">
              <span className="grid size-11 place-items-center rounded-2xl bg-butter/60 text-forest">
                <Star className="size-5" />
              </span>
              <div>
                <p className="text-[11px] font-bold text-slate">{t("Stars", "Nyota")}</p>
                <p className="text-2xl font-black text-forest">{stars}</p>
              </div>
            </div>
          </div>

          {/* Activity chips — real kinds of work done */}
          {totalDone > 0 && (
            <div className="flex flex-wrap gap-2">
              {missionsDone > 0 && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-mint bg-mint/50 px-3 py-1.5 text-xs font-extrabold text-forest">
                  🗺️ {missionsDone} {t("missions", "misheni")}
                </span>
              )}
              {lessonsDone > 0 && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-lilac bg-lilac/40 px-3 py-1.5 text-xs font-extrabold text-berry-deep">
                  📚 {lessonsDone} {t("lessons", "masomo")}
                </span>
              )}
              {makesDone > 0 && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-coral/30 bg-coral/10 px-3 py-1.5 text-xs font-extrabold text-coral">
                  🛠️ {makesDone} {t("makes", "kazi")}
                </span>
              )}
              {quizzesDone > 0 && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-butter bg-butter/40 px-3 py-1.5 text-xs font-extrabold text-forest">
                  ✅ {quizzesDone} {t("quizzes", "maswali")}
                </span>
              )}
            </div>
          )}

          {/* Forest studio card */}
          <div className="relative overflow-hidden rounded-[28px] bg-forest-deep p-5 text-cream shadow-card">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black uppercase tracking-wider text-mint">
                {t("3D Voxel Geometry in Action", "Maumbo ya 3D Voxel")}
              </span>
              <Link to="/msimbo" className="text-cream/40 hover:text-cream">
                <ArrowRight className="size-4" />
              </Link>
            </div>
            <h3 className="mt-2 text-base font-black text-cream">
              {t("Creative approaches to plane & 3D shapes", "Jija la michoro ya 2D & 3D")}
            </h3>
            <div className="mt-4 flex items-center justify-between">
              <div className="-space-x-2 flex items-center">
                {(classRoster?.members.length ? classRoster.members.slice(0, 3) : [{ avatar: activeRoom?.avatar ?? "tiger" }]).map((m, i) => {
                  const emoji = PASSCODE_ICONS.find((ic) => ic.id === m.avatar)?.emoji ?? "🐯";
                  return (
                    <span
                      key={i}
                      className={`grid size-7 place-items-center rounded-full border-2 border-forest-deep text-[10px] font-black ${
                        i === 0 ? "bg-butter text-forest" : i === 1 ? "bg-mint text-forest" : "bg-berry text-white"
                      }`}
                    >
                      {emoji}
                    </span>
                  );
                })}
                <span className="pl-3 text-[11px] font-bold text-cream/50">
                  {classRoster && classRoster.members.length > 0
                    ? `+${classRoster.members.length} ${t("peers", "wenzie")}`
                    : t("solo trail", "safari pekee")}
                </span>
              </div>
              <Link
                to="/msimbo"
                className="grid size-9 place-items-center rounded-full bg-white/10 text-cream hover:bg-white/20"
              >
                <Play className="ml-0.5 size-3.5 fill-current" />
              </Link>
            </div>
          </div>
        </div>

        {/* ================= CENTER COLUMN (5 Cols) ================= */}
        <div className="space-y-5 lg:col-span-5">
          {/* Sunflower progress card — kit signature */}
          <div className="rounded-[32px] bg-butter p-6 text-forest shadow-card">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="grid size-8 place-items-center rounded-xl bg-forest/10 text-forest">
                  <Zap className="size-4" />
                </span>
                <h3 className="text-lg font-black text-forest">{t("Progress", "Maendeleo")}</h3>
              </div>
              <span className="rounded-full bg-forest/10 px-3 py-1 text-xs font-bold text-forest">
                {missionsDone}/20
              </span>
            </div>

            <div className="mt-4 flex items-baseline gap-6">
              <div>
                <span className="text-3xl font-black text-forest">{missionsDone}</span>
                <span className="ml-1 text-xs font-bold text-forest/70">{t("missions", "misheni")}</span>
              </div>
              <div>
                <span className="text-3xl font-black text-forest">{stars}</span>
                <span className="ml-1 text-xs font-bold text-forest/70">{t("stars", "nyota")}</span>
              </div>
              <div>
                <span className="text-3xl font-black text-forest">{xp}</span>
                <span className="ml-1 text-xs font-bold text-forest/70">XP</span>
              </div>
            </div>

            {/* Mission progress strip — one tick per journey mission */}
            <div className="mt-6 px-2">
              <div className="grid grid-cols-10 gap-1.5">
                {Array.from({ length: 20 }, (_, i) => i + 1).map((id) => (
                  <div
                    key={id}
                    title={`${t("Mission", "Misheni")} ${id}${doneMissionIds.has(id) ? ` · ${t("done", "imekamilika")}` : ""}`}
                    className={`flex h-8 items-center justify-center rounded-xl text-[10px] font-black transition-all duration-500 ${
                      doneMissionIds.has(id)
                        ? "bg-forest text-cream shadow-sm"
                        : "bg-forest/10 text-forest/50"
                    }`}
                  >
                    {doneMissionIds.has(id) ? "★" : id}
                  </div>
                ))}
              </div>
              <p className="mt-2 text-[10px] font-bold text-forest/60">
                {t("Each star is a mission you finished on the Msimbo trail.", "Kila nyota ni misheni uliyomaliza kwenye njia ya Msimbo.")}
              </p>
            </div>
          </div>

          {/* Your explorer card */}
          <div className="flex items-center justify-between rounded-[24px] border border-forest/8 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-2xl bg-butter/60 text-forest">
                <Award className="size-5" />
              </span>
              <div>
                <p className="text-sm font-black text-forest">{t("Your explorer rank", "Cheo chako")}</p>
                <p className="text-xs font-bold text-slate">
                  {missionsDone === 0
                    ? t("Finish a mission to earn your first star", "Maliza misheni kupata nyota yako ya kwanza")
                    : missionsDone < 5
                      ? t("Trail Beginner", "Mwanzo wa Njia")
                      : missionsDone < 12
                        ? t("Safari Coder", "Msafiri Coder")
                        : t("Msimbo Champion", "Bingwa wa Msimbo")}
                </p>
              </div>
            </div>
            <span className="grid size-10 place-items-center rounded-full border-2 border-white bg-mint text-lg shadow-sm">
              {avatarEmoji}
            </span>
          </div>

          {/* Msimbo trail groups */}
          <div className="space-y-3 rounded-[28px] border border-forest/8 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-black text-forest">{t("Msimbo trail", "Njia ya Msimbo")}</h4>
              <span className="text-xs font-bold text-mint-dark">{missionsDone} {t("done", "zeko")}</span>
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
                  className={`flex items-center justify-between rounded-2xl border border-forest/5 bg-fog p-3 transition-colors hover:border-forest/15 ${
                    allDone ? "opacity-70" : ""
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={`grid size-9 place-items-center rounded-xl ${group.color}`}>
                      <group.icon className="size-4" />
                    </span>
                    <div>
                      <p className="text-xs font-black text-forest">{group.title}</p>
                      <p className="text-[10px] font-bold text-slate">
                        {t("Missions", "Misheni")} {start}–{end}
                      </p>
                    </div>
                  </div>
                  {allDone ? (
                    <CheckCircle2 className="size-4 text-mint-dark" />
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
          {/* This week — real dates, today highlighted */}
          <div className="rounded-[28px] border border-forest/8 bg-white p-5 shadow-sm">
            <h4 className="text-sm font-black text-forest">{t("Today’s mission is ready 📚", "Misheni ya leo iko tayari 📚")}</h4>
            <p className="mt-0.5 flex items-center gap-1 text-xs font-bold text-mint-dark">
              <Sparkles className="size-3" /> {t("Charge your mind", "Jaza akili yako")}
            </p>

            <div className="mt-4 flex items-center justify-between">
              {weekDays.map((d) => (
                <div key={d.day} className="flex flex-col items-center gap-1 text-center">
                  <span className="text-[10px] font-extrabold text-slate">{d.day}</span>
                  <span
                    className={`grid size-6 place-items-center rounded-full text-xs font-black ${
                      d.isToday ? "bg-forest text-cream" : "text-forest"
                    }`}
                  >
                    {d.date}
                  </span>
                  {d.isToday ? (
                    <span className="mt-0.5 text-[9px] font-black text-mint-dark">{t("today", "leo")}</span>
                  ) : (
                    <span className="mt-0.5 text-[9px] text-transparent">·</span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Progress mix — real counts by activity type */}
          <div className="rounded-[28px] border border-forest/8 bg-white p-5 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <h4 className="text-xs font-black uppercase tracking-wider text-slate">
                {t("Your progress mix", "Mchanganyiko wako")}
              </h4>
            </div>

            {totalDone === 0 ? (
              <p className="text-xs font-bold text-slate">
                {t("Finish a mission, lesson or quiz and this chart fills up.", "Maliza misheni, somo au jaribio na chati hii itajaa.")}
              </p>
            ) : (
              <>
                <div className="flex h-4 w-full gap-0.5 overflow-hidden rounded-full bg-forest/5">
                  {missionsDone > 0 && (
                    <div
                      className="bg-mint-dark"
                      style={{ width: `${(missionsDone / totalDone) * 100}%` }}
                      title={`${missionsDone} ${t("missions", "misheni")}`}
                    />
                  )}
                  {lessonsDone > 0 && (
                    <div
                      className="bg-berry"
                      style={{ width: `${(lessonsDone / totalDone) * 100}%` }}
                      title={`${lessonsDone} ${t("lessons", "masomo")}`}
                    />
                  )}
                  {makesDone > 0 && (
                    <div
                      className="bg-coral"
                      style={{ width: `${(makesDone / totalDone) * 100}%` }}
                      title={`${makesDone} ${t("makes", "kazi")}`}
                    />
                  )}
                  {quizzesDone > 0 && (
                    <div
                      className="bg-butter"
                      style={{ width: `${(quizzesDone / totalDone) * 100}%` }}
                      title={`${quizzesDone} ${t("quizzes", "maswali")}`}
                    />
                  )}
                </div>

                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] font-bold text-forest/60">
                  {missionsDone > 0 && <span>{t("Missions", "Misheni")} · {missionsDone}</span>}
                  {lessonsDone > 0 && <span>{t("Lessons", "Masomo")} · {lessonsDone}</span>}
                  {makesDone > 0 && <span>{t("Makes", "Kazi")} · {makesDone}</span>}
                  {quizzesDone > 0 && <span>{t("Quizzes", "Maswali")} · {quizzesDone}</span>}
                </div>
              </>
            )}
          </div>

          {/* Habit card — berry, kit's secondary accent */}
          <div className="rounded-[28px] bg-berry-deep p-5 text-white shadow-card">
            <span className="text-2xl">📖</span>
            <h4 className="mt-2 text-sm font-black">{t("Daily routine increases memory", "Tabia ya kila siku huimarisha kumbukumbu")}</h4>
            <p className="mt-1 text-xs font-medium text-white/80">
              {t("Every star you earn stays forever — come back tomorrow for the next one.", "Kila nyota unayopata hubaki milele — rudi kesho kwa nyingine.")}
            </p>
          </div>

          {/* Next up — real next mission, no fabricated durations */}
          <div className="space-y-3 rounded-[28px] border border-forest/8 bg-white p-5 shadow-sm">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate">
              {t("Next up for you", "Inayokufuata")}
            </h4>

            <Link
              to="/msimbo"
              className="flex items-center justify-between rounded-2xl border border-mint bg-mint/40 p-3.5 transition-colors hover:border-mint-dark/40"
            >
              <div>
                <p className="text-xs font-black text-forest">
                  {nextMissionId ? `${t("Mission", "Misheni")} ${nextMissionId}` : t("Trail complete!", "Njia imekamilika!")}
                </p>
                <p className="text-[10px] font-bold text-mint-dark">
                  {nextMissionId ? t("Continue the Msimbo trail", "Endelea na njia ya Msimbo") : t("Replay a favorite mission", "Cheza tena misheni unayoipenda")}
                </p>
              </div>
              <span className="text-2xl">🗺️</span>
            </Link>

            <button
              type="button"
              onClick={onOpenArScanner}
              className="flex w-full items-center justify-between rounded-2xl border border-coral/25 bg-coral/10 p-3.5 text-left transition-colors hover:border-coral/40"
            >
              <div>
                <p className="text-xs font-black text-forest">{t("Scan an AR card", "Changanua kadi ya AR")}</p>
                <p className="text-[10px] font-bold text-coral">{t("Bring a mission into the room", "Leta misheni ndani ya chumba")}</p>
              </div>
              <span className="text-2xl">📷</span>
            </button>
          </div>
        </div>
      </div>

      {/* 3. Floating bottom navigation dock */}
      <nav className="fixed bottom-6 left-1/2 z-40 flex max-w-[calc(100vw-2rem)] items-center gap-1 overflow-x-auto rounded-full border-2 border-forest/15 bg-white/95 px-3 py-2.5 shadow-2xl backdrop-blur-md sm:gap-2 sm:px-5">
        <Link
          to="/"
          className="flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-black text-slate hover:text-forest"
        >
          <Home className="size-4" /> {t("Home", "Nyumbani")}
        </Link>
        <button
          type="button"
          className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-forest px-4 py-1.5 text-xs font-black text-cream shadow"
        >
          <Layers className="size-4" /> {t("Studio", "Studio")}
        </button>
        <Link
          to="/msimbo"
          className="flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-black text-slate hover:text-forest"
        >
          <Gamepad2 className="size-4" /> {t("Arcade", "Michezo")}
        </Link>
        <button
          type="button"
          onClick={onOpenSoundStudio}
          className="flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-black text-slate hover:text-forest"
        >
          <Music className="size-4" /> {t("Chiptune", "Sauti")}
        </button>
        <Link
          to="/parents"
          className="flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-black text-slate hover:text-forest"
        >
          <Users className="size-4" /> {t("Grown-Ups", "Wazazi")}
        </Link>
      </nav>
    </div>
  );
}
