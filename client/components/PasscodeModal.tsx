import { useState } from "react";
import { Sparkles, X, Check, ArrowRight, ShieldCheck } from "lucide-react";
import { PASSCODE_ICONS, PasscodeIcon } from "@shared/lib/icons";
import { authenticateRoom, ActiveRoomState } from "@/lib/roomSession";
import { playPop, playSnap, playVictory, playBoing } from "@/lib/soundFx";

interface PasscodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (room: ActiveRoomState) => void;
}

export function PasscodeModal({ isOpen, onClose, onSuccess }: PasscodeModalProps) {
  const [mode, setMode] = useState<"login" | "create">("create");
  const [selectedIcons, setSelectedIcons] = useState<string[]>([]);
  const [category, setCategory] = useState<string>("all");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const categories = [
    { id: "all", label: "🌟 All" },
    { id: "animals", label: "🐯 Animals" },
    { id: "space", label: "🚀 Space" },
    { id: "food", label: "🍕 Treats" },
    { id: "nature", label: "🌻 Nature" },
    { id: "fun", label: "🎸 Fun" },
  ];

  const filteredIcons =
    category === "all"
      ? PASSCODE_ICONS
      : PASSCODE_ICONS.filter((icon) => icon.category === category);

  const handleSelectIcon = (iconId: string) => {
    setErrorMsg(null);
    playPop();
    if (selectedIcons.length < 3) {
      setSelectedIcons([...selectedIcons, iconId]);
    } else {
      // Replace last icon
      setSelectedIcons([selectedIcons[0], selectedIcons[1], iconId]);
    }
  };

  const handleRemoveSlot = (index: number) => {
    setErrorMsg(null);
    playSnap();
    setSelectedIcons(selectedIcons.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (selectedIcons.length !== 3) {
      playBoing();
      setErrorMsg("Pick all 3 secret icons to unlock your room!");
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    const passcode: [string, string, string] = [
      selectedIcons[0],
      selectedIcons[1],
      selectedIcons[2],
    ];

    const result = await authenticateRoom(passcode, mode, selectedIcons[0]);
    setLoading(false);

    if (result.success && result.room) {
      playVictory();
      onSuccess(result.room);
      onClose();
    } else {
      playBoing();
      setErrorMsg(result.error || "Something went wrong. Let's try again!");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-forest/70 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-xl rounded-3xl border-4 border-forest bg-[#FFFDF7] p-6 shadow-2xl sm:p-8">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-5 top-5 rounded-full bg-forest/5 p-2 text-forest/70 transition-colors hover:bg-forest/10 hover:text-forest"
          aria-label="Close"
        >
          <X className="size-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center">
          <div className="mx-auto inline-flex items-center gap-2 rounded-full bg-mint/30 px-3.5 py-1 text-xs font-black text-forest">
            <Sparkles className="size-3.5 text-mint-dark" />
            Zero-Password Kid Privacy (COPPA Safe)
          </div>
          <h2 className="mt-3 text-2xl font-black tracking-tight text-forest sm:text-3xl">
            {mode === "create" ? "Create Your Secret Room" : "Welcome Back! Unlock Your Room"}
          </h2>
          <p className="mt-1 text-sm font-semibold text-forest/70">
            {mode === "create"
              ? "Choose 3 secret icons. Remember them so you can find your projects anytime!"
              : "Tap your 3 secret icons to re-open your saved creations."}
          </p>
        </div>

        {/* Mode Toggle Tabs */}
        <div className="mt-5 flex justify-center gap-2">
          <button
            onClick={() => {
              setMode("create");
              setErrorMsg(null);
            }}
            className={`rounded-full px-5 py-2 text-xs font-extrabold transition-all ${
              mode === "create"
                ? "bg-forest text-cream shadow-sm"
                : "border border-forest/10 bg-cream text-forest hover:bg-forest/5"
            }`}
          >
            Create New Room
          </button>
          <button
            onClick={() => {
              setMode("login");
              setErrorMsg(null);
            }}
            className={`rounded-full px-5 py-2 text-xs font-extrabold transition-all ${
              mode === "login"
                ? "bg-forest text-cream shadow-sm"
                : "border border-forest/10 bg-cream text-forest hover:bg-forest/5"
            }`}
          >
            I Already Have a Code
          </button>
        </div>

        {/* 3 Selected Slots */}
        <div className="mt-6 flex justify-center gap-3 sm:gap-4">
          {[0, 1, 2].map((idx) => {
            const iconId = selectedIcons[idx];
            const icon = iconId
              ? PASSCODE_ICONS.find((i) => i.id === iconId)
              : null;

            return (
              <div
                key={idx}
                onClick={() => icon && handleRemoveSlot(idx)}
                className={`relative flex size-20 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 transition-all sm:size-24 ${
                  icon
                    ? "border-forest bg-butter/30 shadow-[0_4px_0_#122A24] hover:scale-105"
                    : "border-dashed border-forest/25 bg-cream/50"
                }`}
              >
                {icon ? (
                  <>
                    <span className="text-3xl sm:text-4xl">{icon.emoji}</span>
                    <span className="mt-1 text-[10px] font-bold text-forest/75 truncate max-w-[80px]">
                      {icon.label}
                    </span>
                    <span className="absolute -top-1.5 -right-1.5 flex size-5 items-center justify-center rounded-full bg-forest text-[10px] text-white">
                      ✕
                    </span>
                  </>
                ) : (
                  <span className="text-xs font-black text-forest/35">
                    Icon {idx + 1}
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* Category Filter Chips */}
        <div className="mt-6 flex flex-wrap justify-center gap-1.5">
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setCategory(c.id)}
              className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                category === c.id
                  ? "bg-forest/15 text-forest"
                  : "bg-cream text-forest/60 hover:bg-forest/5 hover:text-forest"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {/* Icon Palette Grid (Scrollable) */}
        <div className="mt-4 grid max-h-48 grid-cols-6 gap-2 overflow-y-auto rounded-2xl border border-forest/10 bg-cream/40 p-3 sm:grid-cols-8">
          {filteredIcons.map((icon) => (
            <button
              key={icon.id}
              type="button"
              onClick={() => handleSelectIcon(icon.id)}
              className="group flex flex-col items-center justify-center rounded-xl p-2 transition-all hover:bg-butter/50 hover:scale-110 active:scale-95"
              title={icon.label}
            >
              <span className="text-2xl">{icon.emoji}</span>
              <span className="mt-1 text-[9px] font-bold text-forest/60 truncate max-w-[48px] group-hover:text-forest">
                {icon.label}
              </span>
            </button>
          ))}
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div className="mt-4 rounded-xl bg-coral/15 p-3 text-center text-xs font-bold text-coral">
            {errorMsg}
          </div>
        )}

        {/* Action Button */}
        <div className="mt-6 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-bold text-forest/50">
            <ShieldCheck className="size-4 text-mint-dark" />
            <span>No email or password needed</span>
          </div>

          <button
            onClick={handleSubmit}
            disabled={loading || selectedIcons.length !== 3}
            className={`inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-black text-cream shadow-[0_4px_0_#0c241e] transition-all ${
              selectedIcons.length === 3
                ? "bg-forest hover:bg-forest-light hover:-translate-y-0.5"
                : "bg-forest/40 cursor-not-allowed opacity-60"
            }`}
          >
            {loading ? "Opening Room..." : mode === "create" ? "Enter My Room" : "Unlock Room"}
            <ArrowRight className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
