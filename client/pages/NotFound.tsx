import { ArrowRight, SearchX } from "lucide-react";
import { Link } from "react-router-dom";
import { useLang } from "@/lib/marketingLang";

export default function NotFound() {
  const { t } = useLang();
  return (
    <section className="px-5 py-24 text-center sm:px-8 sm:py-32">
      <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-coral/15 text-coral"><SearchX className="size-7" /></span>
      <p className="mt-7 text-sm font-black uppercase tracking-[0.14em] text-berry">{t("Lost in the idea world", "Umepotea katika ulimwengu wa mawazo")}</p>
      <h1 className="mt-3 text-4xl font-black tracking-[-0.06em] text-forest sm:text-6xl">{t("This path isn’t built yet.", "Njia hii bado haijajengwa.")}</h1>
      <p className="mx-auto mt-5 max-w-md text-base font-semibold leading-7 text-forest/65">{t("Let’s head back to a place full of puzzles, projects, and bright new ideas.", "Turejee mahali penye mafumbo, miradi, na mawazo mapya yanayong’aa.")}</p>
      <Link to="/" className="mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-forest px-6 text-sm font-extrabold text-cream shadow-[0_4px_0_#0c241e] transition-all hover:-translate-y-0.5">{t("Return home", "Rudi nyumbani")} <ArrowRight className="size-4" /></Link>
    </section>
  );
}
