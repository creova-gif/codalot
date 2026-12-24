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
  Printer,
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
  X,
  HelpCircle,
} from "lucide-react";
import React, { useEffect, useState } from "react";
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
import { ExplorerCertificate } from "@/components/ExplorerCertificate";
import {
  generateParentGateChallenge,
  verifyParentGateAnswer,
  mapParentFeedData,
  MathChallenge,
} from "@/lib/parentBridge";
import {
  isSoundMuted,
  playBoing,
  playPop,
  playSnap,
  playVictory,
  setSoundMuted,
} from "@/lib/soundFx";

export {
  generateParentGateChallenge,
  verifyParentGateAnswer,
  mapParentFeedData,
  type MathChallenge,
};

function CodeIcon({ className }: { className?: string }) {
  return <span className={`font-mono text-sm font-black ${className ?? ""}`}>{"</>"}</span>;
}

export default function Parents() {
  // Adult Gate State (Dynamic Arithmetic Challenge)
  // Guards sensitive parent settings and certificate / export access to preserve Zero-PII COPPA standards
  const [isUnlocked, setIsUnlocked] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return sessionStorage.getItem("codalot_parent_gate_unlocked") === "true";
  });
  const [challenge, setChallenge] = useState<MathChallenge>(generateParentGateChallenge);
  const [gateInput, setGateInput] = useState("");
  const [gateError, setGateError] = useState<string | null>(null);
  const [isGateModalOpen, setIsGateModalOpen] = useState(false);
  const [pendingGateAction, setPendingGateAction] = useState<"settings" | "certificate" | null>(null);

  // Active Kid Room & Feed Data State
  const [activeRoom, setActiveRoom] = useState<ActiveRoomState | null>(() => getActiveRoom());
  const [isPasscodeModalOpen, setIsPasscodeModalOpen] = useState(false);
  const [feedData, setFeedData] = useState<ParentFeedResponse | null>(null);
  const [loadingFeed, setLoadingFeed] = useState(false);
  const [copiedShareId, setCopiedShareId] = useState<string | null>(null);
  const [isCertModalOpen, setIsCertModalOpen] = useState(false);
  const [isExplorerCertOpen, setIsExplorerCertOpen] = useState(false);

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

  // Map view model from real parent feed and active room state
  const viewModel = mapParentFeedData(feedData, activeRoom);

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
    setChallenge(generateParentGateChallenge());
    setGateInput("");
    setGateError(null);
  };

  // Verify adult arithmetic challenge
  const handleVerifyGate = (e: React.FormEvent) => {
    e.preventDefault();
    if (verifyParentGateAnswer(challenge, gateInput)) {
      playVictory();
      setIsUnlocked(true);
      if (typeof window !== "undefined") {
        sessionStorage.setItem("codalot_parent_gate_unlocked", "true");
      }
      setGateError(null);
      setIsGateModalOpen(false);

      // Execute pending action after successful verification
      if (pendingGateAction === "settings") {
        setActiveTab("settings");
      } else if (pendingGateAction === "certificate") {
        setIsExplorerCertOpen(true);
      }
      setPendingGateAction(null);
    } else {
      playBoing();
      setGateError("Oops, not quite! Try this new one.");
      nextChallenge();
    }
  };

  const handleLockGate = () => {
    playSnap();
    setIsUnlocked(false);
    if (typeof window !== "undefined") {
      sessionStorage.removeItem("codalot_parent_gate_unlocked");
    }
    nextChallenge();
    if (activeTab === "settings") {
      setActiveTab("overview");
    }
  };

  // Guarded actions handler
  const handleTabClick = (tabId: typeof activeTab) => {
    playSnap();
    if (tabId === "settings" && !isUnlocked) {
      setPendingGateAction("settings");
      setIsGateModalOpen(true);
      return;
    }
    setActiveTab(tabId);
  };

  const handleOpenExplorerCertificate = () => {
    if (!isUnlocked) {
      setPendingGateAction("certificate");
      setIsGateModalOpen(true);
      return;
    }
    playPop();
    setIsExplorerCertOpen(true);
  };

  // Fetch real parent feed from server whenever active room is present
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
      // Graceful fallback to cached or room defaults
    } finally {
      setLoadingFeed(false);
    }
  };

  useEffect(() => {
    if (activeRoom) {
      fetchFeed(activeRoom);
    }
  }, [activeRoom]);

  const handleRoomSuccess = (room: ActiveRoomState) => {
    setActiveRoom(room);
    fetchFeed(room);
  };

  const handleDisconnectRoom = () => {
    if (!isUnlocked) {
      setIsGateModalOpen(true);
      return;
    }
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
    if (!isUnlocked) {
      setIsGateModalOpen(true);
      return;
    }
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

  const displayTitle = activeRoom
    ? `${viewModel.kidAvatarEmoji} ${viewModel.roomSlug}`
    : "Riley’s Creative Journey";

  return (
    <div className="bg-[#F7F6EE] px-4 py-7 sm:px-6 lg:px-8 lg:py-10 min-h-screen">
      <div className="mx-auto max-w-[1240px]">
        {/* Top Header */}
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center gap-2">
              <p className="text-xs font-black uppercase tracking-[0.15em] text-berry">Grown-up corner</p>
              <span className="inline-flex items-center gap-1 rounded-full bg-mint/40 px-2 py-0.5 text-[10px] font-black text-forest">
                <ShieldCheck className="size-3 text-forest" /> Zero PII · Kid Safe
              </span>
              <span
                data-testid="parent-gate-status"
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-black ${
                  isUnlocked
                    ? "bg-mint text-forest"
                    : "bg-amber-100 text-amber-900 border border-amber-300"
                }`}
              >
                {isUnlocked ? (
                  <>
                    <LockOpen className="size-3 text-forest" /> Gate Unlocked
                  </>
                ) : (
                  <>
                    <Lock className="size-3 text-amber-700" /> Gate Locked (COPPA)
                  </>
                )}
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
            {/* Explorer Certificate Print Button */}
            <button
              type="button"
              data-testid="open-certificate-button"
              onClick={handleOpenExplorerCertificate}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-forest px-4 text-xs font-black text-cream shadow-[0_4px_0_#0c241e] transition-transform hover:-translate-y-0.5"
            >
              <Printer className="size-4 text-mint" /> Print Certificate 🖨️
            </button>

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
                className="inline-flex h-11 items-center gap-2 rounded-xl border-2 border-forest/20 bg-white px-4 text-xs font-black text-forest shadow-sm transition-transform hover:-translate-y-0.5"
              >
                <KeyRound className="size-4 text-berry" /> Connect Kid Room
              </button>
            )}

            {/* Lock / Unlock Toggle Button */}
            {isUnlocked ? (
              <button
                type="button"
                data-testid="lock-gate-button"
                onClick={handleLockGate}
                className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-forest/15 bg-white px-3 text-xs font-black text-forest/70 transition-colors hover:bg-forest/5 hover:text-forest"
                title="Lock parent controls and export"
              >
                <Lock className="size-3.5" /> Lock Gate
              </button>
            ) : (
              <button
                type="button"
                data-testid="unlock-gate-button"
                onClick={() => {
                  setPendingGateAction(null);
                  setIsGateModalOpen(true);
                }}
                className="inline-flex h-11 items-center gap-1.5 rounded-xl border-2 border-amber-300 bg-amber-50 px-3 text-xs font-black text-amber-900 transition-colors hover:bg-amber-100"
                title="Solve arithmetic challenge to unlock settings and exports"
              >
                <LockOpen className="size-3.5 text-amber-700" /> Unlock Adult Gate
              </button>
            )}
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
                  selectedMealCategory === "dinner"
                    ? "bg-white text-forest shadow-sm"
                    : "text-forest/60 hover:text-forest"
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
                  selectedMealCategory === "bedtime"
                    ? "bg-white text-forest shadow-sm"
                    : "text-forest/60 hover:text-forest"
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
                  selectedMealCategory === "car-ride"
                    ? "bg-white text-forest shadow-sm"
                    : "text-forest/60 hover:text-forest"
                }`}
              >
                🚦 Car Ride Wonder
              </button>
            </div>
          </div>

          {/* Active Card Content */}
          {(() => {
            const card =
              viewModel.mealtimeCards.find((c) => c.category === selectedMealCategory) ||
              viewModel.mealtimeCards[0];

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
                  <h4
                    data-testid="dinner-talking-point"
                    className="mt-2 text-lg font-black text-forest leading-snug"
                  >
                    "{card.prompt}"
                  </h4>
                  <p className="mt-2 text-xs font-semibold leading-relaxed text-forest/70">
                    💡 <strong className="text-forest">Real-World Parallel:</strong> {card.realWorldParallel}
                  </p>
                  {feedData?.dinnerTalkingPoint && (
                    <p className="mt-2 text-xs font-bold text-berry">
                      ✨ Today's Mission Prompt: {feedData.dinnerTalkingPoint}
                    </p>
                  )}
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
                    onClick={handleOpenExplorerCertificate}
                    className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-forest px-4 text-xs font-black text-cream shadow-[0_3px_0_#0c241e] transition-transform hover:-translate-y-0.5"
                  >
                    <Printer className="size-4 text-mint" /> Official Certificate 🖨️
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
                  <span data-testid="missions-cleared-count">{viewModel.missionsCompleted}</span> Missions Cleared ·{" "}
                  <span data-testid="total-stars-count">{viewModel.totalStars}</span> Stars ⭐
                </p>
                <p className="mt-2 text-sm font-semibold text-cream/70">
                  Active room: <span className="font-mono text-butter">{viewModel.roomSlug}</span>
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
                {viewModel.conceptsMastered.length === 0 ? (
                  <span className="text-xs font-bold text-cream/45">
                    Finish the first mission to earn the first badge.
                  </span>
                ) : (
                  viewModel.conceptsMastered.map((concept) => (
                    <span
                      key={concept}
                      className="inline-flex items-center gap-1.5 rounded-full bg-mint/20 px-3 py-1 text-xs font-black text-mint"
                    >
                      <Check className="size-3.5 stroke-[3]" /> {concept}
                    </span>
                  ))
                )}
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
                style={{ width: `${Math.min(100, (viewModel.missionsCompleted / 20) * 100)}%` }}
              />
            </div>
            <p className="mt-1.5 text-[10px] font-bold text-forest/45">
              {viewModel.missionsCompleted}/20 missions on the trail
            </p>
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
                { id: "settings", label: "Parent Controls", icon: Settings2, gated: true },
              ].map((tab) => {
                const Icon = tab.icon;
                const isTabGated = tab.gated && !isUnlocked;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    data-testid={`tab-${tab.id}`}
                    onClick={() => handleTabClick(tab.id as typeof activeTab)}
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-black transition-colors ${
                      activeTab === tab.id
                        ? "bg-forest text-cream"
                        : "text-forest/50 hover:bg-forest/5 hover:text-forest"
                    }`}
                  >
                    <Icon className="size-4" />
                    <span>{tab.label}</span>
                    {isTabGated && <Lock className="size-3 text-amber-600 ml-1" />}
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
                  {viewModel.recentCreations.length === 0 ? (
                    <p className="py-4 text-sm font-bold text-forest/45">
                      No saved creations yet — when your kid saves a project in Msimbo or Make, it shows up here.
                    </p>
                  ) : (
                    viewModel.recentCreations.map((item) => (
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
                    ))
                  )}
                </div>

                <div className="mt-6 rounded-2xl bg-lilac/60 p-4">
                  <div className="flex gap-3">
                    <Trophy className="size-5 shrink-0 text-berry" />
                    <div>
                      <p className="text-sm font-black text-forest">Growth Mindset Tip</p>
                      <p className="mt-1 text-xs font-bold leading-5 text-forest/60">
                        When your child gets stuck or an error occurs, praise their curiosity and resilience! Computer bugs are normal steps in solving creative puzzles.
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

                {/* 2. Cheer Stamps Form */}
                <div className="rounded-3xl border border-forest/10 bg-[#FFFDF7] p-5 sm:p-6 shadow-sm">
                  <div>
                    <h3 className="text-base font-black text-forest">Send Real-time Encouragement Stamp</h3>
                    <p className="text-xs font-semibold text-forest/55 mt-0.5">
                      Your cheer pops onto your child's screen with sparkling confetti and sound!
                    </p>
                  </div>

                  <form onSubmit={handleSendCheer} className="mt-5 space-y-4">
                    <div>
                      <label className="block text-xs font-black uppercase tracking-wider text-forest/70 mb-2">
                        1. Pick a Cheer Badge
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {["🌟", "🦁", "🚀", "🍕", "💖", "⚡", "🎉", "🌈"].map((emoji) => (
                          <button
                            key={emoji}
                            type="button"
                            onClick={() => {
                              playPop();
                              setCheerEmoji(emoji);
                            }}
                            className={`size-11 rounded-2xl text-xl flex items-center justify-center border-2 transition-all ${
                              cheerEmoji === emoji
                                ? "border-forest bg-butter scale-110 shadow-sm"
                                : "border-forest/10 bg-white hover:border-forest/30"
                            }`}
                          >
                            {emoji}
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
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <p className="text-xs font-black uppercase tracking-[0.12em] text-berry">Saved Work</p>
                    <h2 className="mt-1 text-xl font-black tracking-[-0.04em] text-forest">Kid Creations & Share Links</h2>
                  </div>
                  <button
                    type="button"
                    onClick={handleOpenExplorerCertificate}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-forest px-3 text-xs font-black text-cream shadow-sm hover:-translate-y-0.5 transition-transform"
                  >
                    <Printer className="size-3.5 text-mint" /> Print Certificate 🖨️
                  </button>
                </div>

                <p className="mt-2 text-xs font-semibold leading-relaxed text-forest/60">
                  Read-only links allow you and trusted family to see your child’s live creations without giving access to their private room.
                </p>

                <div className="mt-5 space-y-3">
                  {viewModel.recentCreations.length === 0 && (
                    <p className="rounded-2xl border border-dashed border-forest/15 bg-[#FBFAF3] p-4 text-sm font-bold text-forest/45">
                      Nothing to share yet — saved projects will appear here with read-only family links.
                    </p>
                  )}
                  {viewModel.recentCreations.map((item) => {
                    const isCopied = copiedShareId === item.id;
                    return (
                      <div
                        key={item.id}
                        className="flex flex-col gap-3 rounded-2xl border border-forest/10 bg-[#FBFAF3] p-4 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div>
                          <p className="text-sm font-black text-forest">{item.title}</p>
                          <p className="mt-0.5 text-xs font-bold text-forest/45">{item.date}</p>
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

            {/* TAB: PARENT CONTROLS (Gated) */}
            {activeTab === "settings" && (
              <div className="p-5 sm:p-7">
                <p className="text-xs font-black uppercase tracking-[0.12em] text-berry">Preferences</p>
                <h2 className="mt-1 text-xl font-black tracking-[-0.04em] text-forest">Parent Controls & Sound</h2>
                <p className="mt-2 max-w-lg text-sm font-semibold leading-6 text-forest/55">
                  Tune the learning environment for what works best in your household.
                </p>

                {!isUnlocked ? (
                  <div
                    data-testid="settings-gate-locked-banner"
                    className="mt-6 rounded-2xl border-2 border-dashed border-amber-300 bg-amber-50 p-6 text-center"
                  >
                    <Lock className="size-8 mx-auto text-amber-700" />
                    <h3 className="mt-2 text-base font-black text-forest">
                      Parent Controls Guarded
                    </h3>
                    <p className="mt-1 text-xs font-semibold text-forest/60 max-w-sm mx-auto">
                      In compliance with Zero-PII COPPA standards, solve the adult arithmetic challenge to adjust environment settings.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setPendingGateAction("settings");
                        setIsGateModalOpen(true);
                      }}
                      className="mt-4 inline-flex items-center gap-2 rounded-xl bg-forest px-4 py-2 text-xs font-black text-cream shadow-sm"
                    >
                      <LockOpen className="size-3.5 text-mint" /> Solve Puzzle to Unlock
                    </button>
                  </div>
                ) : (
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
                )}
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
              Codalot gives grown-ups peace of mind without turning learning into surveillance.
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
                The Grown-up Corner uses dynamic arithmetic challenges (like {challenge.question}) rather than accounts, ensuring strict COPPA Zero-PII compliance.
              </p>
            </div>
          </aside>
        </div>
      </div>

      {/* Dynamic Arithmetic Challenge Parent Gate Modal */}
      {isGateModalOpen && (
        <div
          data-testid="parent-gate-modal"
          className="fixed inset-0 z-50 flex items-center justify-center bg-forest/80 p-4 backdrop-blur-sm"
        >
          <div className="relative w-full max-w-md rounded-[32px] border-4 border-forest bg-[#FFFDF7] p-7 shadow-2xl sm:p-9">
            <button
              type="button"
              onClick={() => {
                setIsGateModalOpen(false);
                setPendingGateAction(null);
              }}
              className="absolute right-5 top-5 rounded-full bg-forest/5 p-2 text-forest/70 transition-colors hover:bg-forest/10 hover:text-forest"
              aria-label="Close"
            >
              <X className="size-5" />
            </button>

            <div className="text-center">
              <span className="inline-grid size-16 place-items-center rounded-2xl bg-forest text-cream shadow-md">
                <Lock className="size-8 text-butter" />
              </span>
              <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-butter/40 px-3 py-1 text-xs font-black text-forest">
                <ShieldCheck className="size-4 text-forest" /> Grown-ups Only · Eneo la Wazazi
              </div>
              <h2 className="mt-3 text-2xl font-black tracking-[-0.05em] text-forest sm:text-3xl">
                Adult Verification
              </h2>
              <p className="mt-2 text-xs font-semibold leading-relaxed text-forest/65 sm:text-sm">
                To protect child privacy and access settings or certificate exports, please solve:
              </p>
            </div>

            <form onSubmit={handleVerifyGate} className="mt-6 space-y-4">
              <div className="rounded-2xl border-2 border-forest/15 bg-cream/70 p-4 text-center">
                <p className="text-xs font-black uppercase tracking-wider text-berry">
                  Multiplication Challenge
                </p>
                <div
                  data-testid="gate-challenge-display"
                  className="mt-2 flex items-center justify-center gap-3 text-3xl font-black text-forest"
                >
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
                <label
                  htmlFor="gate-modal-answer"
                  className="block text-xs font-black uppercase tracking-wider text-forest/70"
                >
                  Your Answer
                </label>
                <input
                  id="gate-modal-answer"
                  data-testid="gate-answer-input"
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
                  data-testid="gate-refresh-button"
                  onClick={nextChallenge}
                  className="inline-flex h-12 items-center justify-center rounded-xl border-2 border-forest/20 px-3 text-forest transition-colors hover:bg-forest/5"
                  title="Try another challenge"
                >
                  <RefreshCw className="size-4" />
                </button>
                <button
                  type="submit"
                  data-testid="gate-submit-button"
                  className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-forest text-sm font-black text-cream shadow-[0_4px_0_#0c241e] transition-transform hover:-translate-y-0.5"
                >
                  <LockOpen className="size-4 text-mint" /> Unlock Access
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Passcode Modal for connecting kid room */}
      <PasscodeModal
        isOpen={isPasscodeModalOpen}
        onClose={() => setIsPasscodeModalOpen(false)}
        onSuccess={handleRoomSuccess}
      />

      {/* Milestone Certificate Modal with QR Code (Legacy support) */}
      <MilestoneCertificateModal
        isOpen={isCertModalOpen}
        onClose={() => setIsCertModalOpen(false)}
        roomSlug={viewModel.roomSlug}
        avatar={viewModel.kidAvatar}
        missionsCompleted={viewModel.missionsCompleted}
        stars={viewModel.totalStars}
        concepts={viewModel.conceptsMastered}
        shareUrl={viewModel.primaryShareUrl}
      />

      {/* Official Safari Explorer Graduation Certificate (Formatted for 8.5x11 / A4 Paper) */}
      <ExplorerCertificate
        isOpen={isExplorerCertOpen}
        onClose={() => setIsExplorerCertOpen(false)}
        roomSlug={viewModel.roomSlug}
        avatar={viewModel.kidAvatar}
        stars={viewModel.totalStars}
        missionsCompleted={viewModel.missionsCompleted}
        concepts={viewModel.conceptsMastered}
        shareUrl={viewModel.primaryShareUrl}
      />
    </div>
  );
}
