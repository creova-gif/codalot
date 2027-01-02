import { useEffect, useRef, useState } from "react";
import { Award, Check, Download, Printer, Sparkles, X } from "lucide-react";
import QRCode from "qrcode";
import { PASSCODE_ICONS } from "@shared/lib/icons";
import { playVictory } from "@/lib/soundFx";
import { useLang } from "@/lib/marketingLang";

interface MilestoneCertificateModalProps {
  isOpen: boolean;
  onClose: () => void;
  roomSlug: string;
  avatar: string;
  missionsCompleted: number;
  stars: number;
  concepts: string[];
  shareUrl?: string;
}

export function MilestoneCertificateModal({
  isOpen,
  onClose,
  roomSlug,
  avatar,
  missionsCompleted,
  stars,
  concepts,
  shareUrl,
}: MilestoneCertificateModalProps) {
  const { t } = useLang();
  const [qrSvg, setQrSvg] = useState<string>("");
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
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

  useEffect(() => {
    if (!isOpen) return;
    playVictory();

    const fullShareUrl = shareUrl
      ? (shareUrl.startsWith("http") ? shareUrl : `${window.location.origin}${shareUrl}`)
      : `${window.location.origin}/msimbo`;

    QRCode.toString(fullShareUrl, {
      type: "svg",
      margin: 1,
      width: 140,
      color: {
        dark: "#173E35", // Forest green
        light: "#FFFFFF",
      },
    })
      .then((svg) => setQrSvg(svg))
      .catch(() => {});
  }, [isOpen, shareUrl]);

  if (!isOpen) return null;

  const kidIconObj = PASSCODE_ICONS.find((i) => i.id === avatar);
  const avatarEmoji = kidIconObj ? kidIconObj.emoji : "🐯";

  const handlePrint = () => {
    window.print();
  };

  return (
    <div role="dialog" aria-modal="true" aria-label={t("Certificate of Achievement", "Cheti cha Mafanikio")} className="fixed inset-0 z-50 flex items-center justify-center bg-forest/80 p-4 backdrop-blur-sm print:p-0 print:bg-white">
      <div className="relative w-full max-w-2xl rounded-3xl border-4 border-butter bg-[#FFFDF5] p-6 shadow-2xl sm:p-10 print:border-8 print:border-forest print:shadow-none print:w-full print:max-w-none">
        {/* Close Button (Hidden on Print) */}
        <button
          ref={closeRef}
          onClick={onClose}
          className="absolute right-5 top-5 rounded-full bg-forest/5 p-2 text-forest/70 transition-colors hover:bg-forest/10 hover:text-forest print:hidden"
          aria-label={t("Close", "Funga")}
        >
          <X className="size-5" />
        </button>

        {/* Certificate Border & Header */}
        <div className="text-center">
          <div className="mx-auto inline-flex items-center gap-2 rounded-full bg-berry/15 px-4 py-1 text-xs font-black uppercase tracking-widest text-berry">
            <Sparkles className="size-4" /> {t("Codalot Academy", "Chuo cha Codalot")} · Hati ya Ushindi
          </div>
          <h2 className="mt-3 text-3xl font-black tracking-tight text-forest sm:text-4xl">
            {t("Certificate of Achievement", "Cheti cha Mafanikio")}
          </h2>
          <p className="mt-1 text-xs font-bold uppercase tracking-wider text-forest/50">
            {t("For outstanding curiosity, resilience & creative coding", "Kwa udadisi, uvumilivu, na programu ya ubunifu ya kupita kiasi")}
          </p>
        </div>

        {/* Recipient Details */}
        <div className="mt-6 rounded-2xl border-2 border-dashed border-forest/20 bg-cream/50 p-6 text-center">
          <p className="text-xs font-black uppercase tracking-wider text-forest/60">
            {t("This certificate is proudly awarded to:", "Cheti hiki kinapewa kwa fahari kwa:")}
          </p>
          <div className="mt-2 flex items-center justify-center gap-3">
            <span className="text-4xl">{avatarEmoji}</span>
            <span className="text-2xl font-black tracking-tight text-forest sm:text-3xl font-mono">
              {roomSlug}
            </span>
          </div>

          <p className="mt-3 text-sm font-semibold text-forest/75 max-w-lg mx-auto leading-relaxed">
            {t("for successfully mastering foundational computational thinking concepts and creating original interactive computer code!", "kwa kufanikiwa kujifunza dhana za msingi za kufikiria kama tarakilishi na kuunda msimbo halisi wa kompyuta unaoshirikiana!")}
          </p>
        </div>

        {/* Achievements Grid & QR Code */}
        <div className="mt-6 grid gap-4 sm:grid-cols-[1fr_auto] items-center">
          <div>
            <p className="text-xs font-black uppercase tracking-wider text-berry">{t("Concepts Mastered:", "Dhana Zilizojifunzwa:")}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {concepts.map((concept) => (
                <span
                  key={concept}
                  className="inline-flex items-center gap-1 rounded-full bg-mint/50 px-3 py-1 text-xs font-black text-forest"
                >
                  <Check className="size-3.5 stroke-[3]" /> {concept}
                </span>
              ))}
            </div>

            <div className="mt-4 flex items-center gap-4 text-xs font-black text-forest/70">
              <span>🌟 {missionsCompleted} {t("Quests Cleared", "Misheni Imekamilika")}</span>
              <span>⭐ {stars} {t("Stars Earned", "Nyota Zilizopatikana")}</span>
              <span>📅 {new Date().toLocaleDateString()}</span>
            </div>
          </div>

          {/* QR Code linking to Live Project */}
          <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-forest/15 bg-white p-3 shadow-inner text-center">
            {qrSvg ? (
              <div
                className="size-24 sm:size-28"
                dangerouslySetInnerHTML={{ __html: qrSvg }}
              />
            ) : (
              <div className="size-24 bg-forest/5 rounded-lg flex items-center justify-center text-xs text-forest/40">
                {t("Loading QR", "Inapakia QR")}
              </div>
            )}
            <p className="mt-1 text-[10px] font-black uppercase tracking-wider text-forest/60">
              {t("Scan to Play Live", "Changanua Kucheza Moja kwa Moja")}
            </p>
          </div>
        </div>

        {/* Action Buttons (Hidden when printing) */}
        <div className="mt-8 flex flex-wrap items-center justify-end gap-3 border-t border-forest/10 pt-5 print:hidden">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border-2 border-forest/20 px-4 py-2.5 text-xs font-black text-forest transition-colors hover:bg-forest/5"
          >
            {t("Done", "Nimemaliza")}
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 rounded-xl bg-forest px-5 py-2.5 text-xs font-black text-cream shadow-[0_3px_0_#0c241e] transition-transform hover:-translate-y-0.5"
          >
            <Printer className="size-4 text-mint" /> {t("Print Certificate", "Chapa Cheti")}
          </button>
        </div>
      </div>
    </div>
  );
}
