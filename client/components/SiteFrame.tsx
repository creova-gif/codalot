import { ArrowUpRight, Languages, Lightbulb, Menu, Sparkles, Volume2, VolumeX, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { ActiveRoomState, getActiveRoom, subscribeRoom } from "@/lib/roomSession";
import { isSoundMuted, toggleSoundMuted } from "@/lib/soundFx";
import { MarketingLangProvider, useLang } from "@/lib/marketingLang";
import { PASSCODE_ICONS } from "@shared/lib/icons";
import { OfflineBanner } from "@/components/OfflineBanner";

const MARKETING_ROUTES = ["/", "/schools", "/for-parents", "/open-source", "/mission", "/about", "/privacy", "/terms"];

const navigation = [
  { label: "For kids", sw: "Kwa watoto", to: "/learn" },
  { label: "For parents", sw: "Kwa wazazi", to: "/for-parents" },
  { label: "For schools", sw: "Kwa shule", to: "/schools" },
  { label: "Open source", sw: "Chanzo wazi", to: "/open-source" },
  { label: "Our mission", sw: "Dhamira yetu", to: "/mission" },
];

const appNavigation = [
  { label: "Msimbo Studio", sw: "Msimbo Studio", to: "/msimbo" },
  { label: "Join class", sw: "Jiunge na darasa", to: "/join" },
  { label: "Parent dashboard", sw: "Dashibodi ya mzazi", to: "/parents" },
  { label: "Teacher console", sw: "Konsoli ya mwalimu", to: "/teach" },
  { label: "App checkup", sw: "Ukaguzi wa app", to: "/audit" },
];

const pageMetadata: Record<string, { title: string; description: string }> = {
  "/": {
    title: "Codalot | Every kid can build the world they live in",
    description: "Free, open-source coding for kids 5–19 — offline-first, in English and Kiswahili, on the phone your family already has.",
  },
  "/schools": {
    title: "For Schools & Districts | Codalot",
    description: "Coding that every kid can reach and every school can trust — zero-PII class codes, live teacher console, free forever.",
  },
  "/for-parents": {
    title: "For Parents | Codalot",
    description: "Screen time that sends home a report card — no ads, no strangers, no accounts. See what your child builds and learns.",
  },
  "/open-source": {
    title: "Open Source | Codalot",
    description: "MIT-licensed and built in public — fork it, teach it, ship fixes back upstream.",
  },
  "/mission": {
    title: "Our Mission — SDG 4 | Codalot",
    description: "Every child, a builder of their digital world. Aligned to UN SDG 4 — quality education.",
  },
  "/privacy": {
    title: "Privacy & Safety | Codalot",
    description: "Zero-PII by design — no names, no emails, no ads, no tracking. How Codalot keeps kids safe.",
  },
  "/terms": {
    title: "Terms of Service | Codalot",
    description: "Plain-language terms for a free, open-source learning playground — passcode responsibility, shared projects, MIT license.",
  },
  "/onboarding": {
    title: "Start Exploring | Codalot",
    description: "Choose a language, follow a spark, and start making something that feels like you.",
  },
  "/learn": {
    title: "Explore & Make | Codalot",
    description: "Explore creative coding missions, maker projects, puzzles, and playful challenges for kids.",
  },
  "/audit": {
    title: "App Checkup Studio | Codalot",
    description: "A kid-friendly way to find clues, improve an app, and build with care.",
  },
  "/msimbo": {
    title: "Msimbo Arusha | Codalot",
    description: "A bilingual Blockly adventure where young builders learn coding through Arusha stories and missions.",
  },
  "/parents": {
    title: "Parent Dashboard | Codalot",
    description: "A privacy-first parent view for supporting a child's creative learning journey.",
  },
  "/about": {
    title: "Our Story | Codalot",
    description: "Meet Codalot, a creative learning playground for curious kids.",
  },
};

function usePageMetadata() {
  const { pathname } = useLocation();

  useEffect(() => {
    const metadata = pageMetadata[pathname] ?? {
      title: "Codalot | Code a lot. Dream a lot.",
      description: "A creative learning playground for curious kids.",
    };
    document.title = metadata.title;

    const updateMeta = (key: string, attribute: "name" | "property", content: string) => {
      let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
      if (!element) {
        element = document.createElement("meta");
        element.setAttribute(attribute, key);
        document.head.appendChild(element);
      }
      element.content = content;
    };

    updateMeta("description", "name", metadata.description);
    updateMeta("og:title", "property", metadata.title);
    updateMeta("og:description", "property", metadata.description);
    updateMeta("twitter:title", "name", metadata.title);
    updateMeta("twitter:description", "name", metadata.description);

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = `${window.location.origin}${pathname}`;
  }, [pathname]);
}

function LangToggle() {
  const { lang, setLang } = useLang();
  return (
    <div
      className="flex items-center rounded-full border border-forest/10 bg-cream/90 p-1"
      role="group"
      aria-label="Language / Lugha"
    >
      <Languages className="ml-1 size-3.5 text-forest/60" aria-hidden="true" />
      {(["en", "sw"] as const).map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => setLang(l)}
          aria-pressed={lang === l}
          className={`rounded-full px-2.5 py-1 text-[11px] font-black uppercase tracking-wide transition-colors focus-visible:ring-2 focus-visible:ring-berry ${
            lang === l ? "bg-forest text-cream" : "text-forest/80 hover:text-forest"
          }`}
        >
          {l}
        </button>
      ))}
    </div>
  );
}

function SiteHeader() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeRoom, setActiveRoom] = useState<ActiveRoomState | null>(() => getActiveRoom());
  const [soundMuted, setSoundMutedState] = useState(() => isSoundMuted());
  const location = useLocation();
  const { t } = useLang();

  useEffect(() => {
    return subscribeRoom((room) => setActiveRoom(room));
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen]);

  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  const isCurrent = (to: string) => location.pathname === to;
  const isMarketing = MARKETING_ROUTES.includes(location.pathname);
  const isAppRoute = !isMarketing;

  const handleToggleSound = () => {
    const next = toggleSoundMuted();
    setSoundMutedState(next);
  };

  const kidIconObj = PASSCODE_ICONS.find((i) => i.id === activeRoom?.avatar);
  const avatarEmoji = kidIconObj ? kidIconObj.emoji : "🐯";

  return (
    <header className="sticky top-0 z-50 border-b border-forest/5 bg-cream/85 backdrop-blur-xl" role="banner">
      <div className="mx-auto flex h-[76px] max-w-[1240px] items-center justify-between px-5 sm:px-8">
        <Link to="/" className="group flex items-center gap-2.5 focus-visible:ring-2 focus-visible:ring-berry rounded-xl" onClick={() => setIsOpen(false)}>
          <span className="grid size-10 place-items-center rounded-[14px] bg-forest text-butter shadow-[0_5px_0_#F6B544] transition-transform duration-200 group-hover:-rotate-6">
            <Lightbulb className="size-5" strokeWidth={2.8} />
          </span>
          <span className="text-[21px] font-black tracking-[-0.07em] text-forest">
            Coda<span className="text-berry">lot</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 xl:flex" aria-label="Main navigation">
          {navigation.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              aria-current={isCurrent(item.to) ? "page" : undefined}
              className={`rounded-full px-4 py-2 text-sm font-extrabold transition-colors focus-visible:ring-2 focus-visible:ring-berry ${
                isCurrent(item.to) ? "bg-forest/8 text-forest" : "text-forest/80 hover:bg-forest/5 hover:text-forest"
              }`}
            >
              {t(item.label, item.sw)}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 xl:flex">
          {isMarketing && <LangToggle />}
          {isAppRoute && (
            <button
              type="button"
              onClick={handleToggleSound}
              aria-label={soundMuted ? "Sound effects currently muted. Click to turn on." : "Sound effects active. Click to mute."}
              title={soundMuted ? "Sound muted (click to unmute)" : "Sound on (click to mute)"}
              className="grid size-10 place-items-center rounded-full border border-forest/10 bg-cream/90 text-forest/80 transition-all hover:bg-forest/5 hover:text-forest focus-visible:ring-2 focus-visible:ring-berry active:scale-95"
            >
              {soundMuted ? (
                <VolumeX className="size-4 text-berry-deep" aria-hidden="true" />
              ) : (
                <Volume2 className="size-4 text-forest" aria-hidden="true" />
              )}
            </button>
          )}

          {activeRoom && (
            <Link
              to="/msimbo"
              className="inline-flex items-center gap-1.5 rounded-full border border-forest/15 bg-white px-3 py-1.5 text-xs font-black text-forest hover:bg-forest/5 shadow-sm focus-visible:ring-2 focus-visible:ring-berry"
              title="Open Kid Studio"
            >
              <span>{avatarEmoji}</span>
              <span className="max-w-[110px] truncate font-mono">{activeRoom.roomSlug}</span>
            </Link>
          )}
          <Link to="/parents" className="text-sm font-extrabold text-forest/80 transition-colors hover:text-forest focus-visible:ring-2 focus-visible:ring-berry rounded-lg px-2 py-1">
            {t("Parent dashboard", "Dashibodi ya mzazi")}
          </Link>
          <Link
            to="/msimbo"
            className="inline-flex h-11 items-center gap-2 rounded-full bg-forest px-5 text-sm font-extrabold text-cream shadow-[0_4px_0_#0c241e] transition-all hover:-translate-y-0.5 hover:bg-forest-light hover:shadow-[0_6px_0_#0c241e] focus-visible:ring-2 focus-visible:ring-berry"
          >
            {t("Start coding — free", "Anza kuandika — bure")} <ArrowUpRight className="size-4" strokeWidth={2.8} />
          </Link>
        </div>

        <div className="flex items-center gap-2 xl:hidden">
          {isMarketing && <LangToggle />}
          {isAppRoute && (
            <button
              type="button"
              onClick={handleToggleSound}
              aria-label={soundMuted ? "Sound muted. Tap to turn on." : "Sound on. Tap to mute."}
              className="grid size-10 place-items-center rounded-full border border-forest/10 bg-cream/90 text-forest/80"
            >
              {soundMuted ? <VolumeX className="size-4 text-berry-deep" /> : <Volume2 className="size-4 text-forest" />}
            </button>
          )}
          <button
            type="button"
            className="grid size-11 place-items-center rounded-full text-forest transition-colors hover:bg-forest/7 focus-visible:ring-2 focus-visible:ring-berry"
            aria-label={isOpen ? t("Close menu", "Funga menyu") : t("Open menu", "Fungua menyu")}
            aria-expanded={isOpen}
            onClick={() => setIsOpen((open) => !open)}
          >
            {isOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {isOpen && (
        <>
          <button
            type="button"
            aria-hidden="true"
            tabIndex={-1}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 top-[76px] z-40 cursor-default bg-forest/20 xl:hidden"
          />
          <div className="relative z-50 border-t border-forest/7 bg-cream px-5 py-4 shadow-lg xl:hidden">
            <nav className="mx-auto flex max-w-[1240px] flex-col gap-1" aria-label="Mobile navigation">
              {navigation.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={isCurrent(item.to) ? "page" : undefined}
                  onClick={() => setIsOpen(false)}
                  className={`rounded-2xl px-4 py-3 text-base font-extrabold ${
                    isCurrent(item.to) ? "bg-forest/8 text-forest" : "text-forest/80"
                  }`}
                >
                  {t(item.label, item.sw)}
                </Link>
              ))}
              <div className="mt-2 border-t border-forest/10 pt-2">
                <p className="px-4 pb-1 pt-1 text-[11px] font-black uppercase tracking-[0.15em] text-forest/60">
                  {t("Open the app", "Fungua app")}
                </p>
                {appNavigation.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    aria-current={isCurrent(item.to) ? "page" : undefined}
                    onClick={() => setIsOpen(false)}
                    className={`block rounded-2xl px-4 py-2.5 text-sm font-extrabold ${
                      isCurrent(item.to) ? "bg-forest/8 text-forest" : "text-forest/75"
                    }`}
                  >
                    {t(item.label, item.sw)}
                  </Link>
                ))}
              </div>
              {activeRoom && (
                <Link
                  to="/msimbo"
                  onClick={() => setIsOpen(false)}
                  className="mt-2 flex items-center gap-2 rounded-2xl border border-forest/15 bg-white p-3 text-sm font-black text-forest"
                >
                  <span className="text-xl">{avatarEmoji}</span>
                  <div className="text-left">
                    <span className="block text-[11px] font-normal text-forest/70">
                      {t("Active kid room", "Chumba cha mtoto")}
                    </span>
                    <span className="font-mono">{activeRoom.roomSlug}</span>
                  </div>
                </Link>
              )}
              <Link
                to="/msimbo"
                onClick={() => setIsOpen(false)}
                className="mt-2 inline-flex h-12 items-center justify-center gap-2 rounded-full bg-forest px-5 text-sm font-extrabold text-cream"
              >
                {t("Start coding — free", "Anza kuandika — bure")} <ArrowUpRight className="size-4" />
              </Link>
            </nav>
          </div>
        </>
      )}
    </header>
  );
}

function FeedbackForm() {
  const { t, lang } = useLang();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<"idea" | "bug" | "question">("idea");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  const submit = async () => {
    if (!message.trim() || status === "sending") return;
    setStatus("sending");
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, message: message.trim(), page: location.pathname, lang }),
      });
      setStatus(res.ok ? "sent" : "error");
      if (res.ok) setMessage("");
    } catch {
      setStatus("error");
    }
  };

  const kinds: { id: "idea" | "bug" | "question"; label: string }[] = [
    { id: "idea", label: t("Idea", "Wazo") },
    { id: "bug", label: t("Bug", "Hitilafu") },
    { id: "question", label: t("Question", "Swali") },
  ];

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="self-start rounded-full border border-cream/25 px-4 py-2 text-xs font-extrabold text-cream/85 transition-colors hover:border-butter hover:text-butter"
      >
        {t("Send us a thought ✎", "Tutumie wazo ✎")}
      </button>
    );
  }

  if (status === "sent") {
    return (
      <p className="text-xs font-extrabold text-mint">
        {t("Asante — we read every one.", "Asante — tunasoma kila moja.")}
      </p>
    );
  }

  return (
    <div className="flex w-full max-w-sm flex-col gap-2.5">
      <div className="flex gap-1.5">
        {kinds.map((k) => (
          <button
            key={k.id}
            type="button"
            onClick={() => setKind(k.id)}
            aria-pressed={kind === k.id}
            className={`rounded-full px-3 py-1.5 text-[11px] font-extrabold transition-colors ${kind === k.id ? "bg-butter text-forest" : "border border-cream/25 text-cream/70 hover:text-cream"}`}
          >
            {k.label}
          </button>
        ))}
      </div>
      <textarea
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        rows={2}
        maxLength={2000}
        placeholder={t("What should we know? (no names needed)", "Tujue nini? (hakuna majina yanayohitajika)")}
        aria-label={t("Your feedback", "Maoni yako")}
        className="w-full resize-none rounded-2xl border border-cream/20 bg-forest-deep px-3.5 py-2.5 text-xs font-semibold text-cream placeholder:text-cream/40 focus:border-butter focus:outline-none"
      />
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={submit}
          disabled={status === "sending" || !message.trim()}
          className="rounded-full bg-butter px-4 py-2 text-xs font-black text-forest shadow-[0_3px_0_#c98a12] transition-all hover:-translate-y-0.5 disabled:opacity-50 disabled:hover:translate-y-0"
        >
          {status === "sending" ? t("Sending…", "Inatuma…") : t("Send", "Tuma")}
        </button>
        {status === "error" && (
          <span className="text-[11px] font-bold text-coral-light">{t("Didn't send — try again.", "Haijatumika — jaribu tena.")}</span>
        )}
      </div>
    </div>
  );
}

function SiteFooter() {
  const { t } = useLang();
  return (
    <footer className="bg-forest px-5 pb-8 pt-14 text-cream sm:px-8">
      <div className="mx-auto max-w-[1240px]">
        <div className="flex flex-col justify-between gap-10 border-b border-cream/15 pb-12 md:flex-row">
          <div className="max-w-sm">
            <Link to="/" className="flex items-center gap-2.5">
              <span className="grid size-10 place-items-center rounded-[14px] bg-butter text-forest">
                <Lightbulb className="size-5" strokeWidth={2.8} />
              </span>
              <span className="text-[21px] font-black tracking-[-0.07em]">
                Coda<span className="text-butter">lot</span>
              </span>
            </Link>
            <p className="mt-5 text-sm font-semibold leading-6 text-cream/75">
              {t(
                "A creative learning playground for curious kids to imagine, make, solve, and share big ideas.",
                "Uwanja wa kujifunza kwa ubunifu ambako watoto wanachangamka, kutengeneza, kutatua, na kushiriki mawazo makubwa."
              )}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-x-12 gap-y-3 text-sm font-bold sm:flex sm:gap-8">
            <Link to="/learn" className="transition-colors hover:text-butter">{t("For kids", "Kwa watoto")}</Link>
            <Link to="/for-parents" className="transition-colors hover:text-butter">{t("For parents", "Kwa wazazi")}</Link>
            <Link to="/schools" className="transition-colors hover:text-butter">{t("For schools", "Kwa shule")}</Link>
            <Link to="/open-source" className="transition-colors hover:text-butter">{t("Open source", "Chanzo wazi")}</Link>
            <Link to="/mission" className="transition-colors hover:text-butter">{t("Our mission", "Dhamira yetu")}</Link>
            <Link to="/privacy" className="transition-colors hover:text-butter">{t("Privacy & safety", "Faragha na usalama")}</Link>
            <Link to="/terms" className="transition-colors hover:text-butter">{t("Terms", "Masharti")}</Link>
            <Link to="/msimbo" className="transition-colors hover:text-butter">{t("Start coding", "Anza kuandika")}</Link>
          </div>
        </div>
        <div className="flex flex-col gap-3 pt-7 text-xs font-bold text-cream/70 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Codalot · by RIFT Labs · MIT</p>
          <FeedbackForm />
          <p className="flex items-center gap-1.5"><Sparkles className="size-3" /> {t("Imagine it. Make it. Solve it. Share it.", "Waza. Tengeneza. Tatua. Shiriki.")}</p>
        </div>
      </div>
    </footer>
  );
}

export default function SiteFrame() {
  usePageMetadata();

  return (
    <MarketingLangProvider>
      <div className="min-h-screen overflow-x-clip bg-cream text-forest">
        {/* WCAG 2.4.1 Skip Link */}
        <a
          href="#main-content"
          className="fixed left-4 top-4 z-[100] -translate-y-24 rounded-2xl bg-forest px-6 py-3 font-black text-cream shadow-float outline-none transition-transform duration-200 focus:translate-y-0 focus:ring-4 focus:ring-berry"
        >
          Skip to main content
        </a>

        <SiteHeader />
        <main id="main-content" tabIndex={-1} className="outline-none focus:outline-none">
          <Outlet />
        </main>
        <SiteFooter />
        <OfflineBanner />
      </div>
    </MarketingLangProvider>
  );
}
