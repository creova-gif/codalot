import React, { useEffect, useMemo, useRef } from "react";
import QRCode from "qrcode";
import {
  Printer,
  Scissors,
  QrCode,
  Compass,
  Sparkles,
  ArrowUp,
  ArrowRight,
  ArrowLeft,
  Repeat,
  MessageCircle,
  X,
  CheckCircle2,
  HelpCircle,
} from "lucide-react";

/**
 * Tangible Coding Card Action Payload Schema:
 * `LM:<step>:<action>`
 * Example: `LM:1:MOVE_F`
 */
export function formatCardPayload(step: number, action: string): string {
  return `LM:${step}:${action}`;
}

/**
 * Parses raw barcode/QR payload: `LM:<step>:<action>`
 */
export function parseCardPayload(raw: string): { step: number; action: string } | null {
  if (!raw || typeof raw !== "string") return null;
  if (!raw.startsWith("LM:")) return null;
  const parts = raw.split(":");
  if (parts.length < 3) return null;
  const step = parseInt(parts[1], 10);
  const action = parts[2]?.trim();
  if (isNaN(step) || step <= 0 || !action) return null;
  return { step, action };
}

export interface PrintableCardDefinition {
  id: string;
  step: number;
  action: string;
  payload: string;
  labelEn: string;
  labelSw: string;
  category: "motion" | "loop" | "speech";
  iconName: "arrow-up" | "arrow-right" | "arrow-left" | "repeat" | "message-circle" | "sparkles";
  iconEmoji: string;
  accentColor: string;
  badgeBg: string;
  summaryEn: string;
  summarySw: string;
}

/**
 * Pre-defined Tangible Coding Cards (6 to 8 cards)
 * Formatted for standard letter / A4 paper printout.
 */
export const PRINTABLE_CARDS: PrintableCardDefinition[] = [
  {
    id: "card-1-move-f",
    step: 1,
    action: "MOVE_F",
    payload: formatCardPayload(1, "MOVE_F"),
    labelEn: "Move Forward",
    labelSw: "Sogea Mbele",
    category: "motion",
    iconName: "arrow-up",
    iconEmoji: "⬆️",
    accentColor: "#287359", // Mint dark
    badgeBg: "#B9E8CD",
    summaryEn: "Move 1 step ahead",
    summarySw: "Piga hatua 1 mbele",
  },
  {
    id: "card-2-move-r",
    step: 2,
    action: "MOVE_R",
    payload: formatCardPayload(2, "MOVE_R"),
    labelEn: "Move Right",
    labelSw: "Sogea Kulia",
    category: "motion",
    iconName: "arrow-right",
    iconEmoji: "➡️",
    accentColor: "#2E806B", // Leaf deep
    badgeBg: "#CFE9DB",
    summaryEn: "Slide 1 step to the right",
    summarySw: "Pinda upande wa kulia",
  },
  {
    id: "card-3-turn-l",
    step: 3,
    action: "TURN_L",
    payload: formatCardPayload(3, "TURN_L"),
    labelEn: "Turn Left",
    labelSw: "Pinda Kushoto",
    category: "motion",
    iconName: "arrow-left",
    iconEmoji: "⬅️",
    accentColor: "#E3A72F", // Sunflower deep
    badgeBg: "#FFF1D0",
    summaryEn: "Turn 90° towards left",
    summarySw: "Pinda kushoto kwa nyuzi 90",
  },
  {
    id: "card-4-repeat-3",
    step: 4,
    action: "REPEAT_3",
    payload: formatCardPayload(4, "REPEAT_3"),
    labelEn: "Repeat 3 Times",
    labelSw: "Rudia Mara 3",
    category: "loop",
    iconName: "repeat",
    iconEmoji: "🔁",
    accentColor: "#823A7B", // Berry deep
    badgeBg: "#E9C5F3",
    summaryEn: "Loop code sequence 3x",
    summarySw: "Rudia maagizo haya mara 3",
  },
  {
    id: "card-5-say-jambo",
    step: 5,
    action: "SAY_JAMBO",
    payload: formatCardPayload(5, "SAY_JAMBO"),
    labelEn: "Say Jambo!",
    labelSw: "Sema Jambo!",
    category: "speech",
    iconName: "message-circle",
    iconEmoji: "💬",
    accentColor: "#E86755", // Clay
    badgeBg: "#FFD9D0",
    summaryEn: "Greet friends: 'Jambo!'",
    summarySw: "Salimia kwa furaha: 'Jambo!'",
  },
  {
    id: "card-6-say-asante",
    step: 6,
    action: "SAY_ASANTE",
    payload: formatCardPayload(6, "SAY_ASANTE"),
    labelEn: "Say Asante!",
    labelSw: "Sema Asante!",
    category: "speech",
    iconName: "sparkles",
    iconEmoji: "🌟",
    accentColor: "#A83818", // Terracotta
    badgeBg: "#FFE1CC",
    summaryEn: "Express thanks: 'Asante!'",
    summarySw: "Toa shukrani: 'Asante sana!'",
  },
  {
    id: "card-7-move-f-trek",
    step: 7,
    action: "MOVE_F",
    payload: formatCardPayload(7, "MOVE_F"),
    labelEn: "Move Forward",
    labelSw: "Sogea Mbele",
    category: "motion",
    iconName: "arrow-up",
    iconEmoji: "⬆️",
    accentColor: "#173E35", // Forest
    badgeBg: "#CFE9DB",
    summaryEn: "Continue safari forward",
    summarySw: "Endelea safari mbele",
  },
  {
    id: "card-8-repeat-loop",
    step: 8,
    action: "REPEAT_3",
    payload: formatCardPayload(8, "REPEAT_3"),
    labelEn: "Repeat 3 Times",
    labelSw: "Rudia Mara 3",
    category: "loop",
    iconName: "repeat",
    iconEmoji: "🔁",
    accentColor: "#B751A9", // Pressed berry
    badgeBg: "#E9C5F3",
    summaryEn: "Loop next safari routine 3x",
    summarySw: "Rudia mlolongo huu mara 3",
  },
];

/**
 * Generates an SVG path string from a QR code payload synchronously.
 * Zero-lag, works offline, crisp in vector prints.
 */
export function generateQrPath(payload: string): { path: string; size: number } {
  try {
    const qr = QRCode.create(payload, { errorCorrectionLevel: "M" });
    const size = qr.modules.size;
    let d = "";
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (qr.modules.get(x, y)) {
          d += `M${x + 1},${y + 1}h1v1h-1z `;
        }
      }
    }
    return { path: d, size: size + 2 };
  } catch {
    return { path: "", size: 23 };
  }
}

/**
 * Synchronous Vector QR Code Component
 */
export function CardQrCode({ payload, className }: { payload: string; className?: string }) {
  const qrData = useMemo(() => generateQrPath(payload), [payload]);

  return (
    <svg
      viewBox={`0 0 ${qrData.size} ${qrData.size}`}
      className={className || "size-full"}
      shapeRendering="crispEdges"
      aria-label={`QR Code for ${payload}`}
    >
      <rect width={qrData.size} height={qrData.size} fill="#ffffff" />
      <path d={qrData.path} fill="#19352D" />
    </svg>
  );
}

/**
 * Barcode line representation for card footer
 */
function CardBarcodeStrip({ payload }: { payload: string }) {
  return (
    <div className="flex items-center gap-[2px] h-3 px-1 py-0.5 bg-white/80 rounded border border-neutral-300">
      {payload.split("").map((char, idx) => {
        const code = char.charCodeAt(0);
        const width = (code % 3) + 1;
        return (
          <div
            key={idx}
            className="bg-neutral-800 h-full"
            style={{ width: `${width}px` }}
          />
        );
      })}
    </div>
  );
}

export interface PrintableCardSheetProps {
  isOpen?: boolean;
  onClose?: () => void;
  cards?: PrintableCardDefinition[];
  title?: string;
}

export function PrintableCardSheet({
  isOpen,
  onClose,
  cards = PRINTABLE_CARDS,
  title = "Codalot Tangible Code Cards Kit",
}: PrintableCardSheetProps) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (isOpen === false || !onClose) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      previouslyFocused?.focus();
    };
  }, [isOpen, onClose]);

  if (isOpen === false) return null;

  const handlePrint = () => {
    window.print();
  };

  const renderIcon = (card: PrintableCardDefinition) => {
    switch (card.iconName) {
      case "arrow-up":
        return <ArrowUp className="size-8 stroke-[3]" style={{ color: card.accentColor }} />;
      case "arrow-right":
        return <ArrowRight className="size-8 stroke-[3]" style={{ color: card.accentColor }} />;
      case "arrow-left":
        return <ArrowLeft className="size-8 stroke-[3]" style={{ color: card.accentColor }} />;
      case "repeat":
        return <Repeat className="size-8 stroke-[3]" style={{ color: card.accentColor }} />;
      case "message-circle":
        return <MessageCircle className="size-8 stroke-[3]" style={{ color: card.accentColor }} />;
      case "sparkles":
        return <Sparkles className="size-8 stroke-[3]" style={{ color: card.accentColor }} />;
      default:
        return <span className="text-3xl">{card.iconEmoji}</span>;
    }
  };

  return (
    <div role="dialog" aria-modal="true" aria-label={title} className="printable-kit-wrapper fixed inset-0 z-50 overflow-y-auto bg-black/70 backdrop-blur-sm p-4 sm:p-6 print:static print:inset-auto print:p-0 print:bg-white print:overflow-visible">
      {/* Print CSS Specific Injection */}
      <style>{`
        @media print {
          @page {
            size: letter portrait;
            margin: 0.35in;
          }
          html, body {
            background: #ffffff !important;
            color: #000000 !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          .printable-kit-wrapper {
            position: static !important;
            inset: auto !important;
            background: #ffffff !important;
            backdrop-filter: none !important;
            padding: 0 !important;
            margin: 0 !important;
            overflow: visible !important;
          }
          .no-print, header, nav, footer, .modal-backdrop {
            display: none !important;
          }
          .printable-sheet-surface {
            max-width: 100% !important;
            width: 100% !important;
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
            margin: 0 !important;
            background: #ffffff !important;
          }
          .printable-card-grid {
            display: grid !important;
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
            gap: 12px !important;
            page-break-inside: avoid !important;
          }
          .printable-card-item {
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `}</style>

      {/* Main Container Sheet */}
      <div className="printable-sheet-surface relative mx-auto w-full max-w-4xl rounded-3xl border-4 border-forest/20 bg-[#FFFDF7] p-6 shadow-2xl print:border-none print:shadow-none print:p-0">
        {/* Screen-Only Control Toolbar */}
        <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-forest/10 pb-4">
          <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-2xl bg-forest text-mint shadow-md">
              <Scissors className="size-6" />
            </span>
            <div>
              <h1 className="text-xl font-black tracking-tight text-forest sm:text-2xl flex items-center gap-2">
                {title} <Sparkles className="size-5 text-coral" />
              </h1>
              <p className="text-xs font-semibold text-forest/70">
                Printable DIY Cutouts for Standard Paper (Letter / A4) · Bilingual English & Swahili
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {onClose && (
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                className="rounded-xl border-2 border-forest/20 px-4 py-2 text-xs font-bold text-forest transition-colors hover:bg-forest/5"
              >
                Close
              </button>
            )}
            <button
              type="button"
              onClick={handlePrint}
              className="print-trigger inline-flex items-center gap-2 rounded-2xl bg-forest px-5 py-2.5 text-sm font-black text-cream shadow-[0_4px_0_#0c241e] transition-transform hover:-translate-y-0.5 active:translate-y-0"
            >
              <Printer className="size-4 text-mint" /> Print Cards 🖨️
            </button>
          </div>
        </div>

        {/* Paper Sheet Header (Visible on print & screen) */}
        <div className="mb-4 rounded-2xl border-2 border-forest/15 bg-white p-4 shadow-sm text-forest print:mb-3 print:p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="rounded-lg bg-forest p-1.5 text-mint">
                <Compass className="size-4" />
              </span>
              <div>
                <span className="text-[11px] font-black uppercase tracking-wider text-forest/80">
                  CODALOT ACADEMY · KIT YA KADI ZA MSIMBO WA SAFARI
                </span>
                <h2 className="text-sm sm:text-base font-black text-forest">
                  Tangible Physical Code Cards · Kadi za Kushika na Kusoma
                </h2>
              </div>
            </div>
            <div className="text-right text-[10px] font-bold text-forest/70 hidden sm:block print:block">
              <p className="flex items-center justify-end gap-1">
                <Scissors className="size-3" /> Cut along dashed lines
              </p>
              <p>Kata kufuata mistari ya doti</p>
            </div>
          </div>

          {/* Quick Instructions Row */}
          <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-3 gap-2 text-[10px] font-semibold text-forest/80 border-t border-forest/10 pt-2">
            <div className="flex items-center gap-1.5">
              <span className="grid size-4 place-items-center rounded-full bg-forest text-cream text-[9px] font-black">
                1
              </span>
              <span><strong>Cut:</strong> Snip each card with scissors</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="grid size-4 place-items-center rounded-full bg-forest text-cream text-[9px] font-black">
                2
              </span>
              <span><strong>Arrange:</strong> Line cards up left-to-right</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="grid size-4 place-items-center rounded-full bg-forest text-cream text-[9px] font-black">
                3
              </span>
              <span><strong>Scan:</strong> Use WebRTC AR Camera to run code!</span>
            </div>
          </div>
        </div>

        {/* Card Grid (2 Columns, Standard Cutout Ratio) */}
        <div className="printable-card-grid grid grid-cols-1 sm:grid-cols-2 gap-4 print:grid-cols-2 print:gap-3">
          {cards.map((card) => (
            <div
              key={card.id}
              className="printable-card-item relative flex flex-col justify-between rounded-2xl border-2 border-dashed border-neutral-400 bg-white p-3.5 shadow-sm transition-all hover:border-forest hover:shadow-md print:border-neutral-500 print:shadow-none"
              style={{
                minHeight: "220px",
              }}
            >
              {/* Scissors Cutting Marker Tags */}
              <div className="absolute -top-2.5 left-4 flex items-center gap-1 bg-white px-1.5 text-[9px] font-bold text-neutral-500 print:text-black">
                <Scissors className="size-2.5" />
                <span>CUT HERE / KATA HAPA</span>
              </div>
              <div className="absolute -bottom-2.5 right-4 flex items-center gap-1 bg-white px-1.5 text-[9px] font-bold text-neutral-500 print:text-black">
                <Scissors className="size-2.5" />
              </div>

              {/* Card Header: Safari Explorer Badge & Step Indicator */}
              <div className="flex items-center justify-between border-b border-neutral-200 pb-2">
                <div className="flex items-center gap-1.5">
                  <div
                    className="flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-black tracking-wider uppercase"
                    style={{
                      backgroundColor: card.badgeBg,
                      color: card.accentColor,
                    }}
                  >
                    <Compass className="size-3" />
                    <span>Safari Explorer</span>
                  </div>
                  <span className="text-[10px] font-bold text-neutral-500">
                    Step {card.step} · Hatua {card.step}
                  </span>
                </div>

                <span className="grid size-6 place-items-center rounded-full bg-forest text-cream text-xs font-black shadow-sm">
                  #{card.step}
                </span>
              </div>

              {/* Card Body: Visual Icon + Bilingual Labels */}
              <div className="my-2.5 flex items-center gap-3">
                {/* Visual Icon Badge */}
                <div
                  className="grid size-14 shrink-0 place-items-center rounded-2xl border-2 shadow-inner"
                  style={{
                    backgroundColor: card.badgeBg,
                    borderColor: `${card.accentColor}40`,
                  }}
                >
                  {renderIcon(card)}
                </div>

                {/* Text Labels */}
                <div className="flex-1 min-w-0">
                  <h3 className="text-base font-black tracking-tight text-forest leading-tight">
                    {card.labelEn}
                  </h3>
                  <p className="text-xs font-bold text-forest/75 italic">
                    {card.labelSw}
                  </p>
                  <p className="mt-0.5 text-[10px] font-medium text-neutral-500 truncate">
                    {card.summaryEn} · {card.summarySw}
                  </p>
                </div>
              </div>

              {/* Card Footer: Machine Readable QR & Standard Code Barcode */}
              <div className="flex items-center justify-between rounded-xl bg-neutral-50 p-2 border border-neutral-200">
                {/* QR Code Container with High Contrast Margin */}
                <div className="flex items-center gap-2">
                  <div className="size-14 shrink-0 rounded-lg border border-neutral-300 bg-white p-1 shadow-sm">
                    <CardQrCode payload={card.payload} className="size-full" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[9px] font-bold uppercase tracking-wider text-neutral-500">
                      Standard Code
                    </span>
                    <span className="font-mono text-xs font-black text-forest">
                      {card.payload}
                    </span>
                    <span className="text-[8px] font-semibold text-neutral-400">
                      AR Ready · Zero PII
                    </span>
                  </div>
                </div>

                {/* Decorative Visual Barcode */}
                <div className="flex flex-col items-end gap-1">
                  <CardBarcodeStrip payload={card.payload} />
                  <span className="text-[8px] font-mono text-neutral-400">
                    LM-KID-KIT
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Paper Sheet Footer (Visible on print & screen) */}
        <div className="mt-4 flex flex-wrap items-center justify-between border-t border-forest/10 pt-3 text-[10px] font-bold text-forest/60 print:mt-3 print:pt-2">
          <span>© Codalot Tangible Learning Kit · Safe for Classrooms & Homes</span>
          <span className="font-mono">Payload Format: LM:&lt;step&gt;:&lt;action&gt;</span>
        </div>
      </div>
    </div>
  );
}

export default PrintableCardSheet;
