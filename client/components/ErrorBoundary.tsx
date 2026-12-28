import { Component, ReactNode } from "react";
import { Lightbulb, RefreshCw } from "lucide-react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

// Client-side crash boundary: a route that throws during render should not
// blank the whole app. Bilingual by reading the same localStorage key the
// lang providers use, since a boundary can't rely on context surviving a crash.
export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    // Kept local on purpose — no error-reporting vendor is wired in; the
    // feedback form in the footer is the human channel for reporting.
    console.error("[codalot] render crash", error);
  }

  private t(en: string, sw: string): string {
    try {
      return localStorage.getItem("codalot-lang") === "sw" ? sw : en;
    } catch {
      return en;
    }
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <section className="grid min-h-[60vh] place-items-center bg-cream px-6 text-center">
        <div className="max-w-md">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-butter text-forest shadow-[0_4px_0_#c98a12]">
            <Lightbulb className="size-7" strokeWidth={2.6} />
          </span>
          <h1 className="mt-6 text-3xl font-black tracking-[-0.05em] text-forest">
            {this.t("Something tripped over a wire.", "Kitu kimejikwaa kwenye waya.")}
          </h1>
          <p className="mt-3 text-sm font-semibold leading-6 text-forest/65">
            {this.t(
              "The playground hit an unexpected bump. Your work is saved on this device — a refresh usually fixes it.",
              "Uwanja umekumbana na kikwazo kisichotarajiwa. Kazi yako imehifadhiwa kwenye kifaa hiki — kuwasha upya mara nyingi hurekebisha."
            )}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-7 inline-flex h-12 items-center gap-2 rounded-full bg-forest px-6 text-sm font-extrabold text-cream shadow-[0_4px_0_#0c241e] transition-all hover:-translate-y-0.5"
          >
            <RefreshCw className="size-4" />
            {this.t("Reload the page", "Pakia ukurasa upya")}
          </button>
        </div>
      </section>
    );
  }
}
