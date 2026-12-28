import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowRight, Check, PartyPopper, School, Users } from "lucide-react";
import { getClassInfo, joinClass } from "@/lib/classSession";
import { getActiveRoom, setRoomClass, ActiveRoomState } from "@/lib/roomSession";
import { PasscodeModal } from "@/components/PasscodeModal";
import { PASSCODE_ICONS } from "@shared/lib/icons";
import { playPop, playSnap, playVictory } from "@/lib/soundFx";
import { useLang } from "@/lib/marketingLang";
import type { ClassInfoResponse } from "@shared/api";

type JoinStep = "enter-code" | "confirm" | "done";

export default function Join() {
  const { t } = useLang();
  const { code: urlCode } = useParams<{ code?: string }>();
  const [step, setStep] = useState<JoinStep>(urlCode ? "confirm" : "enter-code");
  const [codeInput, setCodeInput] = useState(urlCode ?? "");
  const [classInfo, setClassInfo] = useState<ClassInfoResponse | null>(null);
  const [activeRoom, setActiveRoom] = useState<ActiveRoomState | null>(() => getActiveRoom());
  const [passcodeOpen, setPasscodeOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [joinedClassName, setJoinedClassName] = useState<string | null>(null);

  const avatarEmoji = PASSCODE_ICONS.find((i) => i.id === activeRoom?.avatar)?.emoji ?? "🐯";

  useEffect(() => {
    if (urlCode && step === "confirm" && !classInfo) {
      void lookupCode(urlCode);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlCode]);

  async function lookupCode(code: string) {
    const trimmed = code.trim().toLowerCase();
    if (!trimmed) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const info = await getClassInfo(trimmed);
      setClassInfo(info);
      setCodeInput(info.code);
      setStep("confirm");
    } catch (err: any) {
      setErrorMsg(err.message || t("No class found with that code.", "Hakuna darasa kwa msimbo huo."));
      setStep("enter-code");
    } finally {
      setLoading(false);
    }
  }

  async function finishJoin(room: ActiveRoomState) {
    if (!classInfo) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await joinClass(classInfo.code, room.token);
      setRoomClass(classInfo.code);
      setActiveRoom(getActiveRoom());
      setJoinedClassName(res.className);
      playVictory();
      setStep("done");
    } catch (err: any) {
      setErrorMsg(err.message || t("Could not join the class.", "Imeshindikana kujiunga na darasa."));
    } finally {
      setLoading(false);
    }
  }

  const handleSubmitCode = () => {
    playSnap();
    void lookupCode(codeInput);
  };

  const handleRoomSuccess = (room: ActiveRoomState) => {
    setPasscodeOpen(false);
    setActiveRoom(room);
    void finishJoin(room);
  };

  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-3xl flex-col items-center justify-center px-6 py-16 text-center">
      {step === "enter-code" && (
        <div className="w-full max-w-md rounded-[28px] bg-white p-8 shadow-xl">
          <span className="mx-auto mb-4 grid size-14 place-items-center rounded-2xl bg-mint/60 text-3xl">
            🏫
          </span>
          <h1 className="text-2xl font-black text-forest">{t("Join your class", "Jiunge na darasa lako")}</h1>
          <p className="mt-2 text-sm font-semibold text-forest/70">
            {t("Type the class code from the board — it looks like", "Andika msimbo wa darasa kutoka ubaoni — unaonekana kama")} <span className="font-mono">baobab-42</span>
          </p>
          <input
            value={codeInput}
            onChange={(e) => setCodeInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSubmitCode()}
            placeholder={t("class code", "msimbo wa darasa")}
            aria-label={t("Class code", "Msimbo wa darasa")}
            autoCapitalize="none"
            autoCorrect="off"
            className="mt-6 w-full rounded-2xl border-2 border-forest/15 bg-cream/60 px-4 py-3 text-center font-mono text-lg font-bold text-forest outline-none focus:border-berry"
            data-testid="class-code-input"
          />
          {errorMsg && <p className="mt-3 text-sm font-bold text-coral" role="alert">{errorMsg}</p>}
          <button
            onClick={handleSubmitCode}
            disabled={loading || !codeInput.trim()}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-forest px-6 py-3 text-sm font-black text-cream transition hover:bg-forest/90 disabled:opacity-50"
          >
            {loading ? t("Checking…", "Inatafuta…") : t("Find my class", "Tafuta darasa langu")} <ArrowRight className="size-4" />
          </button>
        </div>
      )}

      {step === "confirm" && classInfo && (
        <div className="w-full max-w-md rounded-[28px] bg-white p-8 shadow-xl">
          <span className="mx-auto mb-4 grid size-14 place-items-center rounded-2xl bg-butter/60 text-3xl">
            <School className="size-7 text-forest" />
          </span>
          <h1 className="text-2xl font-black text-forest">{classInfo.name}</h1>
          <p className="mt-2 flex items-center justify-center gap-2 text-sm font-semibold text-forest/70">
            <Users className="size-4" /> {classInfo.memberCount} {t("explorers already inside", "wachunguzi wamo ndani")}
          </p>

          {errorMsg && <p className="mt-4 text-sm font-bold text-coral" role="alert">{errorMsg}</p>}

          {activeRoom ? (
            <div className="mt-6 space-y-3">
              <button
                onClick={() => { playPop(); void finishJoin(activeRoom); }}
                disabled={loading}
                className="flex w-full items-center justify-center gap-3 rounded-2xl bg-forest px-6 py-3 text-sm font-black text-cream transition hover:bg-forest/90 disabled:opacity-50"
              >
                <span className="text-xl">{avatarEmoji}</span>
                {loading ? t("Joining…", "Inajiunga…") : t(`Continue as ${activeRoom.roomSlug}`, `Endelea kama ${activeRoom.roomSlug}`)}
              </button>
              <button
                onClick={() => { playSnap(); setPasscodeOpen(true); }}
                className="w-full rounded-2xl border-2 border-forest/15 px-6 py-3 text-sm font-black text-forest transition hover:border-berry"
              >
                {t("Not you? Use different explorer icons", "Sio wewe? Tumia alama nyingine")}
              </button>
            </div>
          ) : (
            <button
              onClick={() => { playPop(); setPasscodeOpen(true); }}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-forest px-6 py-3 text-sm font-black text-cream transition hover:bg-forest/90"
            >
              {t("Pick your 3 secret icons", "Chagua alama zako 3 za siri")} <ArrowRight className="size-4" />
            </button>
          )}
        </div>
      )}

      {step === "done" && (
        <div className="w-full max-w-md rounded-[28px] bg-white p-8 shadow-xl">
          <span className="mx-auto mb-4 grid size-14 place-items-center rounded-2xl bg-mint text-3xl">
            <PartyPopper className="size-7 text-forest" />
          </span>
          <h1 className="text-2xl font-black text-forest">{t("Karibu! You're in!", "Karibu! Umeingia!")}</h1>
          <p className="mt-2 text-sm font-semibold text-forest/70">
            {avatarEmoji} {activeRoom?.roomSlug} {t("joined", "amejiunga na")} <strong>{joinedClassName}</strong>. {t("Your teacher can now cheer you on.", "Mwalimu wako anaweza kukupa moyo sasa.")}
          </p>
          <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-mint/40 px-4 py-2 text-xs font-black text-forest">
            <Check className="size-4" /> {t("Class plaza unlocked — classmates appear in your world", "Uwanja wa darasa umefunguka — wenzie wataonekana katika ulimwengu wako")}
          </div>
          <Link
            to="/msimbo"
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-forest px-6 py-3 text-sm font-black text-cream transition hover:bg-forest/90"
          >
            {t("Open the studio", "Fungua studio")} <ArrowRight className="size-4" />
          </Link>
        </div>
      )}

      <PasscodeModal
        isOpen={passcodeOpen}
        onClose={() => setPasscodeOpen(false)}
        onSuccess={handleRoomSuccess}
      />
    </div>
  );
}
