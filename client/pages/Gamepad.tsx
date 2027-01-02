import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Gamepad2,
  Sparkles,
  Volume2,
  VolumeX,
  Zap,
  Flame,
  MessageSquare,
} from "lucide-react";
import { playPop, playSnap, playBoing, playVictory, isSoundMuted, toggleSoundMuted } from "@/lib/soundFx";
import { useLang } from "@/lib/marketingLang";

export default function Gamepad() {
  const { t } = useLang();
  const { roomSlug = "guest-room" } = useParams<{ roomSlug: string }>();
  const [lastAction, setLastAction] = useState<string>(t("Ready to steer!", "Tayari kuongoza!"));
  const [sending, setSending] = useState(false);
  const [soundMuted, setSoundMuted] = useState(() => isSoundMuted());
  const [stats, setStats] = useState({ sent: 0, connected: true });

  const handleToggleSound = () => {
    const next = toggleSoundMuted();
    setSoundMuted(next);
  };

  const triggerVibrate = (pattern: number | number[]) => {
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      try {
        navigator.vibrate(pattern);
      } catch {}
    }
  };

  const sendAction = async (action: "up" | "down" | "left" | "right" | "jump" | "cheer" | "turbo") => {
    triggerVibrate(action === "jump" ? [30, 20, 30] : 25);

    if (action === "jump") playBoing();
    else if (action === "cheer") playVictory();
    else playPop();

    setSending(true);
    setLastAction(`${t("Sent", "Imetumwa")}: ${action.toUpperCase()}`);

    try {
      const res = await fetch(`/api/gamepad/${roomSlug}/action`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, sender: t("Phone Controller", "Kidhibiti cha Simu") }),
      });
      if (res.ok) {
        setStats((s) => ({ ...s, sent: s.sent + 1, connected: true }));
      } else {
        setStats((s) => ({ ...s, connected: false }));
      }
    } catch {
      setStats((s) => ({ ...s, connected: false }));
    } finally {
      setTimeout(() => setSending(false), 80);
    }
  };

  return (
    <div className="min-h-screen bg-[#0c241e] text-cream flex flex-col justify-between p-4 sm:p-6 select-none font-sans overflow-hidden">
      {/* Top Remote Header */}
      <header className="flex items-center justify-between border-b border-white/10 pb-3">
        <div className="flex items-center gap-2">
          <span className="grid size-9 place-items-center rounded-xl bg-mint text-forest font-black">
            <Gamepad2 size={18} />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-black uppercase tracking-wider text-mint">{t("Family Gamepad", "Gamepad ya Familia")}</span>
              <span className={`inline-block size-2 rounded-full ${stats.connected ? "bg-mint animate-pulse" : "bg-coral"}`} />
            </div>
            <p className="text-[11px] font-mono text-white/50 truncate max-w-[170px]">#{roomSlug}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleSound}
            className="grid size-9 place-items-center rounded-full bg-white/10 text-white/70 hover:bg-white/20"
            aria-label={t("Toggle sound", "Washa/zima sauti")}
          >
            {soundMuted ? <VolumeX size={15} className="text-coral" /> : <Volume2 size={15} />}
          </button>
          <Link
            to="/msimbo"
            className="text-xs font-bold text-white/60 bg-white/10 px-3 py-1.5 rounded-full hover:bg-white/20"
          >
            {t("Studio", "Studio")}
          </Link>
        </div>
      </header>

      {/* Action Telemetry HUD */}
      <div className="my-2 flex items-center justify-between rounded-xl bg-black/40 border border-white/10 px-4 py-2 text-xs font-mono">
        <span className="text-butter font-bold">{lastAction}</span>
        <span className="text-white/40">{t("Taps", "Mguso")}: {stats.sent}</span>
      </div>

      {/* Main Controller Section */}
      <main className="flex-1 flex flex-col justify-around py-4">
        {/* Directional Pad (D-Pad) */}
        <div className="mx-auto w-[240px] h-[240px] grid grid-cols-3 grid-rows-3 gap-2">
          <div />
          <button
            type="button"
            onClick={() => sendAction("up")}
            className="rounded-2xl bg-white/10 border-2 border-white/20 active:bg-mint active:text-forest active:scale-95 transition-all flex items-center justify-center text-cream shadow-lg"
            aria-label={t("Up", "Juu")}
          >
            <ArrowUp size={32} strokeWidth={2.5} />
          </button>
          <div />

          <button
            type="button"
            onClick={() => sendAction("left")}
            className="rounded-2xl bg-white/10 border-2 border-white/20 active:bg-mint active:text-forest active:scale-95 transition-all flex items-center justify-center text-cream shadow-lg"
            aria-label={t("Left", "Kushoto")}
          >
            <ArrowLeft size={32} strokeWidth={2.5} />
          </button>
          <div className="grid place-items-center rounded-2xl bg-black/30 border border-white/10 text-xs font-black text-white/30">
            {t("D-PAD", "D-PAD")}
          </div>
          <button
            type="button"
            onClick={() => sendAction("right")}
            className="rounded-2xl bg-white/10 border-2 border-white/20 active:bg-mint active:text-forest active:scale-95 transition-all flex items-center justify-center text-cream shadow-lg"
            aria-label={t("Right", "Kulia")}
          >
            <ArrowRight size={32} strokeWidth={2.5} />
          </button>

          <div />
          <button
            type="button"
            onClick={() => sendAction("down")}
            className="rounded-2xl bg-white/10 border-2 border-white/20 active:bg-mint active:text-forest active:scale-95 transition-all flex items-center justify-center text-cream shadow-lg"
            aria-label={t("Down", "Chini")}
          >
            <ArrowDown size={32} strokeWidth={2.5} />
          </button>
          <div />
        </div>

        {/* Action Button Cluster */}
        <div className="grid grid-cols-3 gap-3 max-w-[340px] mx-auto w-full mt-4">
          <button
            type="button"
            onClick={() => sendAction("jump")}
            className="h-16 rounded-2xl bg-coral/90 text-white font-black text-xs flex flex-col items-center justify-center gap-1 shadow-[0_5px_0_#992c1e] active:translate-y-1 active:shadow-none transition-all"
          >
            <span className="text-xl">🚀</span>
            <span>{t("JUMP", "RUKA")}</span>
          </button>

          <button
            type="button"
            onClick={() => sendAction("cheer")}
            className="h-16 rounded-2xl bg-butter text-forest font-black text-xs flex flex-col items-center justify-center gap-1 shadow-[0_5px_0_#b38f22] active:translate-y-1 active:shadow-none transition-all"
          >
            <span className="text-xl">📢</span>
            <span>{t("CHEER", "SHANGWE")}</span>
          </button>

          <button
            type="button"
            onClick={() => sendAction("turbo")}
            className="h-16 rounded-2xl bg-mint text-forest font-black text-xs flex flex-col items-center justify-center gap-1 shadow-[0_5px_0_#1a8052] active:translate-y-1 active:shadow-none transition-all"
          >
            <span className="text-xl">⚡</span>
            <span>{t("TURBO", "TURBO")}</span>
          </button>
        </div>
      </main>

      {/* Controller Footer */}
      <footer className="text-center text-[11px] font-bold text-white/40 pt-2 border-t border-white/10">
        {t("Family Co-Play: Steer Nova & collect stars live on the computer screen!", "Mchezo wa Familia: Ongoza Nova na ukusanye nyota moja kwa moja kwenye skrini ya kompyuta!")}
      </footer>
    </div>
  );
}
