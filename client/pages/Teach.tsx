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

function avatarEmoji(id: string): string {
  return PASSCODE_ICONS.find((i) => i.id === id)?.emoji ?? "🐯";
}

function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export default function Teach() {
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
      setErrorMsg(err.message || "Could not load this class.");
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
      setErrorMsg(err.message || "Could not create the class.");
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = () => {
    const input = restoreInput.trim();
    if (!input.includes(":")) {
      setErrorMsg("Paste it as code:key — e.g. baobab-42:abc123…");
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
      setErrorMsg(err instanceof Error ? err.message : "Could not post the announcement.");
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
      setErrorMsg(err instanceof Error ? err.message : "Could not set the class goal.");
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
            <School className="size-4" /> Teacher corner
          </p>
          <h1 className="mt-2 text-3xl font-black text-forest">
            {dashboard ? dashboard.name : "Your classes"}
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
            <KeyRound className="size-5 text-berry" /> Save your teacher key — it's the only way to open this dashboard on another device.
          </p>
          <p className="mt-3 select-all rounded-2xl bg-white px-4 py-3 font-mono text-sm font-bold text-forest">
            {freshKey.code}:{freshKey.key}
          </p>
          <p className="mt-2 text-xs font-semibold text-forest/70">
            Paste this <span className="font-mono">code:key</span> pair in "Open a class on this device" on any other laptop. Kids only ever see the class code.
          </p>
        </div>
      )}

      {/* Dashboard */}
      {dashboard && (
        <>
          {/* Join card */}
          <div className="mt-6 grid gap-4 sm:grid-cols-[1fr_auto]">
            <div className="rounded-[28px] bg-[#1A1F2C] p-6 text-white">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.3em] text-mint">Write this on the board</p>
              <div className="mt-3 flex flex-wrap items-center gap-4">
                <span className="rounded-2xl bg-butter px-5 py-3 font-mono text-2xl font-black text-forest" data-testid="class-code-display">
                  {dashboard.code}
                </span>
                <div className="text-sm font-semibold text-white/80">
                  <p>Kids open <span className="font-mono text-butter">{joinUrl}</span></p>
                  <p className="mt-1">then pick their 3 secret icons — done in under a minute.</p>
                </div>
              </div>
            </div>
            <div className="flex flex-col justify-center gap-2">
              <button
                onClick={copyJoinLink}
                className="flex items-center justify-center gap-2 rounded-2xl bg-forest px-5 py-3 text-sm font-black text-cream transition hover:bg-forest/90"
              >
                {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
                {copied ? "Copied!" : "Copy join link"}
              </button>
              <button
                onClick={() => void refresh(activeCode!)}
                className="flex items-center justify-center gap-2 rounded-2xl border-2 border-forest/15 bg-white px-5 py-3 text-sm font-black text-forest transition hover:border-berry"
              >
                <RefreshCw className="size-4" /> Refresh
              </button>
            </div>
          </div>

          {/* Stats + controls */}
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-3xl bg-white p-5 shadow-sm">
              <p className="flex items-center gap-2 text-xs font-black text-forest/60"><Users className="size-4" /> ROSTER</p>
              <p className="mt-1 text-3xl font-black text-forest">{dashboard.members.length}</p>
            </div>
            <div className="rounded-3xl bg-white p-5 shadow-sm">
              <p className="flex items-center gap-2 text-xs font-black text-forest/60"><Sparkles className="size-4" /> ONLINE NOW</p>
              <p className="mt-1 text-3xl font-black text-mint">{onlineCount}</p>
            </div>
            <div className="rounded-3xl bg-white p-5 shadow-sm">
              <p className="flex items-center gap-2 text-xs font-black text-forest/60"><Trophy className="size-4" /> MISSIONS DONE</p>
              <p className="mt-1 text-3xl font-black text-forest">{dashboard.members.reduce((t, m) => t + m.missionsCompleted, 0)}</p>
            </div>
            <button
              onClick={handleToggleAi}
              className={`rounded-3xl p-5 text-left shadow-sm transition ${dashboard.aiHints ? "bg-mint/40" : "bg-coral/20"}`}
              data-testid="ai-hints-toggle"
            >
              <p className="flex items-center gap-2 text-xs font-black text-forest/60"><Bot className="size-4" /> AI HINTS</p>
              <p className="mt-1 text-xl font-black text-forest">{dashboard.aiHints ? "ON for class" : "OFF for class"}</p>
            </button>
          </div>

          {/* Class announcement — kids see it on their next roster poll */}
          <div className="mt-5 rounded-3xl bg-white p-5 shadow-sm">
            <p className="flex items-center gap-2 text-xs font-black text-forest/60"><Megaphone className="size-4" /> CLASS ANNOUNCEMENT</p>
            {dashboard.announce ? (
              <p className="mt-2 text-sm font-bold text-forest" data-testid="current-announce">
                📣 {dashboard.announce.text}
                <span className="ml-2 text-xs font-bold text-forest/45">
                  {new Date(dashboard.announce.at).toLocaleString()}
                </span>
              </p>
            ) : (
              <p className="mt-2 text-xs font-bold text-forest/45">No message is showing for this class.</p>
            )}
            <div className="mt-3 flex gap-2">
              <input
                type="text"
                value={announceDraft}
                onChange={(e) => setAnnounceDraft(e.target.value)}
                placeholder="e.g. everyone open mission 5"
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
                Broadcast
              </button>
              {dashboard.announce && (
                <button
                  type="button"
                  disabled={announcing}
                  onClick={() => handleAnnounce("")}
                  className="rounded-xl border border-forest/15 px-4 py-2 text-xs font-black text-forest"
                  data-testid="announce-clear"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Class goal — everyone finishes the same mission */}
          <div className="mt-5 rounded-3xl bg-white p-5 shadow-sm">
            <p className="flex items-center gap-2 text-xs font-black text-forest/60"><Target className="size-4" /> CLASS GOAL</p>
            {dashboard.goal ? (
              <div className="mt-3" data-testid="current-goal">
                <div className="flex items-center justify-between text-sm font-bold text-forest">
                  <span>🎯 Everyone finish <span className="font-black">“{dashboard.goal.title}”</span> ({dashboard.goal.missionId})</span>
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
              <p className="mt-2 text-xs font-bold text-forest/45">No class goal set. Pick the mission everyone should finish.</p>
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
                    Mission {n} — {m.title} · {missionTier(Number(n))}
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
                Set goal
              </button>
              {dashboard.goal && (
                <button
                  type="button"
                  disabled={savingGoal}
                  onClick={() => handleSetGoal("")}
                  className="rounded-xl border border-forest/15 px-4 py-2 text-xs font-black text-forest"
                  data-testid="goal-clear"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Lesson plans */}
          <h2 className="mt-8 flex items-center gap-2 text-lg font-black text-forest">
            <BookOpen className="size-5" /> Lesson plans <span className="text-sm font-bold text-forest/50">(first six sessions)</span>
            <Link
              to="/teach/print"
              className="ml-auto flex items-center gap-1.5 rounded-full bg-forest/8 px-3.5 py-1.5 text-xs font-black text-forest hover:bg-forest/15"
              data-testid="open-print-handout"
            >
              <Printer className="size-3.5" /> Print handouts
            </Link>
            {activeCode && (
              <Link
                to={`/teach/print?certs=${activeCode}`}
                className="flex items-center gap-1.5 rounded-full bg-butter/50 px-3.5 py-1.5 text-xs font-black text-forest hover:bg-butter/70"
                data-testid="open-print-certs"
              >
                <Trophy className="size-3.5" /> Certificates
              </Link>
            )}
            {activeCode && (
              <Link
                to={`/teach/print?report=${activeCode}`}
                className="flex items-center gap-1.5 rounded-full bg-mint/30 px-3.5 py-1.5 text-xs font-black text-forest hover:bg-mint/50"
                data-testid="open-print-report"
              >
                <ClipboardList className="size-3.5" /> Class report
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
                    <p className="truncate font-black text-forest">{lesson.title}</p>
                    <p className="text-xs font-bold text-forest/50">{lesson.duration} · {lesson.concept} · {lesson.missions}</p>
                  </div>
                  <ChevronDown className={`size-5 shrink-0 text-forest/40 transition-transform ${openLesson === lesson.id ? "rotate-180" : ""}`} />
                </button>
                {openLesson === lesson.id && (
                  <div className="border-t border-forest/8 px-5 pb-5 pt-4">
                    <p className="text-sm font-bold text-forest/80">{lesson.objective}</p>
                    <ol className="mt-3 space-y-2">
                      {lesson.flow.map((step, j) => (
                        <li key={j} className="flex items-start gap-2.5 text-sm font-semibold text-forest/70">
                          <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-mint/40 text-[10px] font-black text-forest">
                            {j + 1}
                          </span>
                          {step}
                        </li>
                      ))}
                    </ol>
                    <p className="mt-4 rounded-2xl bg-butter/20 px-4 py-2.5 text-xs font-bold text-forest/80">
                      💡 {lesson.boardNote}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Roster */}
          <h2 className="mt-8 flex items-center gap-2 text-lg font-black text-forest">
            <Users className="size-5" /> Explorers <span className="text-sm font-bold text-forest/50">(auto-refreshes every 5s)</span>
          </h2>
          {dashboard.members.length === 0 ? (
            <>
              {/* Pilot quick-start — the first five minutes */}
              <div className="mt-4 rounded-[28px] border-2 border-mint-dark/25 bg-mint/15 p-6 shadow-sm" data-testid="pilot-quickstart">
                <p className="flex items-center gap-2 text-xs font-black text-forest/60"><Sparkles className="size-4" /> FIRST-SESSION CHECKLIST</p>
                <ol className="mt-3 space-y-2.5">
                  {[
                    "Share the join link or write the class code on the board — kids open it, pick 3 icons, done.",
                    "Open Lesson 1 below and walk the room — the on-screen step guides do the Blockly demo.",
                    "Set a class goal (mission 1 or 2) so kids see a shared target on their screens.",
                    "Stuck kid? They tap Run and watch the step guide — passcode resets are under each explorer's card.",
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
                <p className="mt-3 text-sm font-bold text-forest/70">No explorers yet — share the class code and watch them roll in.</p>
              </div>
            </>
          ) : (
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3" data-testid="roster-grid">
              {dashboard.members.map((m) => (
                <div key={m.roomSlug} className="rounded-3xl bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-3xl">{avatarEmoji(m.avatar)}</span>
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-black ${m.online ? "bg-mint/50 text-forest" : "bg-forest/5 text-forest/40"}`}>
                      <span className={`size-2 rounded-full ${m.online ? "bg-emerald-500" : "bg-forest/20"}`} />
                      {m.online ? "IN THE PLAZA" : "OFFLINE"}
                    </span>
                  </div>
                  <p className="mt-3 font-black text-forest">{m.displayName}</p>
                  <p className="font-mono text-[11px] text-forest/50">{m.roomSlug} · active {relativeTime(m.lastActive)}</p>
                  <div className="mt-3 flex items-center gap-4 text-xs font-black text-forest">
                    <span className="flex items-center gap-1"><Star className="size-3.5 text-butter" /> {m.stars}</span>
                    <span className="flex items-center gap-1"><Trophy className="size-3.5 text-berry" /> {m.missionsCompleted} missions</span>
                    <span className="flex items-center gap-1"><FolderOpen className="size-3.5 text-forest/50" /> {m.projectCount}</span>
                  </div>
                  <p className="mt-1.5 text-[10px] font-black uppercase tracking-wider text-forest/45">
                    {m.msimboDone === 0 ? "Not started" : `${missionTier(`msimbo-${m.msimboDone}`)} zone`}
                  </p>
                  {newPasses[m.roomSlug] ? (
                    <div className="mt-3 rounded-2xl bg-butter/30 px-3 py-2.5" data-testid={`new-pass-${m.roomSlug}`}>
                      <p className="text-[10px] font-black uppercase text-forest/60">New pass — tell {m.displayName}</p>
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
                      <KeyRound className="size-3" /> {resetting === m.roomSlug ? "Resetting…" : "New pass"}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Gallery */}
          <h2 className="mt-8 flex items-center gap-2 text-lg font-black text-forest">
            <FolderOpen className="size-5" /> Project gallery
          </h2>
          {dashboard.gallery.length === 0 ? (
            <div className="mt-4 rounded-[28px] bg-white p-10 text-center shadow-sm">
              <p className="text-4xl">🎨</p>
              <p className="mt-3 text-sm font-bold text-forest/70">Nothing built yet — projects appear here the moment kids save them.</p>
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
                  <p className="mt-1 font-mono text-[11px] text-forest/50">{g.roomSlug} · {relativeTime(g.updatedAt)}</p>
                </a>
              ))}
            </div>
          )}
        </>
      )}

      {/* Create / restore */}
      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        <div className="rounded-[28px] bg-white p-6 shadow-sm">
          <h2 className="flex items-center gap-2 text-lg font-black text-forest"><School className="size-5" /> New class</h2>
          <p className="mt-1 text-sm font-semibold text-forest/60">One code per class — e.g. "Grade 5 · Term 1".</p>
          <div className="mt-4 flex gap-2">
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && void handleCreate()}
              placeholder="Class name"
              className="min-w-0 flex-1 rounded-2xl border-2 border-forest/15 bg-cream/60 px-4 py-2.5 text-sm font-bold text-forest outline-none focus:border-berry"
              data-testid="new-class-name"
            />
            <button
              onClick={() => void handleCreate()}
              disabled={loading || !newName.trim()}
              className="rounded-2xl bg-forest px-5 py-2.5 text-sm font-black text-cream transition hover:bg-forest/90 disabled:opacity-50"
              data-testid="create-class-btn"
            >
              Create
            </button>
          </div>
        </div>
        <div className="rounded-[28px] bg-white p-6 shadow-sm">
          <h2 className="flex items-center gap-2 text-lg font-black text-forest"><KeyRound className="size-5" /> Open a class on this device</h2>
          <p className="mt-1 text-sm font-semibold text-forest/60">Paste the code:key pair you saved when you created the class.</p>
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
              Open
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
