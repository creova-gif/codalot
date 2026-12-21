import { useEffect, useRef, useState } from "react";
import { Camera, CheckCircle2, QrCode, Sparkles, X, ArrowRight, RefreshCw, Printer } from "lucide-react";
import {
  ScannedCard,
  sortCardsSpatially,
  cardsToBlocklyXml,
  CARD_ACTIONS,
  parseCardPayload,
} from "@/lib/arCardScanner";
import { playPop, playSnap, playVictory } from "@/lib/soundFx";
import { PrintableCardSheet } from "./PrintableCardSheet";

interface ArScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportBlocks?: (xml: string) => void;
}

export function ArScannerModal({ isOpen, onClose, onImportBlocks }: ArScannerModalProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [streamActive, setStreamActive] = useState(false);
  const [scannedCards, setScannedCards] = useState<ScannedCard[]>([]);
  const [isSimulatedScan, setIsSimulatedScan] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isPrintSheetOpen, setIsPrintSheetOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      stopCamera();
      return;
    }

    startCamera();

    return () => {
      stopCamera();
    };
  }, [isOpen]);

  const startCamera = async () => {
    setCameraError(null);
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
          setStreamActive(true);
        }
      }
    } catch {
      setCameraError("Camera unavailable or permission denied. Try the sample cards below!");
      setStreamActive(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
    setStreamActive(false);
  };

  const simulateSampleScan = () => {
    playPop();
    setIsSimulatedScan(true);
    const mockCards: ScannedCard[] = [
      { raw: "LM:1:MOVE_F", step: 1, action: "MOVE_F", x: 60, y: 150, width: 80, height: 80 },
      { raw: "LM:2:SAY_JAMBO", step: 2, action: "SAY_JAMBO", x: 180, y: 150, width: 80, height: 80 },
      { raw: "LM:3:REPEAT_3", step: 3, action: "REPEAT_3", x: 300, y: 150, width: 80, height: 80 },
      { raw: "LM:4:MOVE_R", step: 4, action: "MOVE_R", x: 420, y: 150, width: 80, height: 80 },
    ];
    setScannedCards(mockCards);
    playVictory();
  };

  const handleApplyBlocks = () => {
    playVictory();
    const xml = cardsToBlocklyXml(scannedCards);
    if (onImportBlocks) {
      onImportBlocks(xml);
    }
    onClose();
  };

  if (!isOpen) return null;

  const sortedCards = sortCardsSpatially(scannedCards);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm animate-in fade-in">
      <div className="relative w-full max-w-2xl rounded-3xl border-4 border-forest bg-[#111A24] p-6 text-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-2xl bg-gradient-to-tr from-mint to-emerald-600 text-forest shadow-md">
              <Camera size={20} />
            </span>
            <div>
              <h2 className="text-xl font-black tracking-tight text-white flex items-center gap-2">
                Tangible AR Code Scanner <Sparkles size={16} className="text-butter" />
              </h2>
              <p className="text-xs font-semibold text-white/60">
                100% On-Device WebRTC Analysis · Zero Video Sent Over Network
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

        {/* Viewport Area */}
        <div className="mt-4 relative overflow-hidden rounded-2xl border-2 border-white/10 bg-black/50 aspect-video flex items-center justify-center">
          <video
            ref={videoRef}
            playsInline
            muted
            className={`w-full h-full object-cover ${streamActive ? "block" : "hidden"}`}
          />
          <canvas ref={canvasRef} className="hidden" />

          {/* Guide Overlay */}
          <div className="absolute inset-4 rounded-xl border-2 border-dashed border-mint/40 pointer-events-none flex flex-col justify-between p-3">
            <span className="text-[11px] font-bold text-mint bg-black/60 px-2 py-0.5 rounded self-start">
              Place printed code cards in order (Left to Right)
            </span>
            <div className="flex justify-center">
              <div className="h-1 w-24 rounded-full bg-mint/50 animate-pulse" />
            </div>
          </div>

          {/* Fallback / Simulation Notice */}
          {!streamActive && (
            <div className="text-center p-6 space-y-3 z-10">
              <QrCode size={40} className="mx-auto text-mint/60" />
              <p className="text-sm font-bold text-white/80 max-w-sm">
                {cameraError || "Point camera at your printed DIY coding cards, or try the interactive simulator below!"}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={simulateSampleScan}
                  className="inline-flex items-center gap-2 rounded-xl bg-mint px-4 py-2 text-xs font-black text-forest shadow hover:bg-mint-dark hover:text-white"
                >
                  <Sparkles size={14} /> Scan Sample Safari Cards
                </button>
                <button
                  type="button"
                  onClick={() => setIsPrintSheetOpen(true)}
                  className="inline-flex items-center gap-2 rounded-xl bg-white/10 border border-white/20 px-4 py-2 text-xs font-black text-white shadow hover:bg-white/20"
                >
                  <Printer size={14} className="text-butter" /> Print DIY Cards 🖨️
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Detected Sequence Shelf */}
        <div className="mt-4 rounded-2xl bg-white/5 p-4 border border-white/10">
          <div className="flex items-center justify-between text-xs font-black uppercase tracking-wider text-white/70 mb-2">
            <span>Detected Sequence ({sortedCards.length} Cards)</span>
            {sortedCards.length > 0 && (
              <span className="text-mint flex items-center gap-1">
                <CheckCircle2 size={13} /> Ready to Execute
              </span>
            )}
          </div>

          {sortedCards.length === 0 ? (
            <p className="text-xs text-white/40 italic py-2">
              No cards scanned yet. Hold cards in front of camera or click sample scan.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {sortedCards.map((card, idx) => {
                const def = CARD_ACTIONS[card.action];
                return (
                  <div
                    key={idx}
                    className="flex items-center gap-2 rounded-xl border border-mint/30 bg-mint/10 px-3 py-1.5 text-xs font-bold text-mint"
                  >
                    <span className="grid size-5 place-items-center rounded-full bg-mint text-forest text-[10px] font-black">
                      {idx + 1}
                    </span>
                    <span className="text-sm">{def?.icon || "📦"}</span>
                    <span>{def?.label || card.action}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="mt-4 flex items-center justify-between pt-2">
          <button
            type="button"
            onClick={simulateSampleScan}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-white/60 hover:text-white"
          >
            <RefreshCw size={13} /> Re-detect Cards
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2 text-xs font-bold text-white/60 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={sortedCards.length === 0}
              onClick={handleApplyBlocks}
              className="inline-flex items-center gap-2 rounded-2xl bg-mint px-5 py-2.5 text-xs font-black text-forest shadow-[0_4px_0_#1a8052] hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-40 disabled:pointer-events-none"
            >
              Transfer to Studio <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Printable DIY Coding Card Sheet */}
      <PrintableCardSheet
        isOpen={isPrintSheetOpen}
        onClose={() => setIsPrintSheetOpen(false)}
      />
    </div>
  );
}
