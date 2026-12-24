import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type MarketingLang = "en" | "sw";

const STORAGE_KEY = "codalot-lang";

const LangContext = createContext<{
  lang: MarketingLang;
  setLang: (lang: MarketingLang) => void;
}>({ lang: "en", setLang: () => {} });

export function MarketingLangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<MarketingLang>(() =>
    typeof localStorage !== "undefined" && localStorage.getItem(STORAGE_KEY) === "sw" ? "sw" : "en"
  );

  useEffect(() => {
    document.documentElement.lang = lang === "sw" ? "sw" : "en";
  }, [lang]);

  const setLang = useCallback((next: MarketingLang) => {
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* private mode — session-only */
    }
    setLangState(next);
  }, []);

  const value = useMemo(() => ({ lang, setLang }), [lang, setLang]);
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

/** Marketing-layer language. t(en, sw) returns the string for the active language. */
export function useLang() {
  const { lang, setLang } = useContext(LangContext);
  const t = useCallback(
    (en: string, sw?: string) => (lang === "sw" && sw !== undefined ? sw : en),
    [lang]
  );
  return { lang, setLang, t };
}
