import { useEffect, useRef, useState } from "react";
import { Music, Play, Square, Volume2, Sparkles, X } from "lucide-react";
import {
  ChiptuneStepSequencer,
  NoteName,
  DrumType,
  playChiptuneNote,
  playChiptuneDrum,
  unlockAudioContext,
} from "@/lib/soundStudio";

interface SoundStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const NOTES: NoteName[] = ["C5", "A4", "G4", "E4", "D4", "C4"];
const DRUMS: DrumType[] = ["hihat", "snare", "kick"];

export function SoundStudioModal({ isOpen, onClose }: SoundStudioModalProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [bpm, setBpm] = useState(120);

  // 8 steps grid for melody and drums
  const [melodyGrid, setMelodyGrid] = useState<(NoteName | null)[]>([
    "C4", null, "E4", "G4", "A4", "G4", "E4", "D4",
  ]);
  const [drumGrid, setDrumGrid] = useState<(DrumType | null)[]>([
    "kick", "hihat", "snare", "hihat", "kick", "hihat", "snare", "hihat",
  ]);

  const sequencerRef = useRef<ChiptuneStepSequencer | null>(null);

  useEffect(() => {
    sequencerRef.current = new ChiptuneStepSequencer(bpm);
    sequencerRef.current.setStepCallback((step) => {
      setCurrentStep(step);
    });

    return () => {
      if (sequencerRef.current) sequencerRef.current.stop();
    };
  }, []);

  useEffect(() => {
    if (sequencerRef.current) {
      sequencerRef.current.setPattern(melodyGrid, drumGrid);
    }
  }, [melodyGrid, drumGrid]);

  if (!isOpen) return null;

  const togglePlay = () => {
    unlockAudioContext();
    if (isPlaying) {
      sequencerRef.current?.stop();
      setIsPlaying(false);
      setCurrentStep(0);
    } else {
      sequencerRef.current?.setPattern(melodyGrid, drumGrid);
      sequencerRef.current?.start();
      setIsPlaying(true);
    }
  };

  const handleNoteCellClick = (stepIndex: number, note: NoteName) => {
    unlockAudioContext();
    playChiptuneNote(note, 0.2);
    setMelodyGrid((prev) => {
      const next = [...prev];
      next[stepIndex] = next[stepIndex] === note ? null : note;
      return next;
    });
  };

  const handleDrumCellClick = (stepIndex: number, drum: DrumType) => {
    unlockAudioContext();
    playChiptuneDrum(drum, 0.2);
    setDrumGrid((prev) => {
      const next = [...prev];
      next[stepIndex] = next[stepIndex] === drum ? null : drum;
      return next;
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in">
      <div className="relative w-full max-w-2xl rounded-3xl border-4 border-forest bg-[#161B26] p-6 text-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-2xl bg-gradient-to-tr from-purple-500 to-indigo-500 text-white shadow-md">
              <Music size={20} />
            </span>
            <div>
              <h2 className="text-xl font-black tracking-tight text-white flex items-center gap-2">
                8-Bit Sound Studio <Sparkles size={16} className="text-butter" />
              </h2>
              <p className="text-xs font-semibold text-white/60">
                Pentatonic Scale Locked · 100% Procedural Synthesizer
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid size-8 place-items-center rounded-full bg-white/10 text-white/70 hover:bg-white/20 hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        {/* Sequencer Grid */}
        <div className="mt-6 space-y-4">
          {/* Melody Rows */}
          <div>
            <div className="mb-2 text-xs font-black uppercase tracking-wider text-purple-400">
              Melody Synthesizer (Pentatonic)
            </div>
            <div className="space-y-1.5">
              {NOTES.map((note) => (
                <div key={note} className="flex items-center gap-2">
                  <span className="w-8 text-right font-mono text-xs font-bold text-white/50">
                    {note}
                  </span>
                  <div className="grid grid-cols-8 gap-1.5 flex-1">
                    {Array.from({ length: 8 }).map((_, stepIdx) => {
                      const isActive = melodyGrid[stepIdx] === note;
                      const isCurrent = isPlaying && currentStep === stepIdx;
                      return (
                        <button
                          key={stepIdx}
                          type="button"
                          onClick={() => handleNoteCellClick(stepIdx, note)}
                          className={`h-7 rounded-lg transition-all ${
                            isActive
                              ? "bg-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.6)]"
                              : "bg-white/5 hover:bg-white/10"
                          } ${isCurrent ? "ring-2 ring-butter scale-105" : ""}`}
                        />
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Drum Rows */}
          <div className="pt-2 border-t border-white/10">
            <div className="mb-2 text-xs font-black uppercase tracking-wider text-amber-400">
              8-Bit Drums & Noise
            </div>
            <div className="space-y-1.5">
              {DRUMS.map((drum) => (
                <div key={drum} className="flex items-center gap-2">
                  <span className="w-8 text-right font-mono text-[10px] font-bold text-white/50 uppercase">
                    {drum.slice(0, 3)}
                  </span>
                  <div className="grid grid-cols-8 gap-1.5 flex-1">
                    {Array.from({ length: 8 }).map((_, stepIdx) => {
                      const isActive = drumGrid[stepIdx] === drum;
                      const isCurrent = isPlaying && currentStep === stepIdx;
                      return (
                        <button
                          key={stepIdx}
                          type="button"
                          onClick={() => handleDrumCellClick(stepIdx, drum)}
                          className={`h-7 rounded-lg transition-all ${
                            isActive
                              ? "bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.6)]"
                              : "bg-white/5 hover:bg-white/10"
                          } ${isCurrent ? "ring-2 ring-butter scale-105" : ""}`}
                        />
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Play Controls */}
        <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={togglePlay}
              className={`inline-flex items-center gap-2 rounded-2xl px-6 py-2.5 text-sm font-black text-white shadow-lg transition-transform active:scale-95 ${
                isPlaying
                  ? "bg-rose-500 hover:bg-rose-600"
                  : "bg-emerald-500 hover:bg-emerald-600"
              }`}
            >
              {isPlaying ? <Square size={16} /> : <Play size={16} />}
              {isPlaying ? "Pause Beat" : "Play Beat"}
            </button>
            <span className="text-xs font-bold text-white/60">
              BPM: {bpm} (Savanna Groove)
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-white/10 px-4 py-2 text-xs font-bold text-white hover:bg-white/20"
          >
            Keep in Background
          </button>
        </div>
      </div>
    </div>
  );
}
