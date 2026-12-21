import { useEffect, useState } from "react";
import { Sparkles, Volume2, VolumeX, X, ArrowRight, ArrowLeft } from "lucide-react";
import { StoryQuest, narrateDialogue } from "@/lib/storyQuestEngine";
import { playPop, playSnap } from "@/lib/soundFx";

interface StoryQuestModalProps {
  quest: StoryQuest | null;
  isOpen: boolean;
  language: "en" | "sw";
  onClose: () => void;
  onStartMission: () => void;
}

export function StoryQuestModal({
  quest,
  isOpen,
  language,
  onClose,
  onStartMission,
}: StoryQuestModalProps) {
  const [dialogueIndex, setDialogueIndex] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setDialogueIndex(0);
    }
  }, [isOpen, quest]);

  if (!isOpen || !quest) return null;

  const currentDialogue = quest.dialogues[dialogueIndex] || quest.dialogues[0];
  const totalDialogues = quest.dialogues.length;
  const isLast = dialogueIndex === totalDialogues - 1;

  const handleSpeak = () => {
    playPop();
    setIsSpeaking(true);
    narrateDialogue(currentDialogue.text[language], language, () => {
      setIsSpeaking(false);
    });
  };

  const handleNext = () => {
    playSnap();
    if (isLast) {
      onStartMission();
      onClose();
    } else {
      setDialogueIndex((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    playSnap();
    if (dialogueIndex > 0) {
      setDialogueIndex((prev) => prev - 1);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm animate-in fade-in">
      <div className="relative w-full max-w-xl rounded-3xl border-4 border-forest bg-[#141E28] p-6 text-white shadow-2xl">
        {/* Top Header Capsule */}
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-butter/20 px-2.5 py-0.5 text-xs font-black text-butter flex items-center gap-1">
              <Sparkles size={12} /> {quest.title[language]}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid size-8 place-items-center rounded-full bg-white/10 text-white/70 hover:bg-white/20 hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        {/* Setting Tagline */}
        <p className="mt-2 text-xs font-semibold text-white/50">
          📍 {quest.setting[language]}
        </p>

        {/* Comic Dialogue Frame */}
        <div className="mt-5 rounded-2xl bg-[#0D151D] p-5 border border-white/10 relative">
          {/* Character Header */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <span className="grid size-12 place-items-center rounded-2xl bg-amber-500/20 text-3xl border border-amber-500/30 shadow-inner">
                {currentDialogue.avatarEmoji}
              </span>
              <div>
                <h3 className="text-base font-black text-amber-400">
                  {currentDialogue.characterName[language]}
                </h3>
                <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold text-white/60 uppercase">
                  {currentDialogue.emotion}
                </span>
              </div>
            </div>

            {/* Read Aloud Trigger */}
            <button
              type="button"
              onClick={handleSpeak}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-all ${
                isSpeaking
                  ? "bg-purple-600 text-white animate-pulse"
                  : "bg-white/10 text-white/80 hover:bg-white/20"
              }`}
            >
              <Volume2 size={14} /> {isSpeaking ? "Speaking..." : "Read Aloud"}
            </button>
          </div>

          {/* Speech Bubble */}
          <div className="relative rounded-2xl bg-white/10 p-4 border border-white/15">
            <p className="text-base font-semibold leading-relaxed text-white">
              “{currentDialogue.text[language]}”
            </p>

            {/* Dual Language Caption */}
            <p className="mt-3 text-xs italic text-white/50 border-t border-white/10 pt-2">
              {language === "en" ? currentDialogue.text.sw : currentDialogue.text.en}
            </p>
          </div>
        </div>

        {/* Navigation Step Footer */}
        <div className="mt-5 flex items-center justify-between pt-2">
          <div className="flex items-center gap-1">
            {quest.dialogues.map((_, idx) => (
              <span
                key={idx}
                className={`h-2 rounded-full transition-all ${
                  dialogueIndex === idx ? "w-6 bg-mint" : "w-2 bg-white/20"
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            {dialogueIndex > 0 && (
              <button
                type="button"
                onClick={handlePrev}
                className="inline-flex items-center gap-1 rounded-xl bg-white/10 px-3 py-2 text-xs font-bold text-white hover:bg-white/20"
              >
                <ArrowLeft size={13} /> Back
              </button>
            )}

            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 rounded-2xl bg-mint px-5 py-2.5 text-xs font-black text-forest shadow-[0_4px_0_#1a8052] hover:-translate-y-0.5 active:translate-y-0"
            >
              <span>{isLast ? "Begin Mission!" : "Next Clue"}</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
