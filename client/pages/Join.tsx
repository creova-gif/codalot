import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowRight, Check, PartyPopper, School, Users } from "lucide-react";
import { getClassInfo, joinClass } from "@/lib/classSession";
import { getActiveRoom, setRoomClass, ActiveRoomState } from "@/lib/roomSession";
import { PasscodeModal } from "@/components/PasscodeModal";
import { PASSCODE_ICONS } from "@shared/lib/icons";
import { playPop, playSnap, playVictory } from "@/lib/soundFx";
import type { ClassInfoResponse } from "@shared/api";

type JoinStep = "enter-code" | "confirm" | "done";

export default function Join() {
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
      setErrorMsg(err.message || "No class found with that code.");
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
      setErrorMsg(err.message || "Could not join the class.");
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
    <main className="mx-auto flex min-h-[70vh] w-full max-w-3xl flex-col items-center justify-center px-6 py-16 text-center">
      {step === "enter-code" && (
        <div className="w-full max-w-md rounded-[28px] bg-white p-8 shadow-xl">
          <span className="mx-auto mb-4 grid size-14 place-items-center rounded-2xl bg-mint/60 text-3xl">
            🏫
          </span>
          <h1 className="text-2xl font-black text-forest">Join your class</h1>
          <p className="mt-2 text-sm font-semibold text-forest/70">
            Type the class code from the board — it looks like <span className="font-mono">baobab-42</span>
          </p>
          <input
            value={codeInput}
            onChange={(e) => setCodeInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSubmitCode()}
            placeholder="class code"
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
            {loading ? "Checking…" : "Find my class"} <ArrowRight className="size-4" />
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
            <Users className="size-4" /> {classInfo.memberCount} explorers already inside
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
                {loading ? "Joining…" : `Continue as ${activeRoom.roomSlug}`}
              </button>
              <button
                onClick={() => { playSnap(); setPasscodeOpen(true); }}
                className="w-full rounded-2xl border-2 border-forest/15 px-6 py-3 text-sm font-black text-forest transition hover:border-berry"
              >
                Not you? Use different explorer icons
              </button>
            </div>
          ) : (
            <button
              onClick={() => { playPop(); setPasscodeOpen(true); }}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-forest px-6 py-3 text-sm font-black text-cream transition hover:bg-forest/90"
            >
              Pick your 3 secret icons <ArrowRight className="size-4" />
            </button>
          )}
        </div>
      )}

      {step === "done" && (
        <div className="w-full max-w-md rounded-[28px] bg-white p-8 shadow-xl">
          <span className="mx-auto mb-4 grid size-14 place-items-center rounded-2xl bg-mint text-3xl">
            <PartyPopper className="size-7 text-forest" />
          </span>
          <h1 className="text-2xl font-black text-forest">Karibu! You're in!</h1>
          <p className="mt-2 text-sm font-semibold text-forest/70">
            {avatarEmoji} {activeRoom?.roomSlug} joined <strong>{joinedClassName}</strong>. Your teacher can now cheer you on.
          </p>
          <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-mint/40 px-4 py-2 text-xs font-black text-forest">
            <Check className="size-4" /> Class plaza unlocked — classmates appear in your world
          </div>
          <Link
            to="/msimbo"
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-forest px-6 py-3 text-sm font-black text-cream transition hover:bg-forest/90"
          >
            Open the studio <ArrowRight className="size-4" />
          </Link>
        </div>
      )}

      <PasscodeModal
        isOpen={passcodeOpen}
        onClose={() => setPasscodeOpen(false)}
        onSuccess={handleRoomSuccess}
      />
    </main>
  );
}
