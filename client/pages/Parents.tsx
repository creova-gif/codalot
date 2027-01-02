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
import { useLang } from "@/lib/marketingLang";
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
  const { t } = useLang();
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
  const [cheerMessage, setCheerMessage] = useState(t("Super proud of your coding today!", "Najivunia sana programu uliyofanya leo!"));
  const [cheerAuthor, setCheerAuthor] = useState(t("Mom & Dad", "Mama na Baba"));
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
          label: t("Parent Cheer", "Salamu ya Mzazi"),
          message: cheerMessage.trim(),
          senderName: cheerAuthor.trim() || t("Mom & Dad", "Mama na Baba"),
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
      setGateError(t("Oops, not quite! Try this new one.", "Samahani, si sahihi! Jaribu hii mpya."));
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
    : t("Riley’s Creative Journey", "Safari ya Ubunifu ya Riley");

  return (
    <div className="bg-[#FFFDF5] px-4 py-7 sm:px-6 lg:px-8 lg:py-10 min-h-screen">
      <div className="mx-auto max-w-[1240px]">
        {/* Top Header */}
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center gap-2">
              <p className="text-xs font-black uppercase tracking-[0.15em] text-berry">{t("Grown-up corner", "Kona ya Watu Wazima")}</p>
              <span className="inline-flex items-center gap-1 rounded-full bg-mint/40 px-2 py-0.5 text-[10px] font-black text-forest">
                <ShieldCheck className="size-3 text-forest" /> {t("Zero PII · Kid Safe", "Sifuri PII · Salama kwa Mtoto")}
              </span>
              <span
                data-testid="parent-gate-status"
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-black ${
                  isUnlocked
                    ? "bg-mint text-forest"
                    : "bg-butter/30 text-forest border border-butter"
                }`}
              >
                {isUnlocked ? (
                  <>
                    <LockOpen className="size-3 text-forest" /> {t("Gate Unlocked", "Mlango Wazi")}
                  </>
                ) : (
                  <>
                    <Lock className="size-3 text-forest" /> {t("Gate Locked (COPPA)", "Mlango Umefungwa (COPPA)")}
                  </>
                )}
              </span>
            </div>
            <h1 className="mt-2 text-3xl font-black tracking-[-0.06em] text-forest sm:text-4xl">
              {displayTitle}
            </h1>
            <p className="mt-2 max-w-xl text-sm font-semibold leading-6 text-forest/60 sm:text-base">
              {t("See the moments that matter and support your child's curiosity without hovering over every click.", "Tazama matukio muhimu na uunge mkono udadisi wa mtoto wako bila kufuatilia kila hatua.")}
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
              <Printer className="size-4 text-mint" /> {t("Print Certificate 🖨️", "Chapa Cheti 🖨️")}
            </button>

            {activeRoom ? (
              <>
                <span className="inline-flex items-center gap-2 rounded-full bg-mint px-3 py-2 text-xs font-black text-forest">
                  <span className="size-2 rounded-full bg-forest" />
                  {t("Room Active", "Chumba Kinafanya Kazi")}
                </span>
                <button
                  type="button"
                  onClick={handleDisconnectRoom}
                  className="inline-flex h-11 items-center gap-2 rounded-xl border-2 border-forest/20 bg-cream px-3 text-xs font-black text-forest transition-colors hover:bg-forest/5"
                >
                  {t("Switch Room", "Badilisha Chumba")}
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setIsPasscodeModalOpen(true)}
                className="inline-flex h-11 items-center gap-2 rounded-xl border-2 border-forest/20 bg-white px-4 text-xs font-black text-forest shadow-sm transition-transform hover:-translate-y-0.5"
              >
                <KeyRound className="size-4 text-berry" /> {t("Connect Kid Room", "Unganisha Chumba cha Mtoto")}
              </button>
            )}

            {/* Lock / Unlock Toggle Button */}
            {isUnlocked ? (
              <button
                type="button"
                data-testid="lock-gate-button"
                onClick={handleLockGate}
                className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-forest/15 bg-white px-3 text-xs font-black text-forest/70 transition-colors hover:bg-forest/5 hover:text-forest"
                title={t("Lock parent controls and export", "Funga vidhibiti vya mzazi na uhamishaji")}
              >
                <Lock className="size-3.5" /> {t("Lock Gate", "Funga Mlango")}
              </button>
            ) : (
              <button
                type="button"
                data-testid="unlock-gate-button"
                onClick={() => {
                  setPendingGateAction(null);
                  setIsGateModalOpen(true);
                }}
                className="inline-flex h-11 items-center gap-1.5 rounded-xl border-2 border-butter bg-butter/15 px-3 text-xs font-black text-forest transition-colors hover:bg-butter/30"
                title={t("Solve arithmetic challenge to unlock settings and exports", "Tatua changamoto ya hisabati kufungua mipangilio na uhamishaji")}
              >
                <LockOpen className="size-3.5 text-forest" /> {t("Unlock Adult Gate", "Fungua Mlango wa Watu Wazima")}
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
                <p className="text-xs font-black uppercase tracking-[0.12em] text-berry">{t("Family Code Talk", "Mazungumzo ya Familia ya Programu")}</p>
                <h3 className="text-sm font-black text-forest">{t("Daily Mealtime & Bedtime Sparks", "Cheche za Kila Siku za Chakula na Kulala")}</h3>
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
                {t("🥞 Dinner Talk", "🥞 Mazungumzo ya Chakula")}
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
                {t("🌙 Bedtime Clue", "🌙 Kidokezo cha Kulala")}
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
                {t("🚦 Car Ride Wonder", "🚦 Mshangao wa Safari ya Gari")}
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
                    <span className="text-xs font-bold text-forest/40">{t("No technical background needed", "Huhitaji uzoefu wa kiufundi")}</span>
                  </div>
                  <h4
                    data-testid="dinner-talking-point"
                    className="mt-2 text-lg font-black text-forest leading-snug"
                  >
                    "{card.prompt}"
                  </h4>
                  <p className="mt-2 text-xs font-semibold leading-relaxed text-forest/70">
                    💡 <strong className="text-forest">{t("Real-World Parallel:", "Mfano wa Ulimwengu Halisi:")}</strong> {card.realWorldParallel}
                  </p>
                  {feedData?.dinnerTalkingPoint && (
                    <p className="mt-2 text-xs font-bold text-berry">
                      {t("✨ Today's Mission Prompt:", "✨ Agizo la Misheni ya Leo:")} {feedData.dinnerTalkingPoint}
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
                    {copiedPrompt ? t("Copied Prompt!", "Imenakiliwa!") : t("Copy Question", "Nakili Swali")}
                  </button>
                  <button
                    type="button"
                    onClick={handleOpenExplorerCertificate}
                    className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-forest px-4 text-xs font-black text-cream shadow-[0_3px_0_#0c241e] transition-transform hover:-translate-y-0.5"
                  >
                    <Printer className="size-4 text-mint" /> {t("Official Certificate 🖨️", "Cheti Rasmi 🖨️")}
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
                <p className="text-xs font-black uppercase tracking-[0.12em] text-cream/55">{t("Progress Snapshot", "Muhtasari wa Maendeleo")}</p>
                <p className="mt-2 text-3xl font-black tracking-[-0.06em]">
                  <span data-testid="missions-cleared-count">{viewModel.missionsCompleted}</span> {t("Missions Cleared", "Misheni Imekamilika")} ·{" "}
                  <span data-testid="total-stars-count">{viewModel.totalStars}</span> {t("Stars", "Nyota")} ⭐
                </p>
                <p className="mt-2 text-sm font-semibold text-cream/70">
                  {t("Active room:", "Chumba kinachotumika:")} <span className="font-mono text-butter">{viewModel.roomSlug}</span>
                </p>
              </div>
              <span className="grid size-12 place-items-center rounded-2xl bg-butter text-forest">
                <Sparkles className="size-6" />
              </span>
            </div>

            {/* Concepts Mastered Badge Row */}
            <div className="mt-5">
              <p className="text-xs font-black uppercase tracking-wider text-cream/45">{t("Concepts Mastered:", "Dhana Zilizojifunzwa:")}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {viewModel.conceptsMastered.length === 0 ? (
                  <span className="text-xs font-bold text-cream/45">
                    {t("Finish the first mission to earn the first badge.", "Maliza misheni ya kwanza ili kupata beji ya kwanza.")}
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
              <p className="text-xs font-black uppercase tracking-[0.12em] text-forest/50">{t("Kid Studio", "Studio ya Mtoto")}</p>
              <CodeIcon className="text-berry" />
            </div>
            <h2 className="mt-3 text-xl font-black tracking-[-0.04em] text-forest">Msimbo Arusha</h2>
            <p className="mt-1 text-sm font-semibold text-forest/55">
              {t("Bilingual Blockly Coding Playground", "Uwanja wa Michezo wa Kodi wa Blockly wa Lugha Mbili")}
            </p>
            <div className="mt-5 h-2 rounded-full bg-forest/8">
              <div
                className="h-full rounded-full bg-berry transition-all duration-500"
                style={{ width: `${Math.min(100, (viewModel.missionsCompleted / 20) * 100)}%` }}
              />
            </div>
            <p className="mt-1.5 text-[10px] font-bold text-forest/45">
              {viewModel.missionsCompleted}/20 {t("missions on the trail", "misheni kwenye njia")}
            </p>
            <Link
              to="/msimbo"
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-black text-berry hover:underline"
            >
              {t("Open Kid Playground", "Fungua Uwanja wa Mtoto")} <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>

        {/* Tab Navigation & Content */}
        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="rounded-[26px] border border-forest/8 bg-cream shadow-card">
            <div className="flex flex-wrap gap-1 border-b border-forest/8 p-3">
              {[
                { id: "overview", label: t("Overview", "Muhtasari"), icon: Eye },
                { id: "coplay", label: t("Family Game Night & Cheers", "Usiku wa Michezo wa Familia na Salamu"), icon: HeartHandshake },
                { id: "creations", label: t("Kid Creations", "Kazi za Mtoto"), icon: Share2 },
                { id: "settings", label: t("Parent Controls", "Vidhibiti vya Mzazi"), icon: Settings2, gated: true },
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
                    {isTabGated && <Lock className="size-3 text-coral ml-1" />}
                  </button>
                );
              })}
            </div>

            {/* TAB: OVERVIEW */}
            {activeTab === "overview" && (
              <div className="p-5 sm:p-7">
                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-xs font-black uppercase tracking-[0.12em] text-berry">{t("Milestone highlights", "Matukio Muhimu")}</p>
                    <h2 className="mt-1 text-xl font-black tracking-[-0.04em] text-forest">{t("Recent Achievements", "Mafanikio ya Hivi Karibuni")}</h2>
                  </div>
                  <Link to="/msimbo" className="hidden items-center gap-1 text-xs font-black text-berry sm:inline-flex">
                    {t("Open studio", "Fungua studio")} <ChevronRight className="size-4" />
                  </Link>
                </div>

                <div className="mt-5 divide-y divide-forest/8">
                  {viewModel.recentCreations.length === 0 ? (
                    <p className="py-4 text-sm font-bold text-forest/45">
                      {t("No saved creations yet — when your kid saves a project in Msimbo or Make, it shows up here.", "Bado hakuna kazi zilizohifadhiwa — mtoto wako akihifadhi mradi katika Msimbo au Make, utaonekana hapa.")}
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
                            <p className="text-xs font-bold text-forest/45">{item.date} · {t("Saved in Room", "Imehifadhiwa Chumbani")}</p>
                          </div>
                        </div>
                        <span className="rounded-full bg-mint/50 px-2.5 py-1 text-[10px] font-black text-forest">
                          {t("Completed", "Imekamilika")}
                        </span>
                      </div>
                    ))
                  )}
                </div>

                <div className="mt-6 rounded-2xl bg-lilac/60 p-4">
                  <div className="flex gap-3">
                    <Trophy className="size-5 shrink-0 text-berry" />
                    <div>
                      <p className="text-sm font-black text-forest">{t("Growth Mindset Tip", "Kidokezo cha Mtazamo wa Ukuaji")}</p>
                      <p className="mt-1 text-xs font-bold leading-5 text-forest/60">
                        {t("When your child gets stuck or an error occurs, praise their curiosity and resilience! Computer bugs are normal steps in solving creative puzzles.", "Mtoto wako akikwama au hitilafu ikitokea, msifie udadisi na uvumilivu wake! Hitilafu za kompyuta ni hatua za kawaida za kutatua mafumbo ya ubunifu.")}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Family Game Night Spotlight Card on Overview */}
                <div className="mt-6 rounded-3xl border-2 border-forest/15 bg-gradient-to-r from-[#FFFDF5] to-mint/20 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="grid size-11 place-items-center rounded-2xl bg-forest text-mint">
                      <Gamepad2 className="size-6" />
                    </span>
                    <div>
                      <h3 className="text-sm font-black text-forest">{t("Two-Player Game Night & Cheers", "Usiku wa Michezo wa Wachezaji Wawili na Salamu")}</h3>
                      <p className="text-xs font-semibold text-forest/60">
                        {t("Use your smartphone as a controller or beam encouragement stamps live!", "Tumia simu yako kama kidhibiti au tuma muhuri za moyo moja kwa moja!")}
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
                    {t("Open Family Co-Play", "Fungua Mchezo wa Familia")} <ChevronRight className="size-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* TAB: FAMILY GAME NIGHT & CHEER STAMPS */}
            {activeTab === "coplay" && (
              <div className="p-5 sm:p-7 space-y-6">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-black uppercase tracking-[0.12em] text-berry">{t("Two-Player Co-Play", "Mchezo wa Wachezaji Wawili")}</p>
                    <span className="rounded-full bg-mint text-forest text-[10px] font-black px-2 py-0.5">
                      {t("Live Telemetry", "Takwimu za Moja kwa Moja")}
                    </span>
                  </div>
                  <h2 className="mt-1 text-2xl font-black tracking-[-0.04em] text-forest">
                    {t("Family Game Night & Cheer Stamps", "Usiku wa Michezo wa Familia na Muhuri za Moyo")}
                  </h2>
                  <p className="mt-1 text-xs font-semibold leading-relaxed text-forest/60 max-w-xl">
                    {t("Join your child's coding adventures without touching their keyboard. Turn your smartphone into a game controller or beam encouraging cheer stamps directly onto their screen!", "Jiunga na matukio ya programu ya mtoto wako bila kugusa kibodi yao. Geuza simu yako kuwa kidhibiti cha mchezo au tuma muhuri za moyo moja kwa moja kwenye skrini yao!")}
                  </p>
                </div>

                {/* 1. Phone Gamepad Remote Card */}
                <div className="rounded-3xl border-2 border-forest/15 bg-[#FFFDF5] p-5 sm:p-6 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-forest/10">
                    <div className="flex items-center gap-3">
                      <span className="grid size-12 place-items-center rounded-2xl bg-forest text-mint shadow-md">
                        <Gamepad2 className="size-6" />
                      </span>
                      <div>
                        <h3 className="text-base font-black text-forest">{t("2-Player Family Phone Controller", "Kidhibiti cha Simu cha Familia cha Wachezaji 2")}</h3>
                        <p className="text-xs font-bold text-forest/50">{t("Zero app install · Mobile touch haptics", "Hakuna usakinishaji · Hisia za mguso wa simu")}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/gamepad/${targetRoomSlug}`}
                        target="_blank"
                        className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-forest px-4 text-xs font-black text-cream shadow-[0_3px_0_#0c241e] hover:-translate-y-0.5 transition-transform"
                      >
                        <ExternalLink className="size-3.5 text-mint" /> {t("Open Gamepad", "Fungua Gamepad")}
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
                        {copiedGamepadLink ? t("Copied Link!", "Kiungo Kimenakiliwa!") : t("Copy Mobile Link", "Nakili Kiungo cha Simu")}
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-3 text-xs">
                    <div className="rounded-2xl bg-[#FFFDF5] p-3.5 border border-forest/8">
                      <p className="font-black text-forest">{t("🕹️ Virtual D-Pad", "🕹️ D-Pad ya Kielektroniki")}</p>
                      <p className="mt-1 font-semibold text-forest/60 text-[11px] leading-relaxed">
                        {t("Steer Nova in four directions directly from your phone while your child builds loops.", "Ongoza Nova kwa maelekezo manne kutoka kwenye simu yako huku mtoto wako akiunda vitanzi.")}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-[#FFFDF5] p-3.5 border border-forest/8">
                      <p className="font-black text-berry">{t("🚀 Action Buttons", "🚀 Vitufe vya Vitendo")}</p>
                      <p className="mt-1 font-semibold text-forest/60 text-[11px] leading-relaxed">
                        {t("Tap JUMP to leap over hurdles or TURBO to speed up mission playback up to 4x.", "Gusa RUKA kuruka vizuizi au TURBO kuongeza kasi ya uchezaji wa misheni hadi mara 4.")}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-[#FFFDF5] p-3.5 border border-forest/8">
                      <p className="font-black text-mint-dark">{t("⚡ Sub-10ms Polling", "⚡ Uchunguzi wa Chini ya 10ms")}</p>
                      <p className="mt-1 font-semibold text-forest/60 text-[11px] leading-relaxed">
                        {t("Real-time tactile sync connected to room:", "Usawazaji wa moja kwa moja uliounganishwa kwenye chumba:")} <span className="font-mono text-forest font-bold">{targetRoomSlug}</span>.
                      </p>
                    </div>
                  </div>
                </div>

                {/* 2. Cheer Stamps Form */}
                <div className="rounded-3xl border border-forest/10 bg-[#FFFDF5] p-5 sm:p-6 shadow-sm">
                  <div>
                    <h3 className="text-base font-black text-forest">{t("Send Real-time Encouragement Stamp", "Tuma Muhuri wa Moyo wa Moja kwa Moja")}</h3>
                    <p className="text-xs font-semibold text-forest/55 mt-0.5">
                      {t("Your cheer pops onto your child's screen with sparkling confetti and sound!", "Salamu yako inatokea kwenye skrini ya mtoto wako na confetti inayong'aa na sauti!")}
                    </p>
                  </div>

                  <form onSubmit={handleSendCheer} className="mt-5 space-y-4">
                    <div>
                      <p className="block text-xs font-black uppercase tracking-wider text-forest/70 mb-2">
                        {t("1. Pick a Cheer Badge", "1. Chagua Beji ya Moyo")}
                      </p>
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
                        <label htmlFor="cheer-message" className="block text-xs font-black uppercase tracking-wider text-forest/70 mb-1.5">
                          {t("2. Short Cheering Message", "2. Ujumbe Mfupi wa Moyo")}
                        </label>
                        <input
                          id="cheer-message"
                          type="text"
                          value={cheerMessage}
                          onChange={(e) => setCheerMessage(e.target.value)}
                          placeholder={t("Write a sweet note...", "Andika ujumbe mtamu...")}
                          maxLength={60}
                          className="w-full rounded-xl border border-forest/20 bg-white px-3.5 py-2.5 text-xs font-bold text-forest outline-none focus:border-forest focus:ring-2 focus:ring-forest/10"
                        />
                      </div>
                      <div>
                        <label htmlFor="cheer-author" className="block text-xs font-black uppercase tracking-wider text-forest/70 mb-1.5">
                          {t("3. Sender Name", "3. Jina la Mtumaji")}
                        </label>
                        <input
                          id="cheer-author"
                          type="text"
                          value={cheerAuthor}
                          onChange={(e) => setCheerAuthor(e.target.value)}
                          placeholder={t("Mom, Dad, Grandma...", "Mama, Baba, Bibi...")}
                          maxLength={25}
                          className="w-full rounded-xl border border-forest/20 bg-white px-3.5 py-2.5 text-xs font-bold text-forest outline-none focus:border-forest focus:ring-2 focus:ring-forest/10"
                        />
                      </div>
                    </div>

                    {/* Live Preview Card */}
                    <div className="rounded-2xl border border-butter bg-butter/25 p-3.5">
                      <p className="text-[10px] font-black uppercase tracking-wider text-forest/60 mb-1.5">
                        {t("Live Preview on Kid's Screen:", "Hakiki ya Moja kwa Moja kwenye Skrini ya Mtoto:")}
                      </p>
                      <div className="inline-flex items-center gap-2.5 rounded-full bg-forest px-4 py-2 text-xs font-black text-cream shadow-sm">
                        <span className="text-lg">{cheerEmoji}</span>
                        <span>"{cheerMessage}"</span>
                        <span className="text-butter text-[11px]">— {cheerAuthor || t("Family", "Familia")}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <button
                        type="submit"
                        disabled={isSendingCheer || !cheerMessage.trim()}
                        className="inline-flex h-11 items-center gap-2 rounded-xl bg-forest px-5 text-xs font-black text-cream shadow-[0_3px_0_#0c241e] hover:-translate-y-0.5 active:translate-y-0 transition-transform disabled:opacity-50"
                      >
                        <Send className="size-3.5 text-mint" />
                        {isSendingCheer ? t("Sending Cheer...", "Inatuma Salamu...") : t("Send Cheer to Kid's Screen ✨", "Tuma Salamu kwenye Skrini ya Mtoto ✨")}
                      </button>

                      {cheerSentSuccess && (
                        <span className="inline-flex items-center gap-1.5 text-xs font-black text-forest bg-mint/50 px-3 py-1.5 rounded-full animate-in fade-in">
                          <Check className="size-3.5 text-forest stroke-[3]" /> {t("Cheer sent! Watch your child's screen!", "Salamu imetumwa! Angalia skrini ya mtoto wako!")}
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
                    <p className="text-xs font-black uppercase tracking-[0.12em] text-berry">{t("Saved Work", "Kazi Zilizohifadhiwa")}</p>
                    <h2 className="mt-1 text-xl font-black tracking-[-0.04em] text-forest">{t("Kid Creations & Share Links", "Kazi za Mtoto na Viungo vya Kushiriki")}</h2>
                  </div>
                  <button
                    type="button"
                    onClick={handleOpenExplorerCertificate}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-forest px-3 text-xs font-black text-cream shadow-sm hover:-translate-y-0.5 transition-transform"
                  >
                    <Printer className="size-3.5 text-mint" /> {t("Print Certificate 🖨️", "Chapa Cheti 🖨️")}
                  </button>
                </div>

                <p className="mt-2 text-xs font-semibold leading-relaxed text-forest/60">
                  {t("Read-only links allow you and trusted family to see your child’s live creations without giving access to their private room.", "Viungo vya kusoma tu hukuruhusu wewe na familia kuona kazi za mtoto wako bila kupata ufikiaji wa chumba chao binafsi.")}
                </p>

                <div className="mt-5 space-y-3">
                  {viewModel.recentCreations.length === 0 && (
                    <p className="rounded-2xl border border-dashed border-forest/15 bg-[#FFFDF5] p-4 text-sm font-bold text-forest/45">
                      {t("Nothing to share yet — saved projects will appear here with read-only family links.", "Bado hakuna cha kushiriki — miradi iliyohifadhiwa itaonekana hapa na viungo vya familia vya kusoma tu.")}
                    </p>
                  )}
                  {viewModel.recentCreations.map((item) => {
                    const isCopied = copiedShareId === item.id;
                    return (
                      <div
                        key={item.id}
                        className="flex flex-col gap-3 rounded-2xl border border-forest/10 bg-[#FFFDF5] p-4 sm:flex-row sm:items-center sm:justify-between"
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
                                {isCopied ? t("Copied! ✨", "Imenakiliwa! ✨") : t("Copy Link", "Nakili Kiungo")}
                              </button>
                              <Link
                                to={item.shareUrl}
                                target="_blank"
                                className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-forest px-3 text-xs font-black text-cream transition-transform hover:-translate-y-0.5"
                              >
                                <Eye className="size-3.5 text-mint" /> {t("View", "Tazama")}
                              </Link>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleGenerateShare(item.id)}
                              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-berry px-3 text-xs font-black text-cream transition-transform hover:-translate-y-0.5"
                            >
                              <Share2 className="size-3.5" /> {t("Enable Share Link", "Washa Kiungo cha Kushiriki")}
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
                <p className="text-xs font-black uppercase tracking-[0.12em] text-berry">{t("Preferences", "Mapendeleo")}</p>
                <h2 className="mt-1 text-xl font-black tracking-[-0.04em] text-forest">{t("Parent Controls & Sound", "Vidhibiti vya Mzazi na Sauti")}</h2>
                <p className="mt-2 max-w-lg text-sm font-semibold leading-6 text-forest/55">
                  {t("Tune the learning environment for what works best in your household.", "Rekebisha mazingira ya kujifunza ili kufaa kaya yako vizuri.")}
                </p>

                {!isUnlocked ? (
                  <div
                    data-testid="settings-gate-locked-banner"
                    className="mt-6 rounded-2xl border-2 border-dashed border-butter bg-butter/15 p-6 text-center"
                  >
                    <Lock className="size-8 mx-auto text-forest" />
                    <h3 className="mt-2 text-base font-black text-forest">
                      {t("Parent Controls Guarded", "Vidhibiti vya Mzazi Vimelindwa")}
                    </h3>
                    <p className="mt-1 text-xs font-semibold text-forest/60 max-w-sm mx-auto">
                      {t("In compliance with Zero-PII COPPA standards, solve the adult arithmetic challenge to adjust environment settings.", "Kwa mujibu wa viwango vya COPPA vya Sifuri-PII, tatua changamoto ya hisabati ili kurekebisha mipangilio ya mazingira.")}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setPendingGateAction("settings");
                        setIsGateModalOpen(true);
                      }}
                      className="mt-4 inline-flex items-center gap-2 rounded-xl bg-forest px-4 py-2 text-xs font-black text-cream shadow-sm"
                    >
                      <LockOpen className="size-3.5 text-mint" /> {t("Solve Puzzle to Unlock", "Tatua Fumbo ili Kufungua")}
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
                        soundEnabled ? "border-mint-dark/15 bg-mint/25" : "border-forest/8 bg-[#FFFDF5]"
                      }`}
                    >
                      <span className={`grid size-10 place-items-center rounded-xl ${soundEnabled ? "bg-mint text-forest" : "bg-forest/7 text-forest/40"}`}>
                        {soundEnabled ? <Volume2 className="size-5" /> : <VolumeX className="size-5" />}
                      </span>
                      <span className="flex-1">
                        <span className="block text-sm font-black text-forest">{t("Tactile Audio Sound FX", "Sauti za Michezo (Sound FX)")}</span>
                        <span className="mt-1 block text-xs font-bold text-forest/45">
                          {t("Playful web-synthesized chimes on block snaps, victory chimes, and errors", "Ving'onjo vya kufurahisha vilivyoumbwa mtandaoni kwenye muunganisho wa vitalu, ushindi, na makosa")}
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
                        swahiliAudio ? "border-mint-dark/15 bg-mint/25" : "border-forest/8 bg-[#FFFDF5]"
                      }`}
                    >
                      <span className={`grid size-10 place-items-center rounded-xl ${swahiliAudio ? "bg-mint text-forest" : "bg-forest/7 text-forest/40"}`}>
                        <HeartHandshake className="size-5" />
                      </span>
                      <span className="flex-1">
                        <span className="block text-sm font-black text-forest">{t("Bilingual Swahili Read-Aloud", "Kusoma kwa Sauti kwa Kiswahili")}</span>
                        <span className="mt-1 block text-xs font-bold text-forest/45">
                          {t("Reads mission stories aloud using gentle native speech synthesis", "Husoma hadithi za misheni kwa sauti kwa kutumia usanisi wa sauti wa asili")}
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
                        digestEmail ? "border-mint-dark/15 bg-mint/25" : "border-forest/8 bg-[#FFFDF5]"
                      }`}
                    >
                      <span className={`grid size-10 place-items-center rounded-xl ${digestEmail ? "bg-mint text-forest" : "bg-forest/7 text-forest/40"}`}>
                        <Mail className="size-5" />
                      </span>
                      <span className="flex-1">
                        <span className="block text-sm font-black text-forest">{t("Sunday Gentle Progress Digest", "Muhtasari wa Maendeleo wa Jumapili")}</span>
                        <span className="mt-1 block text-xs font-bold text-forest/45">
                          {t("A peaceful once-a-week summary with a curated discussion starter", "Muhtasari wa utulivu wa kila wiki na mwanzo wa mjadala uliopangwa")}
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
          </div>

          {/* Privacy & Trust Sidebar */}
          <aside className="rounded-[26px] border border-forest/8 bg-cream p-5 shadow-card">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-mint text-forest">
                <Lock className="size-5" />
              </span>
              <div>
                <p className="text-sm font-black text-forest">{t("Zero-PII Privacy", "Faragha ya Sifuri-PII")}</p>
                <p className="text-xs font-bold text-forest/45">{t("Built for kid safety", "Imejengwa kwa usalama wa mtoto")}</p>
              </div>
            </div>

            <p className="mt-5 text-sm font-semibold leading-6 text-forest/60">
              {t("Codalot gives grown-ups peace of mind without turning learning into surveillance.", "Codalot huwapa wazazi amani ya akili bila kugeuza kujifunza kuwa ufuatiliaji.")}
            </p>

            <div className="mt-5 space-y-3 text-xs font-bold text-forest/55">
              <p className="flex gap-2">
                <Check className="size-4 shrink-0 text-mint-dark stroke-[3]" /> {t("No email, name, or phone numbers stored", "Hakuna barua pepe, majina, au namba za simu zinazohifadhiwa")}
              </p>
              <p className="flex gap-2">
                <Check className="size-4 shrink-0 text-mint-dark stroke-[3]" /> {t("3-Icon Passcode instead of passwords", "Nambari ya Siri ya Aikoni 3 badala ya nywila")}
              </p>
              <p className="flex gap-2">
                <Check className="size-4 shrink-0 text-mint-dark stroke-[3]" /> {t("No camera or microphone tracking", "Hakuna ufuatiliaji wa kamera au kipaza sauti")}
              </p>
              <p className="flex gap-2">
                <Clock3 className="size-4 shrink-0 text-berry" /> {t("Weekly summaries, not invasive tracking", "Muhtasari wa kila wiki, si ufuatiliaji wa kuvamia")}
              </p>
            </div>

            <div className="mt-7 rounded-2xl bg-[#FFFDF5] p-4">
              <p className="text-xs font-black uppercase tracking-[0.1em] text-berry">{t("Grown-up Gate Note", "Doa la Mlango wa Watu Wazima")}</p>
              <p className="mt-1 text-xs font-bold leading-5 text-forest/50">
                {t("The Grown-up Corner uses dynamic arithmetic challenges (like", "Kona ya Watu Wazima hutumia changamoto za hisabati (kama")} {challenge.question}{t(") rather than accounts, ensuring strict COPPA Zero-PII compliance.", ") badala ya akaunti, kuhakikisha utiifu kamili wa COPPA Sifuri-PII.")}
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
          <div className="relative w-full max-w-md rounded-[32px] border-4 border-forest bg-[#FFFDF5] p-7 shadow-2xl sm:p-9">
            <button
              type="button"
              onClick={() => {
                setIsGateModalOpen(false);
                setPendingGateAction(null);
              }}
              className="absolute right-5 top-5 rounded-full bg-forest/5 p-2 text-forest/70 transition-colors hover:bg-forest/10 hover:text-forest"
              aria-label={t("Close", "Funga")}
            >
              <X className="size-5" />
            </button>

            <div className="text-center">
              <span className="inline-grid size-16 place-items-center rounded-2xl bg-forest text-cream shadow-md">
                <Lock className="size-8 text-butter" />
              </span>
              <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-butter/40 px-3 py-1 text-xs font-black text-forest">
                <ShieldCheck className="size-4 text-forest" /> {t("Grown-ups Only", "Watu Wazima Pekee")}
              </div>
              <h2 className="mt-3 text-2xl font-black tracking-[-0.05em] text-forest sm:text-3xl">
                {t("Adult Verification", "Uthibitisho wa Mtu Mzima")}
              </h2>
              <p className="mt-2 text-xs font-semibold leading-relaxed text-forest/65 sm:text-sm">
                {t("To protect child privacy and access settings or certificate exports, please solve:", "Ili kulinda faragha ya mtoto na kufikia mipangilio au uhamishaji wa vyeti, tafadhali tatua:")}
              </p>
            </div>

            <form onSubmit={handleVerifyGate} className="mt-6 space-y-4">
              <div className="rounded-2xl border-2 border-forest/15 bg-cream/70 p-4 text-center">
                <p className="text-xs font-black uppercase tracking-wider text-berry">
                  {t("Multiplication Challenge", "Changamoto ya Kuzidisha")}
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
                  {t("Your Answer", "Jibu Lako")}
                </label>
                <input
                  id="gate-modal-answer"
                  data-testid="gate-answer-input"
                  type="number"
                  autoFocus
                  value={gateInput}
                  onChange={(e) => setGateInput(e.target.value)}
                  placeholder={t("Enter result...", "Weka jibu...")}
                  className="mt-1 w-full rounded-xl border-2 border-forest/20 bg-white px-4 py-3 text-center text-xl font-black text-forest placeholder:text-forest/30 focus:border-forest focus:outline-none"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  data-testid="gate-refresh-button"
                  onClick={nextChallenge}
                  className="inline-flex h-12 items-center justify-center rounded-xl border-2 border-forest/20 px-3 text-forest transition-colors hover:bg-forest/5"
                  title={t("Try another challenge", "Jaribu changamoto nyingine")}
                >
                  <RefreshCw className="size-4" />
                </button>
                <button
                  type="submit"
                  data-testid="gate-submit-button"
                  className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-forest text-sm font-black text-cream shadow-[0_4px_0_#0c241e] transition-transform hover:-translate-y-0.5"
                >
                  <LockOpen className="size-4 text-mint" /> {t("Unlock Access", "Fungua Ufikiaji")}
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
