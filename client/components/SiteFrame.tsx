import { ArrowUpRight, Lightbulb, Menu, Sparkles, Volume2, VolumeX, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { ActiveRoomState, getActiveRoom, subscribeRoom } from "@/lib/roomSession";
import { isSoundMuted, toggleSoundMuted } from "@/lib/soundFx";
import { PASSCODE_ICONS } from "@shared/lib/icons";
import { OfflineBanner } from "@/components/OfflineBanner";

const navigation = [
  { label: "For kids", to: "/learn" },
  { label: "For parents", to: "/for-parents" },
  { label: "For schools", to: "/schools" },
  { label: "Open source", to: "/open-source" },
  { label: "Our mission", to: "/mission" },
];

const appNavigation = [
  { label: "Msimbo Studio", to: "/msimbo" },
  { label: "Join class", to: "/join" },
  { label: "Parent view", to: "/parents" },
  { label: "Teacher console", to: "/teach" },
  { label: "App checkup", to: "/audit" },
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
    title: "For Parents | Codalot",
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

function SiteHeader() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeRoom, setActiveRoom] = useState<ActiveRoomState | null>(() => getActiveRoom());
  const [soundMuted, setSoundMutedState] = useState(() => isSoundMuted());
  const location = useLocation();

  useEffect(() => {
    return subscribeRoom((room) => setActiveRoom(room));
  }, []);

  const isCurrent = (to: string) => location.pathname === to;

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

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
          {navigation.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              aria-current={isCurrent(item.to) ? "page" : undefined}
              className={`rounded-full px-4 py-2 text-sm font-extrabold transition-colors focus-visible:ring-2 focus-visible:ring-berry ${
                isCurrent(item.to) ? "bg-forest/8 text-forest" : "text-forest/65 hover:bg-forest/5 hover:text-forest"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {/* Accessible Sound FX Toggle */}
          <button
            type="button"
            onClick={handleToggleSound}
            aria-label={soundMuted ? "Sound effects currently muted. Click to turn on." : "Sound effects active. Click to mute."}
            title={soundMuted ? "Sound muted (click to unmute)" : "Sound on (click to mute)"}
            className="grid size-10 place-items-center rounded-full border border-forest/10 bg-cream/90 text-forest/75 transition-all hover:bg-forest/5 hover:text-forest focus-visible:ring-2 focus-visible:ring-berry active:scale-95"
          >
            {soundMuted ? (
              <VolumeX className="size-4 text-coral" aria-hidden="true" />
            ) : (
              <Volume2 className="size-4 text-forest" aria-hidden="true" />
            )}
          </button>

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
          <Link to="/parents" className="text-sm font-extrabold text-forest/75 transition-colors hover:text-forest focus-visible:ring-2 focus-visible:ring-berry rounded-lg px-2 py-1">
            Parent corner
          </Link>
          <Link
            to="/msimbo"
            className="inline-flex h-11 items-center gap-2 rounded-full bg-forest px-5 text-sm font-extrabold text-cream shadow-[0_4px_0_#0c241e] transition-all hover:-translate-y-0.5 hover:bg-forest-light hover:shadow-[0_6px_0_#0c241e] focus-visible:ring-2 focus-visible:ring-berry"
          >
            Start coding — free <ArrowUpRight className="size-4" strokeWidth={2.8} />
          </Link>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={handleToggleSound}
            aria-label={soundMuted ? "Sound muted. Tap to turn on." : "Sound on. Tap to mute."}
            className="grid size-10 place-items-center rounded-full border border-forest/10 bg-cream/90 text-forest/75"
          >
            {soundMuted ? <VolumeX className="size-4 text-coral" /> : <Volume2 className="size-4 text-forest" />}
          </button>
          <button
            type="button"
            className="grid size-11 place-items-center rounded-full text-forest transition-colors hover:bg-forest/7 focus-visible:ring-2 focus-visible:ring-berry"
            aria-label={isOpen ? "Close menu" : "Open menu"}
            aria-expanded={isOpen}
            onClick={() => setIsOpen((open) => !open)}
          >
            {isOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="border-t border-forest/7 bg-cream px-5 py-4 shadow-lg md:hidden">
          <nav className="mx-auto flex max-w-[1240px] flex-col gap-1" aria-label="Mobile navigation">
            {navigation.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                aria-current={isCurrent(item.to) ? "page" : undefined}
                onClick={() => setIsOpen(false)}
                className={`rounded-2xl px-4 py-3 text-base font-extrabold ${
                  isCurrent(item.to) ? "bg-forest/8 text-forest" : "text-forest/70"
                }`}
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-2 border-t border-forest/10 pt-2">
              {appNavigation.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={isCurrent(item.to) ? "page" : undefined}
                  onClick={() => setIsOpen(false)}
                  className={`block rounded-2xl px-4 py-2.5 text-sm font-extrabold ${
                    isCurrent(item.to) ? "bg-forest/8 text-forest" : "text-forest/55"
                  }`}
                >
                  {item.label}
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
                  <span className="block text-[10px] text-forest/50 font-normal">Active Kid Room</span>
                  <span className="font-mono">{activeRoom.roomSlug}</span>
                </div>
              </Link>
            )}
            <Link
              to="/msimbo"
              onClick={() => setIsOpen(false)}
              className="mt-2 inline-flex h-12 items-center justify-center gap-2 rounded-full bg-forest px-5 text-sm font-extrabold text-cream"
            >
              Start coding — free <ArrowUpRight className="size-4" />
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}

function SiteFooter() {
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
            <p className="mt-5 text-sm font-semibold leading-6 text-cream/65">
              A creative learning playground for curious kids to imagine, make, solve, and share big ideas.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-x-12 gap-y-3 text-sm font-bold sm:flex sm:gap-8">
            <Link to="/learn" className="transition-colors hover:text-butter">For kids</Link>
            <Link to="/for-parents" className="transition-colors hover:text-butter">For parents</Link>
            <Link to="/schools" className="transition-colors hover:text-butter">For schools</Link>
            <Link to="/open-source" className="transition-colors hover:text-butter">Open source</Link>
            <Link to="/mission" className="transition-colors hover:text-butter">Our mission</Link>
            <Link to="/msimbo" className="transition-colors hover:text-butter">Start coding</Link>
          </div>
        </div>
        <div className="flex flex-col gap-3 pt-7 text-xs font-bold text-cream/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Codalot · by RIFT Labs</p>
          <p className="flex items-center gap-1.5"><Sparkles className="size-3" /> Imagine it. Make it. Solve it. Share it.</p>
        </div>
      </div>
    </footer>
  );
}

export default function SiteFrame() {
  usePageMetadata();

  return (
    <div className="min-h-screen overflow-x-clip bg-cream text-forest">
      {/* WCAG 2.4.1 Skip Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-2xl focus:bg-forest focus:px-6 focus:py-3 focus:text-cream focus:font-black focus:shadow-float focus:outline-none focus:ring-4 focus:ring-berry"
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
  );
}
