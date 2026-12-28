import React, { useEffect, useMemo, useRef } from "react";
import QRCode from "qrcode";
import {
  Printer,
  X,
  Sparkles,
  Award,
  CheckCircle2,
  ExternalLink,
  ShieldCheck,
} from "lucide-react";
import { PASSCODE_ICONS } from "@shared/lib/icons";
import { formatCertificateDate } from "@/lib/parentBridge";
import { playVictory } from "@/lib/soundFx";
import { useLang } from "@/lib/marketingLang";

export interface ExplorerCertificateProps {
  isOpen?: boolean;
  onClose?: () => void;
  roomSlug: string;
  avatar: string;
  stars: number;
  missionsCompleted: number;
  concepts?: string[];
  date?: string | Date;
  shareUrl?: string;
  className?: string;
}

/**
 * Generates an SVG path string from a QR code payload synchronously.
 * Zero-latency, works offline, prints crisp vector paths.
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
 * Official Codalot Gold Foil Seal Component
 * Rendered with vector scallop teeth, metallic gold gradients, embossed laurels and ribbons.
 */
export function GoldFoilSeal({ className = "size-28" }: { className?: string }) {
  return (
    <div className={`relative flex flex-col items-center select-none ${className}`} data-testid="gold-foil-seal">
      <svg
        viewBox="0 0 140 140"
        className="w-full h-full drop-shadow-md"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="goldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFF2A3" />
            <stop offset="30%" stopColor="#E5A93C" />
            <stop offset="70%" stopColor="#C48817" />
            <stop offset="100%" stopColor="#8A5A00" />
          </linearGradient>
          <radialGradient id="foilShine" cx="35%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#FFFDE6" stopOpacity="0.8" />
            <stop offset="50%" stopColor="#E5A93C" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#8A5A00" stopOpacity="0.9" />
          </radialGradient>
          <filter id="sealEmboss" x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow dx="0" dy="1" stdDeviation="1" floodColor="#422900" floodOpacity="0.5" />
          </filter>
        </defs>

        {/* Ribbon Tails Beneath the Seal */}
        <path
          d="M48 98 L36 135 L58 126 L70 134 L66 102 Z"
          fill="#B87B10"
          stroke="#7A4E00"
          strokeWidth="1.5"
        />
        <path
          d="M92 98 L104 135 L82 126 L70 134 L74 102 Z"
          fill="#946107"
          stroke="#7A4E00"
          strokeWidth="1.5"
        />

        {/* 24-point Scallop Medallion Outer Ring */}
        <circle cx="70" cy="70" r="58" fill="url(#goldGradient)" stroke="#8A5A00" strokeWidth="2" />

        {/* Radiating Notches */}
        <g stroke="#FFF6BD" strokeWidth="1.5" opacity="0.6">
          {Array.from({ length: 24 }).map((_, i) => (
            <line
              key={i}
              x1="70"
              y1="16"
              x2="70"
              y2="20"
              transform={`rotate(${i * 15} 70 70)`}
            />
          ))}
        </g>

        {/* Inner Ring with Dotted Border */}
        <circle cx="70" cy="70" r="48" fill="url(#foilShine)" stroke="#FFF3A8" strokeWidth="2" />
        <circle
          cx="70"
          cy="70"
          r="44"
          fill="none"
          stroke="#8A5A00"
          strokeWidth="1.5"
          strokeDasharray="2 3"
        />

        {/* Embossed Text in Circular Arc */}
        <path id="sealTextPath" d="M 28,70 A 42,42 0 1,1 112,70" fill="none" />
        <text fontSize="7.5" fontWeight="900" fill="#4B3304" letterSpacing="1.2">
          <textPath href="#sealTextPath" startOffset="50%" textAnchor="middle">
            ★ CODALOT ACADEMY ★
          </textPath>
        </text>

        {/* Lower Arc Text */}
        <path id="sealBottomTextPath" d="M 112,70 A 42,42 0 0,1 28,70" fill="none" />
        <text fontSize="6.5" fontWeight="900" fill="#4B3304" letterSpacing="1.5">
          <textPath href="#sealBottomTextPath" startOffset="50%" textAnchor="middle">
            OFFICIAL GOLD SEAL
          </textPath>
        </text>

        {/* Center Star & Crown Emblem */}
        <g transform="translate(70, 70) scale(1.15)">
          {/* 8-point Faceted Center Star */}
          <polygon
            points="0,-16 4,-5 16,-4 7,4 10,16 0,9 -10,16 -7,4 -16,-4 -4,-5"
            fill="url(#goldGradient)"
            stroke="#593900"
            strokeWidth="1"
          />
          <circle cx="0" cy="0" r="4" fill="#FFFBE3" stroke="#8A5A00" strokeWidth="1" />
        </g>
      </svg>
    </div>
  );
}

export function ExplorerCertificate({
  isOpen = true,
  onClose,
  roomSlug,
  avatar,
  stars,
  missionsCompleted,
  concepts = ["Sequencing", "Loops", "Variables & State"],
  date,
  shareUrl,
  className = "",
}: ExplorerCertificateProps) {
  const { t } = useLang();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen || !onClose) return;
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

  const iconObj = PASSCODE_ICONS.find((i) => i.id === avatar);
  const avatarEmoji = iconObj ? iconObj.emoji : "🐯";
  const formattedDate = formatCertificateDate(date);

  const fullShareUrl = useMemo(() => {
    if (!shareUrl) {
      return typeof window !== "undefined"
        ? `${window.location.origin}/msimbo`
        : "https://codalot.app/msimbo";
    }
    if (shareUrl.startsWith("http")) return shareUrl;
    return typeof window !== "undefined"
      ? `${window.location.origin}${shareUrl}`
      : `https://codalot.app${shareUrl}`;
  }, [shareUrl]);

  const qrData = useMemo(() => generateQrPath(fullShareUrl), [fullShareUrl]);

  const handlePrint = () => {
    playVictory();
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  if (!isOpen) return null;

  const certificateContent = (
    <div
      id="explorer-certificate-print-area"
      data-testid="explorer-certificate"
      className={`relative mx-auto w-full max-w-[960px] bg-[#FCFAF3] text-forest p-6 sm:p-10 border-[10px] border-double border-forest rounded-[28px] shadow-2xl overflow-hidden print:border-[8px] print:rounded-none print:shadow-none print:p-8 print:w-full print:max-w-none print:m-0 ${className}`}
      style={{
        boxSizing: "border-box",
      }}
    >
      {/* Ornate Inner Border Line */}
      <div className="pointer-events-none absolute inset-3 rounded-[20px] border-2 border-butter/80 print:inset-2" />

      {/* Decorative Safari Corner Icons */}
      <div className="absolute top-5 left-5 text-xl opacity-75 print:opacity-100 select-none">🧭</div>
      <div className="absolute top-5 right-5 text-xl opacity-75 print:opacity-100 select-none">🌿</div>
      <div className="absolute bottom-5 left-5 text-xl opacity-75 print:opacity-100 select-none">🐾</div>
      <div className="absolute bottom-5 right-5 text-xl opacity-75 print:opacity-100 select-none">⭐</div>

      {/* Close button for interactive modal view (hidden on print) */}
      {onClose && (
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label={t("Close Certificate", "Funga Cheti")}
          className="absolute right-6 top-6 rounded-full bg-forest/5 p-2 text-forest/70 transition-colors hover:bg-forest/15 hover:text-forest print:hidden z-10"
        >
          <X className="size-5" />
        </button>
      )}

      {/* Header Banner */}
      <div className="text-center pt-2">
        <div className="inline-flex items-center gap-2 rounded-full bg-butter/30 px-4 py-1 text-xs font-black uppercase tracking-[0.2em] text-forest">
          <Sparkles className="size-3.5 text-berry" /> {t("Codalot Safari Academy", "Chuo cha Safari cha Codalot")} · Hati ya Ushindi
        </div>

        <h1 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-black tracking-[-0.04em] text-forest uppercase font-serif">
          {t("Official Safari Explorer", "Mchunguzi Rasmi wa Safari")}
        </h1>
        <p className="mt-1 text-xs sm:text-sm font-bold uppercase tracking-[0.25em] text-berry">
          {t("Graduation Diploma of Computational Thinking", "Stashahada ya Uhitimu ya Kufikiria Tarakilishi")}
        </p>
      </div>

      {/* Recipient Section */}
      <div className="mt-6 sm:mt-8 text-center">
        <p className="text-xs font-black uppercase tracking-[0.18em] text-forest/60">
          {t("This certifies that code explorer", "Hii inathibitisha kwamba mchunguzi wa programu")}
        </p>

        <div className="mt-3 inline-flex items-center justify-center gap-3 rounded-2xl bg-[#F6F2E2] px-6 py-2.5 border-2 border-forest/15 shadow-sm">
          <span className="text-4xl sm:text-5xl select-none" role="img" aria-label={avatar}>
            {avatarEmoji}
          </span>
          <span
            data-testid="certificate-room-slug"
            className="text-2xl sm:text-3xl lg:text-4xl font-black font-mono tracking-tight text-forest"
          >
            {roomSlug}
          </span>
        </div>

        <p className="mx-auto mt-4 max-w-2xl text-xs sm:text-sm font-semibold leading-relaxed text-forest/80">
          {t(
            "has demonstrated extraordinary curiosity, problem-solving, and creative persistence on the Codalot coding safari—mastering fundamental algorithms, sequencing instructions, and building original interactive projects!",
            "ameonyesha udadisi wa kupita kiasi, kutatua matatizo, na uvumilivu wa ubunifu kwenye safari ya programu ya Codalot—akijifunza kanuni za msingi, kupanga maagizo, na kujenga miradi ya kushirikiana ya kipekee!"
          )}
        </p>
      </div>

      {/* Achievement Stats & Gold Foil Seal Row */}
      <div className="mt-6 sm:mt-8 grid grid-cols-1 sm:grid-cols-3 items-center gap-6 border-t-2 border-b-2 border-dashed border-forest/20 py-5">
        {/* Missions & Stars Collected */}
        <div className="text-center sm:text-left space-y-1 sm:pl-4">
          <p className="text-[11px] font-black uppercase tracking-wider text-berry">{t("Safari Milestones", "Hatua za Safari")}</p>
          <div className="flex items-center justify-center sm:justify-start gap-2 text-forest font-black">
            <span className="text-lg">🏆</span>
            <span data-testid="certificate-missions-completed" className="text-sm font-extrabold">
              {`${missionsCompleted} ${t("Missions Completed", "Misheni Imekamilika")}`}
            </span>
          </div>
          <div className="flex items-center justify-center sm:justify-start gap-2 text-forest font-black">
            <span className="text-lg">⭐</span>
            <span data-testid="certificate-total-stars" className="text-sm font-extrabold">
              {`${stars} ${t("Stars Collected", "Nyota Zilizokusanywa")}`}
            </span>
          </div>
        </div>

        {/* Center Gold Foil Seal */}
        <div className="flex justify-center">
          <GoldFoilSeal className="size-28 sm:size-32" />
        </div>

        {/* Concepts Mastered Tags */}
        <div className="text-center sm:text-right sm:pr-4">
          <p className="text-[11px] font-black uppercase tracking-wider text-berry mb-1.5">
            {t("Concepts Mastered", "Dhana Zilizojifunzwa")}
          </p>
          <div className="flex flex-wrap justify-center sm:justify-end gap-1.5">
            {concepts.map((concept) => (
              <span
                key={concept}
                className="inline-flex items-center gap-1 rounded-full bg-mint/50 px-2.5 py-0.5 text-[11px] font-black text-forest border border-forest/10"
              >
                <CheckCircle2 className="size-3 text-forest" />
                {concept}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Footer: Date, Signatures, and Shareable QR Code */}
      <div className="mt-6 sm:mt-7 grid grid-cols-1 sm:grid-cols-3 items-end gap-5">
        {/* Award Date & Signatures */}
        <div className="text-center sm:text-left sm:pl-4">
          <p className="text-[10px] font-black uppercase tracking-wider text-forest/50">{t("Date of Award", "Tarehe ya Tuzo")}</p>
          <p data-testid="certificate-date" className="text-sm font-black text-forest font-serif">
            {formattedDate}
          </p>
          <div className="mt-3 border-t border-forest/30 pt-1 w-36 mx-auto sm:mx-0">
            <p className="font-serif italic text-xs font-bold text-forest/80">Nova the Cheetah</p>
            <p className="text-[9px] font-black uppercase tracking-wider text-forest/50">
              {t("Lead Safari Guide", "Kiongozi Mkuu wa Safari")}
            </p>
          </div>
        </div>

        {/* Verified Verification Badge */}
        <div className="text-center">
          <div className="inline-flex flex-col items-center gap-1 text-forest/70">
            <div className="border-t border-forest/30 pt-1 w-40 mx-auto">
              <p className="font-serif italic text-xs font-bold text-forest/80">Codalot Code Council</p>
              <p className="text-[9px] font-black uppercase tracking-wider text-forest/50">
                {t("Seal of Verification", "Muhuri wa Uthibitisho")}
              </p>
            </div>
          </div>
        </div>

        {/* Shareable Vector QR Code */}
        <div className="flex flex-col items-center sm:items-end sm:pr-4">
          <div
            data-testid="certificate-qr-code"
            className="flex flex-col items-center rounded-xl border border-forest/20 bg-white p-2 shadow-inner"
          >
            <svg
              viewBox={`0 0 ${qrData.size} ${qrData.size}`}
              className="size-20 sm:size-24"
              shapeRendering="crispEdges"
              aria-label={`QR Code linking to ${fullShareUrl}`}
            >
              <rect width={qrData.size} height={qrData.size} fill="#ffffff" />
              <path d={qrData.path} fill="#19352D" />
            </svg>
            <span className="mt-1 text-[9px] font-black uppercase tracking-wider text-forest/70">
              {t("Scan to Play Live", "Changanua Kucheza Moja kwa Moja")}
            </span>
          </div>
        </div>
      </div>

      {/* Interactive Print and Action Controls (Always hidden on print) */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-forest/15 pt-5 print:hidden">
        <div className="flex items-center gap-2 text-xs font-bold text-forest/60">
          <ShieldCheck className="size-4 text-forest" />
          <span>{t("8.5×11 / A4 Landscape Print Ready · Zero Personal Info", "8.5×11 / A4 Tayari Kuchapishwa Kwa Mlalo · Hakuna Taarifa Binafsi")}</span>
        </div>

        <div className="flex items-center gap-3">
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border-2 border-forest/20 px-4 py-2.5 text-xs font-black text-forest transition-colors hover:bg-forest/5"
            >
              {t("Close", "Funga")}
            </button>
          )}

          <button
            type="button"
            data-testid="print-certificate-button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 rounded-xl bg-forest px-5 py-2.5 text-xs font-black text-cream shadow-[0_4px_0_#0c241e] transition-transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
          >
            <Printer className="size-4 text-mint" />
            <span>{t("Print Certificate 🖨️", "Chapa Cheti 🖨️")}</span>
          </button>
        </div>
      </div>

      {/* Embedded CSS for flawless print layout */}
      <style>{`
        @media print {
          @page {
            size: letter landscape;
            margin: 0.3in;
          }
          body {
            background: #ffffff !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          body * {
            visibility: hidden;
          }
          #explorer-certificate-print-area,
          #explorer-certificate-print-area * {
            visibility: visible;
          }
          #explorer-certificate-print-area {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
            margin: 0 !important;
            box-shadow: none !important;
            page-break-inside: avoid !important;
            background-color: #FCFAF3 !important;
          }
          .print\\:hidden {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );

  // If used as a modal overlay (when onClose is provided or within modal context)
  if (onClose) {
    return (
      <div role="dialog" aria-modal="true" aria-label={t("Explorer certificate", "Cheti cha mchunguzi")} className="fixed inset-0 z-50 flex items-center justify-center bg-forest/80 p-3 sm:p-6 backdrop-blur-sm overflow-y-auto print:p-0 print:bg-white print:static print:inset-auto">
        <div className="my-auto w-full max-w-[980px]">{certificateContent}</div>
      </div>
    );
  }

  return certificateContent;
}
