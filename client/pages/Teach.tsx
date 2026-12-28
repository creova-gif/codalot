import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  BookOpen, Bot, Check, ChevronDown, ClipboardList, Copy, ExternalLink, FolderOpen,
  KeyRound, Megaphone, Printer, RefreshCw, School, Sparkles, Star, Target, Trophy, Users,
} from "lucide-react";
import {
  createClass, getClassDashboard, getTeacherKey, listTeacherClasses,
  postClassAnnouncement, resetMemberPasscode, saveTeacherKey, setClassGoal, updateClassSettings,
} from "@/lib/classSession";
import { MISSION_INDEX, missionTier } from "@shared/missionIndex";
import { PASSCODE_ICONS } from "@shared/lib/icons";
import { lessonPlans } from "@/lib/lessonPlans";
import { playPop, playSnap, playVictory } from "@/lib/soundFx";
import type { ClassDashboardResponse } from "@shared/api";
import { useLang } from "@/lib/marketingLang";
import { lessonPlansSw } from "@/lib/lessonPlansSw";

function avatarEmoji(id: string): string {
  return PASSCODE_ICONS.find((i) => i.id === id)?.emoji ?? "🐯";
}

type Translate = (en: string, sw?: string) => string;

function relativeTime(iso: string, t: Translate): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return t("just now", "sasa hivi");
  if (mins < 60) return t(`${mins}m ago`, `dakika ${mins} zilizopita`);
  const hours = Math.floor(mins / 60);
  if (hours < 24) return t(`${hours}h ago`, `saa ${hours} zilizopita`);
  const days = Math.floor(hours / 24);
  return t(`${days}d ago`, `siku ${days} zilizopita`);
}

export default function Teach() {
  const { t } = useLang();
  const [classes, setClasses] = useState<string[]>(() => listTeacherClasses());
  const [activeCode, setActiveCode] = useState<string | null>(classes[0] ?? null);
  const [dashboard, setDashboard] = useState<ClassDashboardResponse | null>(null);
  const [newName, setNewName] = useState("");
  const [freshKey, setFreshKey] = useState<{ code: string; key: string } | null>(null);
  const [restoreInput, setRestoreInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [openLesson, setOpenLesson] = useState<string | null>(lessonPlans[0].id);
  const [newPasses, setNewPasses] = useState<Record<string, [string, string, string]>>({});
  const [resetting, setResetting] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [announceDraft, setAnnounceDraft] = useState("");
  const [announcing, setAnnouncing] = useState(false);
  const [goalPick, setGoalPick] = useState("msimbo-5");
  const [savingGoal, setSavingGoal] = useState(false);

  const refresh = useCallback(async (code: string) => {
    try {
      const data = await getClassDashboard(code);
      setDashboard(data);
      setErrorMsg(null);
    } catch (err: any) {
      setErrorMsg(err.message || t("Could not load this class.", "Imeshindwa kupakia darasa hili."));
      setDashboard(null);
    }
  }, []);

  useEffect(() => {
    if (!activeCode) return;
    void refresh(activeCode);
    const timer = setInterval(() => void refresh(activeCode), 5000);
    return () => clearInterval(timer);
  }, [activeCode, refresh]);

  const handleCreate = async () => {
    const name = newName.trim();
    if (!name) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await createClass(name);
      saveTeacherKey(res.code, res.teacherKey);
      setFreshKey({ code: res.code, key: res.teacherKey });
      setClasses(listTeacherClasses());
      setActiveCode(res.code);
      setNewName("");
      playVictory();
      void refresh(res.code);
    } catch (err: any) {
      setErrorMsg(err.message || t("Could not create the class.", "Imeshindwa kuunda darasa."));
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = () => {
    const input = restoreInput.trim();
    if (!input.includes(":")) {
      setErrorMsg(t("Paste it as code:key — e.g. baobab-42:abc123…", "Bandika kama code:key — mf. baobab-42:abc123…"));
      return;
    }
    const [code, key] = input.split(":", 2).map((s) => s.trim());
    if (!code || !key) return;
    saveTeacherKey(code, key);
    setClasses(listTeacherClasses());
    setActiveCode(code);
    setRestoreInput("");
    setErrorMsg(null);
    playSnap();
  };

  const handleToggleAi = async () => {
    if (!dashboard || !activeCode) return;
    const next = !dashboard.aiHints;
    playPop();
    setDashboard({ ...dashboard, aiHints: next });
    await updateClassSettings(activeCode, next);
  };

  const handleAnnounce = async (text: string) => {
    if (!dashboard || !activeCode || announcing) return;
    setAnnouncing(true);
    setErrorMsg(null);
    try {
      const res = await postClassAnnouncement(activeCode, text);
      playSnap();
      setDashboard({ ...dashboard, announce: res.announce });
      if (text.trim()) setAnnounceDraft("");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : t("Could not post the announcement.", "Imeshindwa kutuma tangazo."));
    } finally {
      setAnnouncing(false);
    }
  };

  const handleSetGoal = async (missionId: string) => {
    if (!dashboard || !activeCode || savingGoal) return;
    setSavingGoal(true);
    setErrorMsg(null);
    try {
      const res = await setClassGoal(activeCode, missionId);
      playSnap();
      setDashboard({ ...dashboard, goal: res.goal });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : t("Could not set the class goal.", "Imeshindwa kuweka lengo la darasa."));
    } finally {
      setSavingGoal(false);
    }
  };

  const joinUrl = useMemo(
    () => (dashboard ? `${window.location.origin}${dashboard.joinPath}` : ""),
    [dashboard]
  );

  const copyJoinLink = async () => {
    try {
      await navigator.clipboard.writeText(joinUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const onlineCount = dashboard?.members.filter((m) => m.online).length ?? 0;

  return (
    <main className="mx-auto w-full max-w-5xl px-6 py-10">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.3em] text-berry">
            <School className="size-4" /> {t("Teacher corner", "Kona ya Mwalimu")}
          </p>
          <h1 className="mt-2 text-3xl font-black text-forest">
            {dashboard ? dashboard.name : t("Your classes", "Madarasa Yako")}
          </h1>
        </div>
        {classes.length > 1 && (
          <div className="flex flex-wrap gap-2">
            {classes.map((code) => (
              <button
                key={code}
                onClick={() => { setActiveCode(code); playPop(); }}
                className={`rounded-full px-4 py-2 font-mono text-xs font-black transition ${
                  code === activeCode ? "bg-forest text-cream" : "bg-white text-forest hover:bg-mint/40"
                }`}
              >
                {code}
              </button>
            ))}
          </div>
        )}
      </div>

      {errorMsg && <p className="mt-4 rounded-2xl bg-coral/15 px-4 py-3 text-sm font-bold text-forest" role="alert">{errorMsg}</p>}

      {/* Fresh key warning */}
      {freshKey && (
        <div className="mt-6 rounded-[28px] border-2 border-butter bg-butter/20 p-6">
          <p className="flex items-center gap-2 text-sm font-black text-forest">
            <KeyRound className="size-5 text-berry" /> {t("Save your teacher key — it's the only way to open this dashboard on another device.", "Hifadhi ufunguo wako wa mwalimu — ndiyo njia pekee ya kufungua dashibodi hii kwenye kifaa kingine.")}
          </p>
          <p className="mt-3 select-all rounded-2xl bg-white px-4 py-3 font-mono text-sm font-bold text-forest">
            {freshKey.code}:{freshKey.key}
          </p>
          <p className="mt-2 text-xs font-semibold text-forest/70">
            {t("Paste this", "Bandika hii")} <span className="font-mono">code:key</span> {t("pair in \"Open a class on this device\" on any other laptop. Kids only ever see the class code.", "kwenye \"Fungua darasa kwenye kifaa hiki\" katika laptop nyingine yoyote. Watoto huona msimbo wa darasa pekee.")}
          </p>
        </div>
      )}

      {/* Dashboard */}
      {dashboard && (
        <>
          {/* Join card */}
          <div className="mt-6 grid gap-4 sm:grid-cols-[1fr_auto]">
            <div className="rounded-[28px] bg-[#1A1F2C] p-6 text-white">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.3em] text-mint">{t("Write this on the board", "Andika hii ubaoni")}</p>
              <div className="mt-3 flex flex-wrap items-center gap-4">
                <span className="rounded-2xl bg-butter px-5 py-3 font-mono text-2xl font-black text-forest" data-testid="class-code-display">
                  {dashboard.code}
                </span>
                <div className="text-sm font-semibold text-white/80">
                  <p>{t("Kids open", "Watoto wafungue")} <span className="font-mono text-butter">{joinUrl}</span></p>
                  <p className="mt-1">{t("then pick their 3 secret icons — done in under a minute.", "kisha wachague aikoni zao 3 za siri — kumaliza kwa chini ya dakika moja.")}</p>
                </div>
              </div>
            </div>
            <div className="flex flex-col justify-center gap-2">
              <button
                onClick={copyJoinLink}
                className="flex items-center justify-center gap-2 rounded-2xl bg-forest px-5 py-3 text-sm font-black text-cream transition hover:bg-forest/90"
              >
                {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
                {copied ? t("Copied!", "Imenakiliwa!") : t("Copy join link", "Nakili kiungo cha kujiunga")}
              </button>
              <button
                onClick={() => void refresh(activeCode!)}
                className="flex items-center justify-center gap-2 rounded-2xl border-2 border-forest/15 bg-white px-5 py-3 text-sm font-black text-forest transition hover:border-berry"
              >
                <RefreshCw className="size-4" /> {t("Refresh", "Onyesha upya")}
              </button>
            </div>
          </div>

          {/* Stats + controls */}
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-3xl bg-white p-5 shadow-sm">
              <p className="flex items-center gap-2 text-xs font-black text-forest/60"><Users className="size-4" /> {t("ROSTER", "ORODHA")}</p>
              <p className="mt-1 text-3xl font-black text-forest">{dashboard.members.length}</p>
            </div>
            <div className="rounded-3xl bg-white p-5 shadow-sm">
              <p className="flex items-center gap-2 text-xs font-black text-forest/60"><Sparkles className="size-4" /> {t("ONLINE NOW", "WALIO MTANDAONI")}</p>
              <p className="mt-1 text-3xl font-black text-mint">{onlineCount}</p>
            </div>
            <div className="rounded-3xl bg-white p-5 shadow-sm">
              <p className="flex items-center gap-2 text-xs font-black text-forest/60"><Trophy className="size-4" /> {t("MISSIONS DONE", "MISHENI IMEKAMILIKA")}</p>
              <p className="mt-1 text-3xl font-black text-forest">{dashboard.members.reduce((t, m) => t + m.missionsCompleted, 0)}</p>
            </div>
            <button
              onClick={handleToggleAi}
              className={`rounded-3xl p-5 text-left shadow-sm transition ${dashboard.aiHints ? "bg-mint/40" : "bg-coral/20"}`}
              data-testid="ai-hints-toggle"
            >
              <p className="flex items-center gap-2 text-xs font-black text-forest/60"><Bot className="size-4" /> {t("AI HINTS", "VIDOKEZO VYA AI")}</p>
              <p className="mt-1 text-xl font-black text-forest">{dashboard.aiHints ? t("ON for class", "IMEWASHWA") : t("OFF for class", "IMEZIMWA")}</p>
            </button>
          </div>

          {/* Class announcement — kids see it on their next roster poll */}
          <div className="mt-5 rounded-3xl bg-white p-5 shadow-sm">
            <p className="flex items-center gap-2 text-xs font-black text-forest/60"><Megaphone className="size-4" /> {t("CLASS ANNOUNCEMENT", "TANGAZO LA DARASA")}</p>
            {dashboard.announce ? (
              <p className="mt-2 text-sm font-bold text-forest" data-testid="current-announce">
                📣 {dashboard.announce.text}
                <span className="ml-2 text-xs font-bold text-forest/45">
                  {new Date(dashboard.announce.at).toLocaleString()}
                </span>
              </p>
            ) : (
              <p className="mt-2 text-xs font-bold text-forest/45">{t("No message is showing for this class.", "Hakuna ujumbe unaoonyeshwa kwa darasa hili.")}</p>
            )}
            <div className="mt-3 flex gap-2">
              <input
                type="text"
                value={announceDraft}
                onChange={(e) => setAnnounceDraft(e.target.value)}
                placeholder={t("e.g. everyone open mission 5", "mf. kila mmoja afungue misheni 5")}
                maxLength={240}
                className="min-w-0 flex-1 rounded-xl border border-forest/15 bg-[#FBFAF3] px-3 py-2 text-sm font-bold text-forest"
                data-testid="announce-input"
              />
              <button
                type="button"
                disabled={announcing || !announceDraft.trim()}
                onClick={() => handleAnnounce(announceDraft)}
                className="rounded-xl bg-forest px-4 py-2 text-xs font-black text-cream disabled:opacity-40"
                data-testid="announce-post"
              >
                {t("Broadcast", "Tangaza")}
              </button>
              {dashboard.announce && (
                <button
                  type="button"
                  disabled={announcing}
                  onClick={() => handleAnnounce("")}
                  className="rounded-xl border border-forest/15 px-4 py-2 text-xs font-black text-forest"
                  data-testid="announce-clear"
                >
                  {t("Clear", "Futa")}
                </button>
              )}
            </div>
          </div>

          {/* Class goal — everyone finishes the same mission */}
          <div className="mt-5 rounded-3xl bg-white p-5 shadow-sm">
            <p className="flex items-center gap-2 text-xs font-black text-forest/60"><Target className="size-4" /> {t("CLASS GOAL", "LENGO LA DARASA")}</p>
            {dashboard.goal ? (
              <div className="mt-3" data-testid="current-goal">
                <div className="flex items-center justify-between text-sm font-bold text-forest">
                  <span>🎯 {t("Everyone finish", "Kila mmoja amalize")} <span className="font-black">“{dashboard.goal.title}”</span> ({dashboard.goal.missionId})</span>
                  <span className="font-black text-forest">{dashboard.goal.done}/{dashboard.goal.total}</span>
                </div>
                <div className="mt-2 h-3 overflow-hidden rounded-full bg-forest/8">
                  <div
                    className="h-full rounded-full bg-mint-dark transition-all"
                    style={{ width: `${dashboard.goal.total ? Math.round((dashboard.goal.done / dashboard.goal.total) * 100) : 0}%` }}
                  />
                </div>
              </div>
            ) : (
              <p className="mt-2 text-xs font-bold text-forest/45">{t("No class goal set. Pick the mission everyone should finish.", "Hakuna lengo la darasa lililowekwa. Chagua misheni ambayo kila mmoja amalize.")}</p>
            )}
            <div className="mt-3 flex gap-2">
              <select
                value={goalPick}
                onChange={(e) => setGoalPick(e.target.value)}
                className="min-w-0 flex-1 rounded-xl border border-forest/15 bg-[#FBFAF3] px-3 py-2 text-sm font-bold text-forest"
                data-testid="goal-select"
              >
                {Object.entries(MISSION_INDEX).map(([n, m]) => (
                  <option key={n} value={`msimbo-${n}`}>
                    {t("Mission", "Misheni")} {n} — {m.title} · {missionTier(Number(n))}
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={savingGoal}
                onClick={() => handleSetGoal(goalPick)}
                className="rounded-xl bg-forest px-4 py-2 text-xs font-black text-cream disabled:opacity-40"
                data-testid="goal-set"
              >
                {t("Set goal", "Weka lengo")}
              </button>
              {dashboard.goal && (
                <button
                  type="button"
                  disabled={savingGoal}
                  onClick={() => handleSetGoal("")}
                  className="rounded-xl border border-forest/15 px-4 py-2 text-xs font-black text-forest"
                  data-testid="goal-clear"
                >
                  {t("Clear", "Futa")}
                </button>
              )}
            </div>
          </div>

          {/* Lesson plans */}
          <h2 className="mt-8 flex items-center gap-2 text-lg font-black text-forest">
            <BookOpen className="size-5" /> {t("Lesson plans", "Mipango ya Masomo")} <span className="text-sm font-bold text-forest/50">{t("(first six sessions)", "(vipindi sita vya kwanza)")}</span>
            <Link
              to="/teach/print"
              className="ml-auto flex items-center gap-1.5 rounded-full bg-forest/8 px-3.5 py-1.5 text-xs font-black text-forest hover:bg-forest/15"
              data-testid="open-print-handout"
            >
              <Printer className="size-3.5" /> {t("Print handouts", "Chapa karatasi")}
            </Link>
            {activeCode && (
              <Link
                to={`/teach/print?certs=${activeCode}`}
                className="flex items-center gap-1.5 rounded-full bg-butter/50 px-3.5 py-1.5 text-xs font-black text-forest hover:bg-butter/70"
                data-testid="open-print-certs"
              >
                <Trophy className="size-3.5" /> {t("Certificates", "Vyeti")}
              </Link>
            )}
            {activeCode && (
              <Link
                to={`/teach/print?report=${activeCode}`}
                className="flex items-center gap-1.5 rounded-full bg-mint/30 px-3.5 py-1.5 text-xs font-black text-forest hover:bg-mint/50"
                data-testid="open-print-report"
              >
                <ClipboardList className="size-3.5" /> {t("Class report", "Ripoti ya darasa")}
              </Link>
            )}
          </h2>
          <div className="mt-4 space-y-3">
            {lessonPlans.map((lesson, i) => (
              <div key={lesson.id} className="rounded-[28px] bg-white shadow-sm">
                <button
                  onClick={() => { setOpenLesson(openLesson === lesson.id ? null : lesson.id); playPop(); }}
                  className="flex w-full items-center gap-4 p-5 text-left"
                  data-testid={`lesson-toggle-${lesson.id}`}
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-berry/10 text-lg font-black text-berry">
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-black text-forest">{t(lesson.title, lessonPlansSw[lesson.id]?.title)}</p>
                    <p className="text-xs font-bold text-forest/50">{t(lesson.duration, lessonPlansSw[lesson.id]?.duration)} · {t(lesson.concept, lessonPlansSw[lesson.id]?.concept)} · {t(lesson.missions, lessonPlansSw[lesson.id]?.missions)}</p>
                  </div>
                  <ChevronDown className={`size-5 shrink-0 text-forest/40 transition-transform ${openLesson === lesson.id ? "rotate-180" : ""}`} />
                </button>
                {openLesson === lesson.id && (
                  <div className="border-t border-forest/8 px-5 pb-5 pt-4">
                    <p className="text-sm font-bold text-forest/80">{t(lesson.objective, lessonPlansSw[lesson.id]?.objective)}</p>
                    <ol className="mt-3 space-y-2">
                      {lesson.flow.map((step, j) => (
                        <li key={j} className="flex items-start gap-2.5 text-sm font-semibold text-forest/70">
                          <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-mint/40 text-[10px] font-black text-forest">
                            {j + 1}
                          </span>
                          {t(step, lessonPlansSw[lesson.id]?.flow?.[j])}
                        </li>
                      ))}
                    </ol>
                    <p className="mt-4 rounded-2xl bg-butter/20 px-4 py-2.5 text-xs font-bold text-forest/80">
                      💡 {t(lesson.boardNote, lessonPlansSw[lesson.id]?.boardNote)}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Roster */}
          <h2 className="mt-8 flex items-center gap-2 text-lg font-black text-forest">
            <Users className="size-5" /> {t("Explorers", "Wachunguzi")} <span className="text-sm font-bold text-forest/50">{t("(auto-refreshes every 5s)", "(hujisasisha kila sekunde 5)")}</span>
          </h2>
          {dashboard.members.length === 0 ? (
            <>
              {/* Pilot quick-start — the first five minutes */}
              <div className="mt-4 rounded-[28px] border-2 border-mint-dark/25 bg-mint/15 p-6 shadow-sm" data-testid="pilot-quickstart">
                <p className="flex items-center gap-2 text-xs font-black text-forest/60"><Sparkles className="size-4" /> {t("FIRST-SESSION CHECKLIST", "ORODHA YA KIPINDI CHA KWANZA")}</p>
                <ol className="mt-3 space-y-2.5">
                  {[
                    t("Share the join link or write the class code on the board — kids open it, pick 3 icons, done.", "Shiriki kiungo cha kujiunga au andika msimbo wa darasa ubaoni — watoto wanakifungua, wanachagua aikoni 3, tayari."),
                    t("Open Lesson 1 below and walk the room — the on-screen step guides do the Blockly demo.", "Fungua Somo la 1 hapa chini na uelezee darasani — viongozi vya hatua kwenye skrini hufanya onyesho la Blockly."),
                    t("Set a class goal (mission 1 or 2) so kids see a shared target on their screens.", "Weka lengo la darasa (misheni 1 au 2) ili watoto waone lengo la pamoja kwenye skrini zao."),
                    t("Stuck kid? They tap Run and watch the step guide — passcode resets are under each explorer's card.", "Mtoto amekwama? Agusa Run na utazame mwongozo wa hatua — kuweka upya nambari ya siri kuko chini ya kadi ya kila mchunguzi."),
                  ].map((step, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm font-bold text-forest/85">
                      <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-forest text-[11px] font-black text-cream">
                        {i + 1}
                      </span>
                      {step}
                    </li>
                  ))}
                </ol>
              </div>
              <div className="mt-4 rounded-[28px] bg-white p-10 text-center shadow-sm">
                <p className="text-4xl">🌱</p>
                <p className="mt-3 text-sm font-bold text-forest/70">{t("No explorers yet — share the class code and watch them roll in.", "Bado hakuna wachunguzi — shiriki msimbo wa darasa na uwaone wakijiunga.")}</p>
              </div>
            </>
          ) : (
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3" data-testid="roster-grid">
              {dashboard.members.map((m) => (
                <div key={m.roomSlug} className="rounded-3xl bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-3xl">{avatarEmoji(m.avatar)}</span>
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-black ${m.online ? "bg-mint/50 text-forest" : "bg-forest/5 text-forest/40"}`}>
                      <span className={`size-2 rounded-full ${m.online ? "bg-mint-dark" : "bg-forest/20"}`} />
                      {m.online ? t("IN THE PLAZA", "YUPO UWANJANI") : t("OFFLINE", "HAYUPO")}
                    </span>
                  </div>
                  <p className="mt-3 font-black text-forest">{m.displayName}</p>
                  <p className="font-mono text-[11px] text-forest/50">{m.roomSlug} · {t("active", "hai")} {relativeTime(m.lastActive, t)}</p>
                  <div className="mt-3 flex items-center gap-4 text-xs font-black text-forest">
                    <span className="flex items-center gap-1"><Star className="size-3.5 text-butter" /> {m.stars}</span>
                    <span className="flex items-center gap-1"><Trophy className="size-3.5 text-berry" /> {m.missionsCompleted} {t("missions", "misheni")}</span>
                    <span className="flex items-center gap-1"><FolderOpen className="size-3.5 text-forest/50" /> {m.projectCount}</span>
                  </div>
                  <p className="mt-1.5 text-[10px] font-black uppercase tracking-wider text-forest/45">
                    {m.msimboDone === 0 ? t("Not started", "Hajaanza") : `${missionTier(`msimbo-${m.msimboDone}`)} ${t("zone", "kanda")}`}
                  </p>
                  {newPasses[m.roomSlug] ? (
                    <div className="mt-3 rounded-2xl bg-butter/30 px-3 py-2.5" data-testid={`new-pass-${m.roomSlug}`}>
                      <p className="text-[10px] font-black uppercase text-forest/60">{t("New pass — tell", "Nambari mpya — mwambie")} {m.displayName}</p>
                      <p className="mt-1 text-2xl tracking-wider">
                        {newPasses[m.roomSlug].map((id) => avatarEmoji(id)).join(" ")}
                      </p>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={resetting === m.roomSlug}
                      onClick={async () => {
                        setResetting(m.roomSlug);
                        try {
                          const res = await resetMemberPasscode(dashboard.code, m.roomSlug);
                          setNewPasses((curr) => ({ ...curr, [m.roomSlug]: res.passcode }));
                          playSnap();
                        } catch {} finally {
                          setResetting(null);
                        }
                      }}
                      className="mt-3 flex items-center gap-1.5 rounded-full bg-forest/8 px-3 py-1.5 text-[10px] font-black text-forest/70 hover:bg-forest/15 disabled:opacity-50"
                      data-testid={`reset-pass-${m.roomSlug}`}
                    >
                      <KeyRound className="size-3" /> {resetting === m.roomSlug ? t("Resetting…", "Inaweka upya…") : t("New pass", "Nambari mpya")}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Gallery */}
          <h2 className="mt-8 flex items-center gap-2 text-lg font-black text-forest">
            <FolderOpen className="size-5" /> {t("Project gallery", "Matunzio ya Miradi")}
          </h2>
          {dashboard.gallery.length === 0 ? (
            <div className="mt-4 rounded-[28px] bg-white p-10 text-center shadow-sm">
              <p className="text-4xl">🎨</p>
              <p className="mt-3 text-sm font-bold text-forest/70">{t("Nothing built yet — projects appear here the moment kids save them.", "Bado hakuna lililojengwa — miradi itaonekana hapa mara watoto wanapoihifadhi.")}</p>
            </div>
          ) : (
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3" data-testid="gallery-grid">
              {dashboard.gallery.map((g) => (
                <a
                  key={`${g.roomSlug}:${g.projectId}`}
                  href={g.shareUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="group rounded-3xl bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-2xl">{avatarEmoji(g.avatar)}</span>
                    <ExternalLink className="size-4 text-forest/30 transition group-hover:text-berry" />
                  </div>
                  <p className="mt-3 line-clamp-2 font-black text-forest">{g.title}</p>
                  <p className="mt-1 font-mono text-[11px] text-forest/50">{g.roomSlug} · {relativeTime(g.updatedAt, t)}</p>
                </a>
              ))}
            </div>
          )}
        </>
      )}

      {/* Create / restore */}
      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        <div className="rounded-[28px] bg-white p-6 shadow-sm">
          <h2 className="flex items-center gap-2 text-lg font-black text-forest"><School className="size-5" /> {t("New class", "Darasa Jipya")}</h2>
          <p className="mt-1 text-sm font-semibold text-forest/60">{t("One code per class — e.g. \"Grade 5 · Term 1\".", "Msimbo mmoja kwa kila darasa — mf. \"Darasa la 5 · Muhula 1\".")}</p>
          <div className="mt-4 flex gap-2">
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && void handleCreate()}
              placeholder={t("Class name", "Jina la darasa")}
              className="min-w-0 flex-1 rounded-2xl border-2 border-forest/15 bg-cream/60 px-4 py-2.5 text-sm font-bold text-forest outline-none focus:border-berry"
              data-testid="new-class-name"
            />
            <button
              onClick={() => void handleCreate()}
              disabled={loading || !newName.trim()}
              className="rounded-2xl bg-forest px-5 py-2.5 text-sm font-black text-cream transition hover:bg-forest/90 disabled:opacity-50"
              data-testid="create-class-btn"
            >
              {t("Create", "Unda")}
            </button>
          </div>
        </div>
        <div className="rounded-[28px] bg-white p-6 shadow-sm">
          <h2 className="flex items-center gap-2 text-lg font-black text-forest"><KeyRound className="size-5" /> {t("Open a class on this device", "Fungua darasa kwenye kifaa hiki")}</h2>
          <p className="mt-1 text-sm font-semibold text-forest/60">{t("Paste the code:key pair you saved when you created the class.", "Bandika jozi ya code:key uliyohifadhi ulipounda darasa.")}</p>
          <div className="mt-4 flex gap-2">
            <input
              value={restoreInput}
              onChange={(e) => setRestoreInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleRestore()}
              placeholder="baobab-42:your-key"
              autoCapitalize="none"
              className="min-w-0 flex-1 rounded-2xl border-2 border-forest/15 bg-cream/60 px-4 py-2.5 font-mono text-sm font-bold text-forest outline-none focus:border-berry"
              data-testid="restore-key-input"
            />
            <button
              onClick={handleRestore}
              className="rounded-2xl border-2 border-forest/15 px-5 py-2.5 text-sm font-black text-forest transition hover:border-berry"
            >
              {t("Open", "Fungua")}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
