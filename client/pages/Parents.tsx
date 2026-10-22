import {
  Activity,
  ArrowRight,
  Bell,
  Check,
  ChevronRight,
  Clock3,
  Copy,
  Download,
  Eye,
  FileText,
  Flame,
  HeartHandshake,
  KeyRound,
  Lock,
  LockOpen,
  Mail,
  RefreshCw,
  Settings2,
  Share2,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { ParentFeedResponse } from "@shared/api";
import { PASSCODE_ICONS } from "@shared/lib/icons";
import {
  ActiveRoomState,
  getActiveRoom,
  logoutRoom,
} from "@/lib/roomSession";
import { PasscodeModal } from "@/components/PasscodeModal";
import {
  isSoundMuted,
  playBoing,
  playPop,
  playSnap,
  playVictory,
  setSoundMuted,
} from "@/lib/soundFx";

function generateMathChallenge() {
  const isMult = Math.random() > 0.35;
  if (isMult) {
    const num1 = Math.floor(6 + Math.random() * 8); // 6 to 13
    const num2 = Math.floor(3 + Math.random() * 7); // 3 to 9
    return { num1, num2, op: "×", answer: num1 * num2 };
  } else {
    const num1 = Math.floor(24 + Math.random() * 45); // 24 to 68
    const num2 = Math.floor(17 + Math.random() * 32); // 17 to 48
    return { num1, num2, op: "+", answer: num1 + num2 };
  }
}

function CodeIcon({ className }: { className?: string }) {
  return <span className={`font-mono text-sm font-black ${className ?? ""}`}>{"</>"}</span>;
}

export default function Parents() {
  // Adult Gate State (Dynamic Arithmetic Challenge)
  const [isUnlocked, setIsUnlocked] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return sessionStorage.getItem("littleminds_parent_gate_unlocked") === "true";
  });
  const [challenge, setChallenge] = useState(generateMathChallenge);
  const [gateInput, setGateInput] = useState("");
  const [gateError, setGateError] = useState<string | null>(null);

  // Active Kid Room & Feed Data State
  const [activeRoom, setActiveRoom] = useState<ActiveRoomState | null>(() => getActiveRoom());
  const [isPasscodeModalOpen, setIsPasscodeModalOpen] = useState(false);
  const [feedData, setFeedData] = useState<ParentFeedResponse | null>(null);
  const [loadingFeed, setLoadingFeed] = useState(false);
  const [copiedShareId, setCopiedShareId] = useState<string | null>(null);

  // UI Tabs & Controls State
  const [activeTab, setActiveTab] = useState<"overview" | "activity" | "creations" | "settings">("overview");
  const [soundEnabled, setSoundEnabled] = useState(!isSoundMuted());
  const [swahiliAudio, setSwahiliAudio] = useState(true);
  const [digestEmail, setDigestEmail] = useState(true);

  // Refresh math challenge
  const nextChallenge = () => {
    playSnap();
    setChallenge(generateMathChallenge());
    setGateInput("");
    setGateError(null);
  };

  // Verify adult challenge
  const handleVerifyGate = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseInt(gateInput.trim(), 10);
    if (parsed === challenge.answer) {
      playVictory();
      setIsUnlocked(true);
      sessionStorage.setItem("littleminds_parent_gate_unlocked", "true");
      setGateError(null);
    } else {
      playBoing();
      setGateError("Oops, not quite! Try this new one.");
      nextChallenge();
    }
  };

  const handleLockGate = () => {
    playSnap();
    setIsUnlocked(false);
    sessionStorage.removeItem("littleminds_parent_gate_unlocked");
    nextChallenge();
  };

  // Fetch Parent Feed from server
  const fetchFeed = async (room: ActiveRoomState) => {
    setLoadingFeed(true);
    try {
      const res = await fetch("/api/parent/feed", {
        headers: { Authorization: `Bearer ${room.token}` },
      });
      if (res.ok) {
        const data: ParentFeedResponse = await res.json();
        setFeedData(data);
      }
    } catch {
      // Graceful fallback to demo or cached
    } finally {
      setLoadingFeed(false);
    }
  };

  useEffect(() => {
    if (activeRoom && isUnlocked) {
      fetchFeed(activeRoom);
    }
  }, [activeRoom, isUnlocked]);

  const handleRoomSuccess = (room: ActiveRoomState) => {
    setActiveRoom(room);
    fetchFeed(room);
  };

  const handleDisconnectRoom = () => {
    logoutRoom();
    setActiveRoom(null);
    setFeedData(null);
  };

  const handleCopyShareLink = (shareUrl?: string, id?: string) => {
    if (!shareUrl) return;
    const full = `${window.location.origin}${shareUrl}`;
    navigator.clipboard?.writeText(full);
    playPop();
    if (id) {
      setCopiedShareId(id);
      setTimeout(() => setCopiedShareId(null), 3000);
    }
  };

  const handleGenerateShare = async (projectId: string) => {
    if (!activeRoom) return;
    playPop();
    try {
      const res = await fetch(`/api/projects/${projectId}/share`, {
        method: "POST",
        headers: { Authorization: `Bearer ${activeRoom.token}` },
      });
      if (res.ok) {
        await fetchFeed(activeRoom);
      }
    } catch {}
  };

  const handleDownloadReport = () => {
    playVictory();
    const roomName = feedData?.roomSlug || activeRoom?.roomSlug || "LittleMinds Learner";
    const avatar = feedData?.kidAvatar || activeRoom?.avatar || "Tiger";
    const missions = feedData?.totalMissionsCompleted ?? activeRoom?.completedMissions.length ?? 0;
    const stars = feedData?.totalStars ?? activeRoom?.stars ?? 0;
    const concepts = feedData?.conceptsMastered || ["Sequencing"];

    const text = [
      "===========================================================",
      "               LITTLEMINDS MILESTONE CERTIFICATE           ",
      "===========================================================",
      "",
      `Learner Room:  ${roomName}`,
      `Kid Avatar:    ${avatar}`,
      `Missions Done: ${missions}`,
      `Stars Earned:  ${stars} ⭐`,
      `Date Issued:   ${new Date().toLocaleDateString()}`,
      "",
      "CONCEPTS MASTERED:",
      ...concepts.map((c) => `  ✓ ${c}`),
      "",
      "DINNER TALKING POINT:",
      `  "${feedData?.dinnerTalkingPoint || "Ask your kid what their favorite project was today!"}"`,
      "",
      "Zero personal data was collected. Verified by LittleMinds.",
      "===========================================================",
    ].join("\n");

    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `littleminds-${roomName}-milestone.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Find kid avatar icon emoji if known
  const kidIconObj = PASSCODE_ICONS.find((i) => i.id === (feedData?.kidAvatar || activeRoom?.avatar));
  const kidAvatarEmoji = kidIconObj ? kidIconObj.emoji : "🐯";

  // ----------------------------------------------------
  // GROWN-UP VERIFICATION GATE (Kid-Proof Arithmetic Lock)
  // ----------------------------------------------------
  if (!isUnlocked) {
    return (
      <div className="flex min-h-[82vh] items-center justify-center bg-[#F7F6EE] px-4 py-12 sm:px-6">
        <div className="w-full max-w-md rounded-[32px] border-4 border-forest bg-[#FFFDF7] p-7 shadow-2xl sm:p-9">
          <div className="text-center">
            <span className="inline-grid size-16 place-items-center rounded-2xl bg-forest text-cream shadow-md">
              <Lock className="size-8 text-butter" />
            </span>
            <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-butter/40 px-3 py-1 text-xs font-black text-forest">
              <ShieldCheck className="size-4 text-forest" /> Grown-ups Only · Eneo la Wazazi
            </div>
            <h1 className="mt-3 text-2xl font-black tracking-[-0.05em] text-forest sm:text-3xl">
              Adult Verification
            </h1>
            <p className="mt-2 text-xs font-semibold leading-relaxed text-forest/65 sm:text-sm">
              To keep little minds safe and protect your child’s learning room, please solve this quick puzzle:
            </p>
          </div>

          <form onSubmit={handleVerifyGate} className="mt-6 space-y-4">
            <div className="rounded-2xl border-2 border-forest/15 bg-cream/70 p-4 text-center">
              <p className="text-xs font-black uppercase tracking-wider text-berry">Math Challenge</p>
              <div className="mt-2 flex items-center justify-center gap-3 text-3xl font-black text-forest">
                <span className="rounded-xl bg-forest/5 px-3 py-1 font-mono">{challenge.num1}</span>
                <span className="text-berry">{challenge.op}</span>
                <span className="rounded-xl bg-forest/5 px-3 py-1 font-mono">{challenge.num2}</span>
                <span className="text-forest/40">=</span>
                <span className="text-forest">?</span>
              </div>
            </div>

            {gateError && (
              <p className="rounded-xl bg-coral/15 px-3 py-2 text-center text-xs font-black text-coral">
                {gateError}
              </p>
            )}

            <div>
              <label htmlFor="gate-answer" className="block text-xs font-black uppercase tracking-wider text-forest/70">
                Your Answer
              </label>
              <input
                id="gate-answer"
                type="number"
                autoFocus
                value={gateInput}
                onChange={(e) => setGateInput(e.target.value)}
                placeholder="Enter result..."
                className="mt-1 w-full rounded-xl border-2 border-forest/20 bg-white px-4 py-3 text-center text-xl font-black text-forest placeholder:text-forest/30 focus:border-forest focus:outline-none"
              />
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={nextChallenge}
                className="inline-flex h-12 items-center justify-center rounded-xl border-2 border-forest/20 px-3 text-forest transition-colors hover:bg-forest/5"
                title="Try another challenge"
              >
                <RefreshCw className="size-4" />
              </button>
              <button
                type="submit"
                className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-forest text-sm font-black text-cream shadow-[0_4px_0_#0c241e] transition-transform hover:-translate-y-0.5"
              >
                <LockOpen className="size-4 text-mint" /> Unlock Grown-up Corner
              </button>
            </div>
          </form>

          <div className="mt-6 border-t border-forest/10 pt-4 text-center">
            <Link
              to="/msimbo"
              className="inline-flex items-center gap-1.5 text-xs font-black text-berry transition-colors hover:underline"
            >
              ← Back to Kid Playground
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ----------------------------------------------------
  // UNLOCKED GROWN-UP DASHBOARD
  // ----------------------------------------------------
  const displayTitle = activeRoom
    ? `${kidAvatarEmoji} ${activeRoom.roomSlug}`
    : "Riley’s Creative Journey";

  const totalMissions =
    feedData?.totalMissionsCompleted ?? (activeRoom ? activeRoom.completedMissions.length : 4);
  const totalStars =
    feedData?.totalStars ?? (activeRoom ? activeRoom.stars : 86);
  const concepts = feedData?.conceptsMastered ?? ["Sequencing", "Loops", "Variables & State"];
  const creations = feedData?.recentCreations ?? [
    { id: "demo-1", title: "Meet the Code Crew", date: "Today" },
    { id: "demo-2", title: "Pet Parade Loop Blueprint", date: "Yesterday" },
  ];

  return (
    <div className="bg-[#F7F6EE] px-4 py-7 sm:px-6 lg:px-8 lg:py-10">
      <div className="mx-auto max-w-[1240px]">
        {/* Top Header */}
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center gap-2">
              <p className="text-xs font-black uppercase tracking-[0.15em] text-berry">Grown-up corner</p>
              <span className="inline-flex items-center gap-1 rounded-full bg-mint/40 px-2 py-0.5 text-[10px] font-black text-forest">
                <ShieldCheck className="size-3 text-forest" /> Zero PII · Kid Safe
              </span>
            </div>
            <h1 className="mt-2 text-3xl font-black tracking-[-0.06em] text-forest sm:text-4xl">
              {displayTitle}
            </h1>
            <p className="mt-2 max-w-xl text-sm font-semibold leading-6 text-forest/60 sm:text-base">
              See the moments that matter and support your child's curiosity without hovering over every click.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {activeRoom ? (
              <>
                <span className="inline-flex items-center gap-2 rounded-full bg-mint px-3 py-2 text-xs font-black text-forest">
                  <span className="size-2 rounded-full bg-forest" />
                  Room Active
                </span>
                <button
                  type="button"
                  onClick={handleDisconnectRoom}
                  className="inline-flex h-11 items-center gap-2 rounded-xl border-2 border-forest/20 bg-cream px-3 text-xs font-black text-forest transition-colors hover:bg-forest/5"
                >
                  Switch Room
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setIsPasscodeModalOpen(true)}
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-forest px-4 text-sm font-black text-cream shadow-[0_4px_0_#0c241e] transition-transform hover:-translate-y-0.5"
              >
                <KeyRound className="size-4 text-butter" /> Connect Kid Room
              </button>
            )}

            <button
              type="button"
              onClick={handleLockGate}
              className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-forest/15 bg-white px-3 text-xs font-black text-forest/70 transition-colors hover:bg-forest/5 hover:text-forest"
              title="Lock dashboard"
            >
              <Lock className="size-3.5" /> Lock Gate
            </button>
          </div>
        </div>

        {/* Dinner Talking Point Hero Card */}
        <div className="mt-6 rounded-3xl border-2 border-berry/20 bg-[#FFF7EE] p-5 shadow-card sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-berry text-cream shadow-sm">
                <Trophy className="size-6 text-butter" />
              </span>
              <div>
                <p className="text-xs font-black uppercase tracking-[0.12em] text-berry">Tonight's Dinner Talking Point</p>
                <h3 className="mt-1 text-base font-black text-forest sm:text-lg">
                  "{feedData?.dinnerTalkingPoint || "Ask your kid which 3 secret icons they picked for their creative room and what Nova learned to do!"}"
                </h3>
                <p className="mt-1 text-xs font-semibold text-forest/60">
                  Great conversations spark deeper learning than checking grades or scores.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleDownloadReport}
              className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-forest px-4 text-xs font-black text-cream shadow-[0_3px_0_#0c241e] transition-transform hover:-translate-y-0.5"
            >
              <Download className="size-4 text-mint" /> Download Milestone
            </button>
          </div>
        </div>

        {/* Milestone Stats Grid */}
        <div className="mt-7 grid gap-4 md:grid-cols-3">
          <div className="rounded-[24px] bg-forest p-5 text-cream shadow-card md:col-span-2">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.12em] text-cream/55">Progress Snapshot</p>
                <p className="mt-2 text-3xl font-black tracking-[-0.06em]">
                  {totalMissions} Missions Cleared · {totalStars} Stars ⭐
                </p>
                <p className="mt-2 text-sm font-semibold text-cream/70">
                  Active room: <span className="font-mono text-butter">{activeRoom?.roomSlug || "sample-mode"}</span>
                </p>
              </div>
              <span className="grid size-12 place-items-center rounded-2xl bg-butter text-forest">
                <Sparkles className="size-6" />
              </span>
            </div>

            {/* Concepts Mastered Badge Row */}
            <div className="mt-5">
              <p className="text-xs font-black uppercase tracking-wider text-cream/45">Concepts Mastered:</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {concepts.map((concept) => (
                  <span
                    key={concept}
                    className="inline-flex items-center gap-1.5 rounded-full bg-mint/20 px-3 py-1 text-xs font-black text-mint"
                  >
                    <Check className="size-3.5 stroke-[3]" /> {concept}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-[24px] border border-forest/8 bg-cream p-5 shadow-card">
            <div className="flex items-center justify-between">
              <p className="text-xs font-black uppercase tracking-[0.12em] text-forest/50">Kid Studio</p>
              <CodeIcon className="text-berry" />
            </div>
            <h2 className="mt-3 text-xl font-black tracking-[-0.04em] text-forest">Msimbo Arusha</h2>
            <p className="mt-1 text-sm font-semibold text-forest/55">
              Bilingual Blockly Coding Playground
            </p>
            <div className="mt-5 h-2 rounded-full bg-forest/8">
              <div
                className="h-full rounded-full bg-berry transition-all duration-500"
                style={{ width: `${Math.min(100, Math.max(15, totalMissions * 25))}%` }}
              />
            </div>
            <Link
              to="/msimbo"
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-black text-berry hover:underline"
            >
              Open Kid Playground <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>

        {/* Tab Navigation & Content */}
        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <main className="rounded-[26px] border border-forest/8 bg-cream shadow-card">
            <div className="flex flex-wrap gap-1 border-b border-forest/8 p-3">
              {[
                { id: "overview", label: "Overview", icon: Eye },
                { id: "creations", label: "Kid Creations", icon: Share2 },
                { id: "settings", label: "Parent Controls", icon: Settings2 },
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      playSnap();
                      setActiveTab(tab.id as typeof activeTab);
                    }}
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-black transition-colors ${
                      activeTab === tab.id
                        ? "bg-forest text-cream"
                        : "text-forest/50 hover:bg-forest/5 hover:text-forest"
                    }`}
                  >
                    <Icon className="size-4" /> {tab.label}
                  </button>
                );
              })}
            </div>

            {/* TAB: OVERVIEW */}
            {activeTab === "overview" && (
              <div className="p-5 sm:p-7">
                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-xs font-black uppercase tracking-[0.12em] text-berry">Milestone highlights</p>
                    <h2 className="mt-1 text-xl font-black tracking-[-0.04em] text-forest">Recent Achievements</h2>
                  </div>
                  <Link to="/msimbo" className="hidden items-center gap-1 text-xs font-black text-berry sm:inline-flex">
                    Open studio <ChevronRight className="size-4" />
                  </Link>
                </div>

                <div className="mt-5 divide-y divide-forest/8">
                  {creations.map((item) => (
                    <div key={item.id} className="flex items-center justify-between py-4 first:pt-0">
                      <div className="flex items-center gap-3">
                        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-mint text-forest font-bold">
                          ✨
                        </span>
                        <div>
                          <p className="text-sm font-black text-forest">{item.title}</p>
                          <p className="text-xs font-bold text-forest/45">{item.date} · Saved in Room</p>
                        </div>
                      </div>
                      <span className="rounded-full bg-mint/50 px-2.5 py-1 text-[10px] font-black text-forest">
                        Completed
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-6 rounded-2xl bg-lilac/60 p-4">
                  <div className="flex gap-3">
                    <Trophy className="size-5 shrink-0 text-berry" />
                    <div>
                      <p className="text-sm font-black text-forest">Growth Mindset Tip</p>
                      <p className="mt-1 text-xs font-bold leading-5 text-forest/60">
                        When Riley gets stuck or an error occurs, praise their curiosity and resilience! Computer bugs are normal steps in solving creative puzzles.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB: KID CREATIONS & SHARING */}
            {activeTab === "creations" && (
              <div className="p-5 sm:p-7">
                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-xs font-black uppercase tracking-[0.12em] text-berry">Saved Work</p>
                    <h2 className="mt-1 text-xl font-black tracking-[-0.04em] text-forest">Kid Creations & Share Links</h2>
                  </div>
                </div>

                <p className="mt-2 text-xs font-semibold leading-relaxed text-forest/60">
                  Read-only links allow you and trusted family to see your child’s live creations without giving access to their private room.
                </p>

                <div className="mt-5 space-y-3">
                  {creations.map((item) => {
                    const isCopied = copiedShareId === item.id;
                    return (
                      <div
                        key={item.id}
                        className="flex flex-col gap-3 rounded-2xl border border-forest/10 bg-[#FBFAF3] p-4 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div>
                          <p className="text-sm font-black text-forest">{item.title}</p>
                          <p className="mt-0.5 text-xs font-bold text-forest/40">{item.date}</p>
                        </div>

                        <div className="flex items-center gap-2">
                          {item.shareUrl ? (
                            <>
                              <button
                                type="button"
                                onClick={() => handleCopyShareLink(item.shareUrl, item.id)}
                                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-forest/15 bg-white px-3 text-xs font-black text-forest transition-colors hover:bg-forest/5"
                              >
                                {isCopied ? <Check className="size-3.5 text-mint-dark" /> : <Copy className="size-3.5" />}
                                {isCopied ? "Copied! ✨" : "Copy Link"}
                              </button>
                              <Link
                                to={item.shareUrl}
                                target="_blank"
                                className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-forest px-3 text-xs font-black text-cream transition-transform hover:-translate-y-0.5"
                              >
                                <Eye className="size-3.5 text-mint" /> View
                              </Link>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleGenerateShare(item.id)}
                              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-berry px-3 text-xs font-black text-cream transition-transform hover:-translate-y-0.5"
                            >
                              <Share2 className="size-3.5" /> Enable Share Link
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB: PARENT CONTROLS */}
            {activeTab === "settings" && (
              <div className="p-5 sm:p-7">
                <p className="text-xs font-black uppercase tracking-[0.12em] text-berry">Preferences</p>
                <h2 className="mt-1 text-xl font-black tracking-[-0.04em] text-forest">Parent Controls & Sound</h2>
                <p className="mt-2 max-w-lg text-sm font-semibold leading-6 text-forest/55">
                  Tune the learning environment for what works best in your household.
                </p>

                <div className="mt-5 space-y-3">
                  {/* Sound FX Toggle */}
                  <button
                    type="button"
                    onClick={() => {
                      const next = !soundEnabled;
                      setSoundEnabled(next);
                      setSoundMuted(!next);
                      if (next) playVictory();
                    }}
                    className={`flex w-full items-center gap-3 rounded-2xl border p-4 text-left transition-colors ${
                      soundEnabled ? "border-mint-dark/15 bg-mint/25" : "border-forest/8 bg-[#FBFAF3]"
                    }`}
                  >
                    <span className={`grid size-10 place-items-center rounded-xl ${soundEnabled ? "bg-mint text-forest" : "bg-forest/7 text-forest/40"}`}>
                      {soundEnabled ? <Volume2 className="size-5" /> : <VolumeX className="size-5" />}
                    </span>
                    <span className="flex-1">
                      <span className="block text-sm font-black text-forest">Tactile Audio Sound FX</span>
                      <span className="mt-1 block text-xs font-bold text-forest/45">
                        Playful web-synthesized chimes on block snaps, victory chimes, and errors
                      </span>
                    </span>
                    <span className={`grid size-6 place-items-center rounded-full ${soundEnabled ? "bg-mint-dark text-white" : "border border-forest/15"}`}>
                      {soundEnabled && <Check className="size-3.5 stroke-[3]" />}
                    </span>
                  </button>

                  {/* Swahili Audio Assistance */}
                  <button
                    type="button"
                    onClick={() => {
                      playSnap();
                      setSwahiliAudio(!swahiliAudio);
                    }}
                    className={`flex w-full items-center gap-3 rounded-2xl border p-4 text-left transition-colors ${
                      swahiliAudio ? "border-mint-dark/15 bg-mint/25" : "border-forest/8 bg-[#FBFAF3]"
                    }`}
                  >
                    <span className={`grid size-10 place-items-center rounded-xl ${swahiliAudio ? "bg-mint text-forest" : "bg-forest/7 text-forest/40"}`}>
                      <HeartHandshake className="size-5" />
                    </span>
                    <span className="flex-1">
                      <span className="block text-sm font-black text-forest">Bilingual Swahili Read-Aloud</span>
                      <span className="mt-1 block text-xs font-bold text-forest/45">
                        Reads mission stories aloud using gentle native speech synthesis
                      </span>
                    </span>
                    <span className={`grid size-6 place-items-center rounded-full ${swahiliAudio ? "bg-mint-dark text-white" : "border border-forest/15"}`}>
                      {swahiliAudio && <Check className="size-3.5 stroke-[3]" />}
                    </span>
                  </button>

                  {/* Weekly Digest Email */}
                  <button
                    type="button"
                    onClick={() => {
                      playSnap();
                      setDigestEmail(!digestEmail);
                    }}
                    className={`flex w-full items-center gap-3 rounded-2xl border p-4 text-left transition-colors ${
                      digestEmail ? "border-mint-dark/15 bg-mint/25" : "border-forest/8 bg-[#FBFAF3]"
                    }`}
                  >
                    <span className={`grid size-10 place-items-center rounded-xl ${digestEmail ? "bg-mint text-forest" : "bg-forest/7 text-forest/40"}`}>
                      <Mail className="size-5" />
                    </span>
                    <span className="flex-1">
                      <span className="block text-sm font-black text-forest">Sunday Gentle Progress Digest</span>
                      <span className="mt-1 block text-xs font-bold text-forest/45">
                        A peaceful once-a-week summary with a curated discussion starter
                      </span>
                    </span>
                    <span className={`grid size-6 place-items-center rounded-full ${digestEmail ? "bg-mint-dark text-white" : "border border-forest/15"}`}>
                      {digestEmail && <Check className="size-3.5 stroke-[3]" />}
                    </span>
                  </button>
                </div>
              </div>
            )}
          </main>

          {/* Privacy & Trust Sidebar */}
          <aside className="rounded-[26px] border border-forest/8 bg-cream p-5 shadow-card">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-mint text-forest">
                <Lock className="size-5" />
              </span>
              <div>
                <p className="text-sm font-black text-forest">Zero-PII Privacy</p>
                <p className="text-xs font-bold text-forest/45">Built for kid safety</p>
              </div>
            </div>

            <p className="mt-5 text-sm font-semibold leading-6 text-forest/60">
              LittleMinds gives grown-ups peace of mind without turning learning into surveillance.
            </p>

            <div className="mt-5 space-y-3 text-xs font-bold text-forest/55">
              <p className="flex gap-2">
                <Check className="size-4 shrink-0 text-mint-dark stroke-[3]" /> No email, name, or phone numbers stored
              </p>
              <p className="flex gap-2">
                <Check className="size-4 shrink-0 text-mint-dark stroke-[3]" /> 3-Icon Passcode instead of passwords
              </p>
              <p className="flex gap-2">
                <Check className="size-4 shrink-0 text-mint-dark stroke-[3]" /> No camera or microphone tracking
              </p>
              <p className="flex gap-2">
                <Clock3 className="size-4 shrink-0 text-berry" /> Weekly summaries, not invasive tracking
              </p>
            </div>

            <div className="mt-7 rounded-2xl bg-[#FBFAF3] p-4">
              <p className="text-xs font-black uppercase tracking-[0.1em] text-berry">Grown-up Gate Note</p>
              <p className="mt-1 text-xs font-bold leading-5 text-forest/50">
                The Grown-up Corner is guarded by arithmetic challenges rather than adult accounts, so you never need to remember another password.
              </p>
            </div>
          </aside>
        </div>
      </div>

      {/* Passcode Modal for connecting kid room */}
      <PasscodeModal
        isOpen={isPasscodeModalOpen}
        onClose={() => setIsPasscodeModalOpen(false)}
        onSuccess={handleRoomSuccess}
      />
    </div>
  );
}
