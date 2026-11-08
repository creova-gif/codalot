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
  Gamepad2,
  Send,
  ExternalLink,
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
import { MilestoneCertificateModal } from "@/components/MilestoneCertificateModal";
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
  const [isCertModalOpen, setIsCertModalOpen] = useState(false);

  // UI Tabs & Controls State
  const [activeTab, setActiveTab] = useState<"overview" | "coplay" | "creations" | "settings">("overview");
  const [selectedMealCategory, setSelectedMealCategory] = useState<"dinner" | "bedtime" | "car-ride">("dinner");
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(!isSoundMuted());
  const [swahiliAudio, setSwahiliAudio] = useState(true);
  const [digestEmail, setDigestEmail] = useState(true);

  // Parent Cheer Stamp State
  const [cheerEmoji, setCheerEmoji] = useState("🌟");
  const [cheerMessage, setCheerMessage] = useState("Super proud of your coding today!");
  const [cheerAuthor, setCheerAuthor] = useState("Mom & Dad");
  const [isSendingCheer, setIsSendingCheer] = useState(false);
  const [cheerSentSuccess, setCheerSentSuccess] = useState(false);
  const [copiedGamepadLink, setCopiedGamepadLink] = useState(false);

  const targetRoomSlug = feedData?.roomSlug || activeRoom?.roomSlug || "guest-studio";

  const handleSendCheer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cheerMessage.trim()) return;
    setIsSendingCheer(true);
    try {
      const res = await fetch(`/api/room/${targetRoomSlug}/cheer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          emoji: cheerEmoji,
          label: "Parent Cheer",
          message: cheerMessage.trim(),
          senderName: cheerAuthor.trim() || "Mom & Dad",
        }),
      });
      if (res.ok) {
        playVictory();
        setCheerSentSuccess(true);
        setTimeout(() => setCheerSentSuccess(false), 4000);
      } else {
        playBoing();
      }
    } catch {
      playBoing();
    } finally {
      setIsSendingCheer(false);
    }
  };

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
    setIsCertModalOpen(true);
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

        {/* Interactive Mealtime Code Talk Cards */}
        <div className="mt-6 rounded-3xl border-2 border-berry/20 bg-[#FFF7EE] p-5 shadow-card sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-berry/15 pb-4">
            <div className="flex items-center gap-2">
              <span className="grid size-9 place-items-center rounded-xl bg-berry text-white">
                <Trophy className="size-5 text-butter" />
              </span>
              <div>
                <p className="text-xs font-black uppercase tracking-[0.12em] text-berry">Family Code Talk</p>
                <h3 className="text-sm font-black text-forest">Daily Mealtime & Bedtime Sparks</h3>
              </div>
            </div>

            {/* Category Selectors */}
            <div className="inline-flex rounded-xl bg-forest/8 p-1 text-xs font-black">
              <button
                type="button"
                onClick={() => {
                  playSnap();
                  setSelectedMealCategory("dinner");
                }}
                className={`rounded-lg px-3 py-1.5 transition-colors ${
                  selectedMealCategory === "dinner" ? "bg-white text-forest shadow-sm" : "text-forest/60 hover:text-forest"
                }`}
              >
                🥞 Dinner Talk
              </button>
              <button
                type="button"
                onClick={() => {
                  playSnap();
                  setSelectedMealCategory("bedtime");
                }}
                className={`rounded-lg px-3 py-1.5 transition-colors ${
                  selectedMealCategory === "bedtime" ? "bg-white text-forest shadow-sm" : "text-forest/60 hover:text-forest"
                }`}
              >
                🌙 Bedtime Clue
              </button>
              <button
                type="button"
                onClick={() => {
                  playSnap();
                  setSelectedMealCategory("car-ride");
                }}
                className={`rounded-lg px-3 py-1.5 transition-colors ${
                  selectedMealCategory === "car-ride" ? "bg-white text-forest shadow-sm" : "text-forest/60 hover:text-forest"
                }`}
              >
                🚦 Car Ride Wonder
              </button>
            </div>
          </div>

          {/* Active Card Content */}
          {(() => {
            const fallbackCards: Record<string, { title: string; prompt: string; realWorldParallel: string; concept: string }> = {
              dinner: {
                title: "The Pancake Loop 🥞",
                prompt: `Ask your kid: "If you had to write a repeat loop for making pancakes or brushing teeth, which steps repeat?"`,
                realWorldParallel: "Loops teach algorithmic efficiency—repeating actions without rewriting instructions every single time.",
                concept: "Loops & Sequencing",
              },
              bedtime: {
                title: "Nova's Bedtime Clue 🌙",
                prompt: `Ask your kid: "When Nova didn't move the way you expected, how did you find the clue to fix it?"`,
                realWorldParallel: "Debugging builds emotional resilience. An error isn't a failure—it's just a friendly clue.",
                concept: "Systematic Debugging",
              },
              "car-ride": {
                title: "Traffic Light Logic 🚦",
                prompt: `Ask your kid: "If traffic lights were made of code, what 'if/else' rule would decide when cars can cross?"`,
                realWorldParallel: "Conditionals help software (and drivers!) make safe choices when the environment changes.",
                concept: "Conditionals & Decisions",
              },
            };

            const card =
              feedData?.mealtimeCards?.find((c) => c.category === selectedMealCategory) ||
              fallbackCards[selectedMealCategory] ||
              fallbackCards.dinner;

            const handleCopyPrompt = () => {
              playPop();
              navigator.clipboard?.writeText(card.prompt);
              setCopiedPrompt(true);
              setTimeout(() => setCopiedPrompt(false), 2500);
            };

            return (
              <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="max-w-2xl">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-butter/60 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-forest">
                      {card.concept}
                    </span>
                    <span className="text-xs font-bold text-forest/40">No technical background needed</span>
                  </div>
                  <h4 className="mt-2 text-lg font-black text-forest">
                    "{card.prompt}"
                  </h4>
                  <p className="mt-2 text-xs font-semibold leading-relaxed text-forest/70">
                    💡 <strong className="text-forest">Real-World Parallel:</strong> {card.realWorldParallel}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyPrompt}
                    className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-forest/15 bg-white px-3.5 text-xs font-black text-forest transition-transform hover:-translate-y-0.5"
                  >
                    {copiedPrompt ? <Check className="size-4 text-mint-dark" /> : <Copy className="size-4 text-forest/50" />}
                    {copiedPrompt ? "Copied Prompt!" : "Copy Question"}
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadReport}
                    className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-forest px-4 text-xs font-black text-cream shadow-[0_3px_0_#0c241e] transition-transform hover:-translate-y-0.5"
                  >
                    <Download className="size-4 text-mint" /> Download Milestone
                  </button>
                </div>
              </div>
            );
          })()}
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
                { id: "coplay", label: "Family Game Night & Cheers", icon: HeartHandshake },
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

                {/* Family Game Night Spotlight Card on Overview */}
                <div className="mt-6 rounded-3xl border-2 border-forest/15 bg-gradient-to-r from-[#FFFDF7] to-mint/20 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="grid size-11 place-items-center rounded-2xl bg-forest text-mint">
                      <Gamepad2 className="size-6" />
                    </span>
                    <div>
                      <h3 className="text-sm font-black text-forest">Two-Player Game Night & Cheers</h3>
                      <p className="text-xs font-semibold text-forest/60">
                        Use your smartphone as a controller or beam encouragement stamps live!
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      playSnap();
                      setActiveTab("coplay");
                    }}
                    className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl bg-forest px-4 text-xs font-black text-cream shadow-sm hover:-translate-y-0.5 transition-transform"
                  >
                    Open Family Co-Play <ChevronRight className="size-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* TAB: FAMILY GAME NIGHT & CHEER STAMPS */}
            {activeTab === "coplay" && (
              <div className="p-5 sm:p-7 space-y-6">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-black uppercase tracking-[0.12em] text-berry">Two-Player Co-Play</p>
                    <span className="rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black px-2 py-0.5">
                      Live Telemetry
                    </span>
                  </div>
                  <h2 className="mt-1 text-2xl font-black tracking-[-0.04em] text-forest">
                    Family Game Night & Cheer Stamps
                  </h2>
                  <p className="mt-1 text-xs font-semibold leading-relaxed text-forest/60 max-w-xl">
                    Join your child's coding adventures without touching their keyboard. Turn your smartphone into a game controller or beam encouraging cheer stamps directly onto their screen!
                  </p>
                </div>

                {/* 1. Phone Gamepad Remote Card */}
                <div className="rounded-3xl border-2 border-forest/15 bg-[#FFFDF7] p-5 sm:p-6 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-forest/10">
                    <div className="flex items-center gap-3">
                      <span className="grid size-12 place-items-center rounded-2xl bg-forest text-mint shadow-md">
                        <Gamepad2 className="size-6" />
                      </span>
                      <div>
                        <h3 className="text-base font-black text-forest">2-Player Family Phone Controller</h3>
                        <p className="text-xs font-bold text-forest/50">Zero app install · Mobile touch haptics</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/gamepad/${targetRoomSlug}`}
                        target="_blank"
                        className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-forest px-4 text-xs font-black text-cream shadow-[0_3px_0_#0c241e] hover:-translate-y-0.5 transition-transform"
                      >
                        <ExternalLink className="size-3.5 text-mint" /> Open Gamepad
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          playPop();
                          const fullUrl = `${window.location.origin}/gamepad/${targetRoomSlug}`;
                          navigator.clipboard?.writeText(fullUrl);
                          setCopiedGamepadLink(true);
                          setTimeout(() => setCopiedGamepadLink(false), 2500);
                        }}
                        className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-forest/20 bg-white px-3.5 text-xs font-black text-forest hover:bg-forest/5 transition-colors"
                      >
                        {copiedGamepadLink ? <Check className="size-3.5 text-mint-dark" /> : <Copy className="size-3.5 text-forest/50" />}
                        {copiedGamepadLink ? "Copied Link!" : "Copy Mobile Link"}
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-3 text-xs">
                    <div className="rounded-2xl bg-[#F7F6EE] p-3.5 border border-forest/8">
                      <p className="font-black text-forest">🕹️ Virtual D-Pad</p>
                      <p className="mt-1 font-semibold text-forest/60 text-[11px] leading-relaxed">
                        Steer Nova in four directions directly from your phone while your child builds loops.
                      </p>
                    </div>
                    <div className="rounded-2xl bg-[#F7F6EE] p-3.5 border border-forest/8">
                      <p className="font-black text-berry">🚀 Action Buttons</p>
                      <p className="mt-1 font-semibold text-forest/60 text-[11px] leading-relaxed">
                        Tap JUMP to leap over hurdles or TURBO to speed up mission playback up to 4x.
                      </p>
                    </div>
                    <div className="rounded-2xl bg-[#F7F6EE] p-3.5 border border-forest/8">
                      <p className="font-black text-mint-dark">⚡ Sub-10ms Polling</p>
                      <p className="mt-1 font-semibold text-forest/60 text-[11px] leading-relaxed">
                        Real-time tactile sync connected to room: <span className="font-mono text-forest font-bold">{targetRoomSlug}</span>.
                      </p>
                    </div>
                  </div>
                </div>

                {/* 2. Interactive Encouragement Cheer Stamp Maker */}
                <div className="rounded-3xl border-2 border-amber-400/40 bg-gradient-to-br from-[#FFFBEB] to-[#FEF3C7]/40 p-5 sm:p-6 shadow-sm">
                  <div className="flex items-center gap-3 pb-4 border-b border-amber-300/40">
                    <span className="grid size-12 place-items-center rounded-2xl bg-amber-400 text-forest shadow-md text-2xl">
                      💌
                    </span>
                    <div>
                      <h3 className="text-base font-black text-forest">Send Encouragement Cheer Stamp</h3>
                      <p className="text-xs font-bold text-amber-900/60">Pops up live on your child's screen with victory sound</p>
                    </div>
                  </div>

                  <form onSubmit={handleSendCheer} className="mt-4 space-y-4">
                    <div>
                      <label className="block text-xs font-black uppercase tracking-wider text-forest/70 mb-2">
                        1. Select Cheer Stamp Emoji
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {[
                          { emoji: "🌟", label: "Super Star!" },
                          { emoji: "🚀", label: "To the Moon!" },
                          { emoji: "💡", label: "Brilliant Loop!" },
                          { emoji: "🦁", label: "Simba Power!" },
                          { emoji: "🎯", label: "Bullseye!" },
                          { emoji: "❤️", label: "Proud of You!" },
                        ].map((item) => (
                          <button
                            key={item.emoji}
                            type="button"
                            onClick={() => {
                              playPop();
                              setCheerEmoji(item.emoji);
                            }}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black transition-all ${
                              cheerEmoji === item.emoji
                                ? "bg-forest text-cream shadow-md scale-105"
                                : "bg-white/80 text-forest/80 border border-amber-200 hover:bg-white"
                            }`}
                          >
                            <span className="text-base">{item.emoji}</span>
                            <span>{item.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3">
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-black uppercase tracking-wider text-forest/70 mb-1.5">
                          2. Short Cheering Message
                        </label>
                        <input
                          type="text"
                          value={cheerMessage}
                          onChange={(e) => setCheerMessage(e.target.value)}
                          placeholder="Write a sweet note..."
                          maxLength={60}
                          className="w-full rounded-xl border border-forest/20 bg-white px-3.5 py-2.5 text-xs font-bold text-forest outline-none focus:border-forest focus:ring-2 focus:ring-forest/10"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-black uppercase tracking-wider text-forest/70 mb-1.5">
                          3. Sender Name
                        </label>
                        <input
                          type="text"
                          value={cheerAuthor}
                          onChange={(e) => setCheerAuthor(e.target.value)}
                          placeholder="Mom, Dad, Grandma..."
                          maxLength={25}
                          className="w-full rounded-xl border border-forest/20 bg-white px-3.5 py-2.5 text-xs font-bold text-forest outline-none focus:border-forest focus:ring-2 focus:ring-forest/10"
                        />
                      </div>
                    </div>

                    {/* Live Preview Card */}
                    <div className="rounded-2xl border border-amber-300 bg-amber-100/60 p-3.5">
                      <p className="text-[10px] font-black uppercase tracking-wider text-amber-900/60 mb-1.5">
                        Live Preview on Kid's Screen:
                      </p>
                      <div className="inline-flex items-center gap-2.5 rounded-full bg-forest px-4 py-2 text-xs font-black text-cream shadow-sm">
                        <span className="text-lg">{cheerEmoji}</span>
                        <span>"{cheerMessage}"</span>
                        <span className="text-butter text-[11px]">— {cheerAuthor || "Family"}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <button
                        type="submit"
                        disabled={isSendingCheer || !cheerMessage.trim()}
                        className="inline-flex h-11 items-center gap-2 rounded-xl bg-forest px-5 text-xs font-black text-cream shadow-[0_3px_0_#0c241e] hover:-translate-y-0.5 active:translate-y-0 transition-transform disabled:opacity-50"
                      >
                        <Send className="size-3.5 text-mint" />
                        {isSendingCheer ? "Sending Cheer..." : "Send Cheer to Kid's Screen ✨"}
                      </button>

                      {cheerSentSuccess && (
                        <span className="inline-flex items-center gap-1.5 text-xs font-black text-forest bg-mint/50 px-3 py-1.5 rounded-full animate-in fade-in">
                          <Check className="size-3.5 text-forest stroke-[3]" /> Cheer sent! Watch your child's screen!
                        </span>
                      )}
                    </div>
                  </form>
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

      {/* Milestone Certificate Modal with QR Code */}
      <MilestoneCertificateModal
        isOpen={isCertModalOpen}
        onClose={() => setIsCertModalOpen(false)}
        roomSlug={feedData?.roomSlug || activeRoom?.roomSlug || "curious-explorer"}
        avatar={feedData?.kidAvatar || activeRoom?.avatar || "tiger"}
        missionsCompleted={totalMissions}
        stars={totalStars}
        concepts={concepts}
        shareUrl={creations.find((c) => c.shareUrl)?.shareUrl}
      />
    </div>
  );
}
