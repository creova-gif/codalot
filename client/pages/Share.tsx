import { useEffect, useRef, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Sparkles, ShieldCheck, ArrowRight, Blocks } from "lucide-react";
import { SharedProjectView } from "@shared/api";
import { useLang } from "@/lib/marketingLang";

export default function Share() {
  const { token } = useParams<{ token: string }>();
  const { t } = useLang();
  const [project, setProject] = useState<SharedProjectView | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function loadShared() {
      try {
        const res = await fetch(`/api/share/${token}`);
        if (!res.ok) {
          setError("missing");
          setLoading(false);
          return;
        }
        const data = await res.json();
        setProject(data);
      } catch {
        setError("network");
      } finally {
        setLoading(false);
      }
    }
    loadShared();
  }, [token]);

  // Render the kid's actual saved blocks, read-only. Blockly loads on demand
  // so the share page stays light on phones.
  useEffect(() => {
    if (!project?.workspaceXml || !stageRef.current) return;
    let disposed = false;
    let workspace: { dispose?: () => void } | null = null;
    (async () => {
      const [Blockly, { registerMsimboBlocks }, { registerSoundBlocks }] = await Promise.all([
        import("blockly"),
        import("@/lib/msimboBlocks"),
        import("@/lib/soundBlocks"),
      ]);
      if (disposed || !stageRef.current) return;
      registerMsimboBlocks();
      registerSoundBlocks();
      workspace = Blockly.inject(stageRef.current, {
        readOnly: true,
        renderer: "zelos",
        move: { scrollbars: true, drag: true, wheel: true },
        zoom: { controls: true, wheel: true, startScale: 0.85, minScale: 0.4 },
      });
      try {
        const dom = Blockly.utils.xml.textToDom(project.workspaceXml);
        Blockly.Xml.domToWorkspace(dom, workspace as never);
      } catch {
        // Workspace XML is authored by the kid — malformed XML falls back to an empty stage
      }
    })();
    return () => {
      disposed = true;
      workspace?.dispose?.();
    };
  }, [project?.workspaceXml]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center bg-cream px-4 text-center">
        <Sparkles className="size-8 animate-spin text-mint-dark" />
        <p className="mt-4 text-base font-black text-forest">{t("Loading shared creation…", "Inapakia umbumbuzi ulioshirikiwa…")}</p>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="mx-auto my-16 max-w-md rounded-3xl border-4 border-forest bg-[#FFFDF7] p-8 text-center shadow-xl">
        <span className="text-5xl">🧭</span>
        <h2 className="mt-4 text-2xl font-black text-forest">{t("Project not found", "Mradi haujapatikana")}</h2>
        <p className="mt-2 text-sm font-semibold text-forest/70">
          {error === "network"
            ? t("Network error loading this shared project.", "Hitilafu ya mtandao kupakia mradi ulioshirikiwa.")
            : t("This shared link has expired or could not be found.", "Kiungo hiki cha kushiriki kimeisha muda au hakijapatikana.")}
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-forest px-6 py-3 text-sm font-black text-cream shadow-[0_4px_0_#0c241e]"
        >
          {t("Explore Codalot", "Chunguza Codalot")} <ArrowRight className="size-4" />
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
          {t("Kid Creator Showcase", "Maonyesho ya Kiumbe Mdogo")}
        </div>
        <h1 className="mt-4 text-3xl font-black text-forest sm:text-4xl">{project.title}</h1>
        <p className="mt-2 text-base font-semibold text-forest/70">
          {t("Created with love by a young builder on Codalot!", "Imetengenezwa kwa upendo na mjenzi mdogo kwenye Codalot!")}
        </p>
      </div>

      {/* Read-Only Blocks Card */}
      <div className="mt-8 overflow-hidden rounded-3xl border-4 border-forest bg-[#FFFDF7] shadow-xl">
        <div className="flex items-center justify-between border-b-2 border-forest/10 bg-cream/70 px-6 py-3">
          <div className="flex items-center gap-2 text-sm font-black text-forest">
            <Blocks className="size-4 text-mint-dark" />
            <span>{t("Their actual blocks (read-only)", "Vitalu vyao halisi (kusoma tu)")}</span>
          </div>
        </div>

        {/* Real workspace render */}
        <div ref={stageRef} className="h-96 w-full bg-[#FFFDF7]" aria-label={t("The project's code blocks", "Vitalu vya msimbo wa mradi")} />

        {/* Safe Badge Footer */}
        <div className="flex flex-col items-center justify-between gap-4 border-t-2 border-forest/10 bg-cream/40 px-6 py-4 sm:flex-row">
          <div className="flex items-center gap-2 text-xs font-bold text-forest/60">
            <ShieldCheck className="size-4 text-mint-dark" />
            <span>{t("Zero-PII kid-safe link • No ads or trackers", "Kiungo salama bila PII • Hakuna matangazo wala wafuatiliaji")}</span>
          </div>
          <Link
            to="/msimbo"
            className="inline-flex items-center gap-1.5 text-xs font-black text-berry hover:underline"
          >
            {t("Build your own project", "Jenga mradi wako mwenyewe")} <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
