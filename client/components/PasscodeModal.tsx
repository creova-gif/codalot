import { useState, useEffect, useRef } from "react";
import { Sparkles, X, Check, ArrowRight, ShieldCheck, Volume2 } from "lucide-react";
import { PASSCODE_ICONS, PasscodeIcon } from "@shared/lib/icons";
import { authenticateRoom, ActiveRoomState } from "@/lib/roomSession";
import { playPop, playSnap, playVictory, playBoing } from "@/lib/soundFx";
import { useLang } from "@/lib/marketingLang";

interface PasscodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (room: ActiveRoomState) => void;
}

export function PasscodeModal({ isOpen, onClose, onSuccess }: PasscodeModalProps) {
  const { t } = useLang();
  const [mode, setMode] = useState<"login" | "create">("create");
  const [selectedIcons, setSelectedIcons] = useState<string[]>([]);
  const [category, setCategory] = useState<string>("all");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [screenReaderAnnouncement, setScreenReaderAnnouncement] = useState<string>("");

  const modalRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  // Close on Escape & trap focus
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    // Focus initial element
    setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 50);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const categories = [
    { id: "all", label: t("🌟 All", "🌟 Zote") },
    { id: "animals", label: t("🐯 Animals", "🐯 Wanyama") },
    { id: "space", label: t("🚀 Space", "🚀 Anga") },
    { id: "food", label: t("🍕 Treats", "🍕 Vitamu") },
    { id: "nature", label: t("🌻 Nature", "🌻 Asili") },
    { id: "fun", label: t("🎸 Fun", "🎸 Kucheza") },
  ];

  const filteredIcons =
    category === "all"
      ? PASSCODE_ICONS
      : PASSCODE_ICONS.filter((icon) => icon.category === category);

  const handleSelectIcon = (icon: PasscodeIcon) => {
    setErrorMsg(null);
    playPop();
    let next: string[];
    if (selectedIcons.length < 3) {
      next = [...selectedIcons, icon.id];
    } else {
      next = [selectedIcons[0], selectedIcons[1], icon.id];
    }
    setSelectedIcons(next);
    setScreenReaderAnnouncement(
      t(
        `Selected ${icon.label} for slot ${next.length}. ${3 - next.length} icons remaining.`,
        `Umechagua ${icon.label} kwa nafasi ${next.length}. Alama ${3 - next.length} zimebaki.`
      )
    );
  };

  const handleRemoveSlot = (index: number) => {
    const removedId = selectedIcons[index];
    const removedIcon = PASSCODE_ICONS.find((i) => i.id === removedId);
    setErrorMsg(null);
    playSnap();
    const next = selectedIcons.filter((_, i) => i !== index);
    setSelectedIcons(next);
    setScreenReaderAnnouncement(
      t(
        `Removed ${removedIcon?.label || "icon"} from slot ${index + 1}. ${3 - next.length} icons needed.`,
        `Umeondoa ${removedIcon?.label || "alama"} kwenye nafasi ${index + 1}. Unahitaji alama ${3 - next.length}.`
      )
    );
  };

  const handleSubmit = async () => {
    if (selectedIcons.length !== 3) {
      playBoing();
      const msg = t("Pick all 3 secret icons to unlock your room!", "Chagua alama zote 3 za siri kufungua chumba chako!");
      setErrorMsg(msg);
      setScreenReaderAnnouncement(msg);
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    setScreenReaderAnnouncement(t("Opening your secret room...", "Inafungua chumba chako cha siri..."));

    const passcode: [string, string, string] = [
      selectedIcons[0],
      selectedIcons[1],
      selectedIcons[2],
    ];

    const result = await authenticateRoom(passcode, mode, selectedIcons[0]);
    setLoading(false);

    if (result.success && result.room) {
      playVictory();
      setScreenReaderAnnouncement(t("Room unlocked successfully! Entering studio.", "Chumba kimefunguka! Unaingia studio."));
      onSuccess(result.room);
      onClose();
    } else {
      playBoing();
      const err = result.error || t("Could not find that secret code. Let's try again!", "Hatukupata msimbo huo wa siri. Jaribu tena!");
      setErrorMsg(err);
      setScreenReaderAnnouncement(err);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-forest/75 p-4 backdrop-blur-sm animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="passcode-modal-title"
      aria-describedby="passcode-modal-desc"
      ref={modalRef}
    >
      {/* Live Region for Screen Readers */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {screenReaderAnnouncement}
      </div>

      <div className="relative w-full max-w-xl rounded-3xl border-4 border-forest bg-[#FFFDF7] p-6 shadow-2xl sm:p-8">
        {/* Close Button */}
        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          className="absolute right-5 top-5 rounded-full bg-forest/5 p-2.5 text-forest/70 transition-all hover:bg-forest/15 hover:text-forest focus-visible:ring-2 focus-visible:ring-berry"
          aria-label={t("Close secret room dialog", "Funga kidirisha cha chumba cha siri")}
        >
          <X className="size-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center">
          <div className="mx-auto inline-flex items-center gap-2 rounded-full bg-mint/35 px-3.5 py-1 text-xs font-black text-forest">
            <Sparkles className="size-3.5 text-mint-dark" />
            {t("Zero-Password Kid Privacy (COPPA Safe)", "Faragha ya Mtoto Bila Nenosiri")}
          </div>
          <h2
            id="passcode-modal-title"
            className="mt-3 text-2xl font-black tracking-tight text-forest sm:text-3xl"
          >
            {mode === "create" ? t("Create Your Secret Room", "Tengeneza Chumba chako cha Siri") : t("Welcome Back! Unlock Your Room", "Karibu Tena! Fungua Chumba chako")}
          </h2>
          <p id="passcode-modal-desc" className="mt-1 text-sm font-semibold text-forest/70">
            {mode === "create"
              ? t("Choose 3 secret icons. Remember them so you can find your projects anytime!", "Chagua alama 3 za siri. Zikumbuke ili upate miradi yako wakati wowote!")
              : t("Tap your 3 secret icons to re-open your saved creations.", "Gusa alama zako 3 za siri kufungua tena kazi zako.")}
          </p>
        </div>

        {/* Mode Toggle Tabs */}
        <div className="mt-5 flex justify-center gap-2" role="tablist" aria-label={t("Room access type", "Aina ya kuingia")}>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "create"}
            onClick={() => {
              setMode("create");
              setErrorMsg(null);
            }}
            className={`rounded-full px-5 py-2 text-xs font-extrabold transition-all focus-visible:ring-2 focus-visible:ring-berry ${
              mode === "create"
                ? "bg-forest text-cream shadow-sm"
                : "border border-forest/10 bg-cream text-forest hover:bg-forest/5"
            }`}
          >
            {t("Create New Room", "Chumba Kipya")}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "login"}
            onClick={() => {
              setMode("login");
              setErrorMsg(null);
            }}
            className={`rounded-full px-5 py-2 text-xs font-extrabold transition-all focus-visible:ring-2 focus-visible:ring-berry ${
              mode === "login"
                ? "bg-forest text-cream shadow-sm"
                : "border border-forest/10 bg-cream text-forest hover:bg-forest/5"
            }`}
          >
            {t("I Already Have a Code", "Nina Msimbo Tayari")}
          </button>
        </div>

        {/* 3 Selected Slots */}
        <div
          className="mt-6 flex justify-center gap-3 sm:gap-4"
          role="group"
          aria-label={t("Selected 3-icon passcode", "Alama 3 ulizochagua")}
        >
          {[0, 1, 2].map((idx) => {
            const iconId = selectedIcons[idx];
            const icon = iconId
              ? PASSCODE_ICONS.find((i) => i.id === iconId)
              : null;

            return (
              <button
                key={idx}
                type="button"
                onClick={() => icon && handleRemoveSlot(idx)}
                aria-label={
                  icon
                    ? t(`Slot ${idx + 1}: ${icon.label}. Press to clear.`, `Nafasi ${idx + 1}: ${icon.label}. Gusa kuondoa.`)
                    : t(`Slot ${idx + 1}: Empty. Select an icon below.`, `Nafasi ${idx + 1}: Tupu. Chagua alama hapa chini.`)
                }
                className={`relative flex size-20 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 transition-all sm:size-24 focus-visible:ring-2 focus-visible:ring-berry ${
                  icon
                    ? "border-forest bg-butter/30 shadow-[0_4px_0_#122A24] hover:scale-105 active:scale-95"
                    : "border-dashed border-forest/25 bg-cream/50 hover:bg-cream/80"
                }`}
              >
                {icon ? (
                  <>
                    <span className="text-3xl sm:text-4xl" aria-hidden="true">
                      {icon.emoji}
                    </span>
                    <span className="mt-1 text-[10px] font-bold text-forest/75 truncate max-w-[80px]">
                      {icon.label}
                    </span>
                    <span
                      className="absolute -top-1.5 -right-1.5 flex size-5 items-center justify-center rounded-full bg-forest text-[10px] text-white shadow-sm"
                      aria-hidden="true"
                    >
                      ✕
                    </span>
                  </>
                ) : (
                  <span className="text-xs font-black text-forest/40">
                    {t("Icon", "Alama")} {idx + 1}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Category Filter Chips */}
        <div
          className="mt-6 flex flex-wrap justify-center gap-1.5"
          role="group"
          aria-label={t("Icon categories", "Makundi ya alama")}
        >
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={category === c.id}
              onClick={() => setCategory(c.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-all focus-visible:ring-2 focus-visible:ring-berry ${
                category === c.id
                  ? "bg-forest/15 font-black text-forest"
                  : "bg-cream text-forest/65 hover:bg-forest/5 hover:text-forest"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {/* Icon Palette Grid (Scrollable) */}
        <div
          className="mt-4 grid max-h-48 grid-cols-6 gap-2 overflow-y-auto rounded-2xl border border-forest/10 bg-cream/40 p-3 sm:grid-cols-8"
          role="group"
          aria-label={t("Icon selection grid", "Gridi ya kuchagua alama")}
        >
          {filteredIcons.map((icon) => (
            <button
              key={icon.id}
              type="button"
              onClick={() => handleSelectIcon(icon)}
              className="group flex flex-col items-center justify-center rounded-xl p-2 transition-all hover:bg-butter/50 hover:scale-110 active:scale-95 focus-visible:ring-2 focus-visible:ring-berry"
              aria-label={t(`Select ${icon.label}`, `Chagua ${icon.label}`)}
              title={icon.label}
            >
              <span className="text-2xl" aria-hidden="true">
                {icon.emoji}
              </span>
              <span className="mt-1 text-[9px] font-bold text-forest/65 truncate max-w-[48px] group-hover:text-forest">
                {icon.label}
              </span>
            </button>
          ))}
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-coral/30 bg-coral/15 p-3 text-center text-xs font-bold text-coral"
          >
            {errorMsg}
          </div>
        )}

        {/* Action Button */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-1.5 text-xs font-bold text-forest/55">
            <ShieldCheck className="size-4 text-mint-dark shrink-0" />
            <span>{t("Zero personal information collected or stored.", "Hakuna taarifa binafsi inayokusanywa wala kuhifadhiwa.")}</span>
          </div>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading || selectedIcons.length !== 3}
            className={`inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-black text-cream shadow-[0_4px_0_#0c241e] transition-all focus-visible:ring-2 focus-visible:ring-berry ${
              selectedIcons.length === 3
                ? "bg-forest hover:bg-forest-light hover:-translate-y-0.5 active:translate-y-0"
                : "bg-forest/40 cursor-not-allowed opacity-60"
            }`}
          >
            {loading ? t("Opening Room...", "Inafungua...") : mode === "create" ? t("Enter My Room", "Ingia Chumba changu") : t("Unlock Room", "Fungua Chumba")}
            <ArrowRight className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
