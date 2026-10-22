import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Sparkles, Play, ShieldCheck, ArrowRight, Heart } from "lucide-react";
import { SharedProjectView } from "@shared/api";

export default function Share() {
  const { token } = useParams<{ token: string }>();
  const [project, setProject] = useState<SharedProjectView | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [bubbleText, setBubbleText] = useState("");
  const [spritePos, setSpritePos] = useState({ left: 30, top: 60 });

  useEffect(() => {
    async function loadShared() {
      try {
        const res = await fetch(`/api/share/${token}`);
        if (!res.ok) {
          setError("This shared link has expired or could not be found.");
          setLoading(false);
          return;
        }
        const data = await res.json();
        setProject(data);
      } catch {
        setError("Network error loading shared project.");
      } finally {
        setLoading(false);
      }
    }
    loadShared();
  }, [token]);

  const runProject = () => {
    setPlaying(true);
    setBubbleText("🌟 Hello from my creative project!");
    setSpritePos({ left: 120, top: 50 });

    setTimeout(() => {
      setSpritePos({ left: 200, top: 70 });
      setBubbleText("🌻 Thanks for playing!");
      setPlaying(false);
    }, 2000);
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center bg-cream px-4 text-center">
        <Sparkles className="size-8 animate-spin text-mint-dark" />
        <p className="mt-4 text-base font-black text-forest">Loading shared creation...</p>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="mx-auto my-16 max-w-md rounded-3xl border-4 border-forest bg-[#FFFDF7] p-8 text-center shadow-xl">
        <span className="text-5xl">🧭</span>
        <h2 className="mt-4 text-2xl font-black text-forest">Project Not Found</h2>
        <p className="mt-2 text-sm font-semibold text-forest/70">{error || "Could not load this creation."}</p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-forest px-6 py-3 text-sm font-black text-cream shadow-[0_4px_0_#0c241e]"
        >
          Explore LittleMinds <ArrowRight className="size-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      {/* Header Banner */}
      <div className="text-center">
        <div className="inline-flex items-center gap-2 rounded-full bg-mint/30 px-4 py-1.5 text-xs font-black text-forest">
          <Sparkles className="size-4 text-mint-dark" />
          Kid Creator Showcase
        </div>
        <h1 className="mt-4 text-3xl font-black text-forest sm:text-4xl">{project.title}</h1>
        <p className="mt-2 text-base font-semibold text-forest/70">
          Created with love by a young builder on LittleMinds!
        </p>
      </div>

      {/* Playable Stage Card */}
      <div className="mt-8 overflow-hidden rounded-3xl border-4 border-forest bg-[#FFFDF7] shadow-xl">
        <div className="flex items-center justify-between border-b-2 border-forest/10 bg-cream/70 px-6 py-3">
          <div className="flex items-center gap-2 text-sm font-black text-forest">
            <span className="text-xl">🐯</span>
            <span>Player Mode (Read-Only)</span>
          </div>
          <button
            onClick={runProject}
            disabled={playing}
            className="inline-flex items-center gap-2 rounded-full bg-coral px-5 py-2 text-xs font-black text-white shadow-[0_3px_0_#A83818] transition-all hover:bg-coral/90 hover:-translate-y-0.5"
          >
            <Play className="size-3.5 fill-current" />
            {playing ? "Playing..." : "Play Project"}
          </button>
        </div>

        {/* Animation Stage */}
        <div className="relative h-64 w-full overflow-hidden bg-gradient-to-b from-[#E6F8F0] to-[#FFFDF7] p-6">
          <div
            className="absolute transition-all duration-700 ease-out text-5xl"
            style={{ left: `${spritePos.left}px`, top: `${spritePos.top}px` }}
          >
            🐯
          </div>
          {bubbleText && (
            <div
              className="absolute rounded-2xl border-2 border-forest bg-white px-4 py-2 text-xs font-black text-forest shadow-md"
              style={{ left: `${spritePos.left + 50}px`, top: `${spritePos.top - 20}px` }}
            >
              {bubbleText}
            </div>
          )}
        </div>

        {/* Safe Badge Footer */}
        <div className="flex flex-col items-center justify-between gap-4 border-t-2 border-forest/10 bg-cream/40 px-6 py-4 sm:flex-row">
          <div className="flex items-center gap-2 text-xs font-bold text-forest/60">
            <ShieldCheck className="size-4 text-mint-dark" />
            <span>Zero-PII Kid Safe Link • No Ads or Trackers</span>
          </div>
          <Link
            to="/msimbo"
            className="inline-flex items-center gap-1.5 text-xs font-black text-berry hover:underline"
          >
            Build your own project <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
