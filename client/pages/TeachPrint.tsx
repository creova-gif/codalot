import { ArrowLeft, Printer } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { getClassDashboard } from "@/lib/classSession";
import { lessonPlans } from "@/lib/lessonPlans";
import type { ClassDashboardResponse } from "@shared/api";
import { useLang } from "@/lib/marketingLang";
import { lessonPlansSw } from "@/lib/lessonPlansSw";

const todayLong = () =>
  new Date().toLocaleDateString("en-KE", { day: "numeric", month: "long", year: "numeric" });

export default function TeachPrint() {
  const { t } = useLang();
  const [searchParams] = useSearchParams();
  const certsCode = searchParams.get("certs");
  const reportCode = searchParams.get("report");
  const dashCode = certsCode ?? reportCode;
  const [dash, setDash] = useState<ClassDashboardResponse | null>(null);
  const [dashFailed, setDashFailed] = useState(false);

  useEffect(() => {
    if (!dashCode) return;
    getClassDashboard(dashCode)
      .then(setDash)
      .catch(() => setDashFailed(true));
  }, [dashCode]);

  if (reportCode) {
    const members = [...(dash?.members ?? [])].sort(
      (a, b) => b.msimboDone - a.msimboDone || b.stars - a.stars
    );
    const totalStars = members.reduce((s, m) => s + m.stars, 0);
    const totalMissions = members.reduce((s, m) => s + m.msimboDone, 0);
    return (
      <div className="teach-print min-h-screen bg-white text-forest">
        <style>{`
          @media print {
            .teach-print__toolbar { display: none; }
            .teach-print { background: #fff !important; }
            .teach-print tr { break-inside: avoid; }
            @page { margin: 14mm; }
          }
        `}</style>

        <div className="teach-print__toolbar sticky top-0 z-10 flex items-center justify-between border-b border-forest/10 bg-white/95 px-6 py-3 backdrop-blur">
          <Link to="/teach" className="flex items-center gap-2 text-sm font-black text-forest/70 hover:text-forest">
            <ArrowLeft className="size-4" /> {t("Back to dashboard", "Rudi kwenye dashibodi")}
          </Link>
          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-sm font-black text-cream shadow-sm hover:bg-forest/90"
            data-testid="print-handouts"
          >
            <Printer className="size-4" /> {t("Print / Save as PDF", "Chapa / Hifadhi kama PDF")}
          </button>
        </div>

        <main className="mx-auto max-w-3xl px-6 py-8">
          {dashFailed && (
            <p className="mb-6 rounded-2xl border-2 border-berry/30 bg-berry/5 p-4 text-sm font-bold text-berry">
              {t("Couldn't load the class — open this page from your teacher dashboard so the roster fills in.", "Imeshindwa kupakia darasa — fungua ukurasa huu kutoka dashibodi yako ya mwalimu ili orodha ijae.")}
            </p>
          )}
          {!dash && !dashFailed && (
            <p className="text-sm font-bold text-forest/50">{t("Loading class report…", "Inapakia ripoti ya darasa…")}</p>
          )}

          {dash && (
            <>
              <header className="border-b-2 border-forest pb-5">
                <p className="text-[11px] font-black uppercase tracking-[0.25em] text-berry">Codalot · by RIFT Labs</p>
                <h1 className="mt-1 text-3xl font-black">{t("Class progress report", "Ripoti ya Maendeleo ya Darasa")}</h1>
                <p className="mt-1 text-sm font-semibold text-forest/60">
                  {dash.name} · {members.length} {t("explorers", "wachunguzi")} · {t("generated", "imetengenezwa")} {todayLong()}
                </p>
              </header>

              <div className="mt-6 grid grid-cols-4 gap-3 text-center">
                {[
                  { label: t("Explorers", "Wachunguzi"), value: String(members.length) },
                  { label: t("Missions done", "Misheni imekamilika"), value: String(totalMissions) },
                  { label: t("Stars earned", "Nyota zilizopatikana"), value: String(totalStars) },
                  {
                    label: t("Avg missions", "Wastani wa misheni"),
                    value: members.length ? (totalMissions / members.length).toFixed(1) : "0",
                  },
                ].map((s) => (
                  <div key={s.label} className="rounded-2xl border-2 border-forest/15 p-4">
                    <p className="text-2xl font-black">{s.value}</p>
                    <p className="mt-1 text-[10px] font-black uppercase tracking-widest text-forest/50">{s.label}</p>
                  </div>
                ))}
              </div>

              {dash.goal && (
                <p className="mt-4 rounded-2xl bg-butter/30 p-4 text-sm font-bold">
                  🎯 {t("Class goal: everyone finishes", "Lengo la darasa: kila mmoja amalize")} "{dash.goal.title}" — {dash.goal.done}/{dash.goal.total} {t("done", "imekamilika")}
                </p>
              )}

              <table className="mt-6 w-full border-collapse text-sm">
                <thead>
                  <tr className="border-b-2 border-forest text-left text-[10px] font-black uppercase tracking-widest text-forest/50">
                    <th className="py-2 pr-3">{t("Explorer", "Mchunguzi")}</th>
                    <th className="py-2 pr-3 text-center">{t("Missions", "Misheni")}</th>
                    <th className="py-2 pr-3 text-center">{t("Stars", "Nyota")}</th>
                    <th className="py-2 pr-3 text-center">{t("Projects", "Miradi")}</th>
                    <th className="py-2">{t("Last active", "Mwisho wa matumizi")}</th>
                  </tr>
                </thead>
                <tbody>
                  {members.map((m) => (
                    <tr key={m.roomSlug} className="border-b border-forest/10 font-bold">
                      <td className="py-2.5 pr-3">{m.avatar} {m.displayName}</td>
                      <td className="py-2.5 pr-3 text-center">{m.msimboDone}/20</td>
                      <td className="py-2.5 pr-3 text-center">⭐ {m.stars}</td>
                      <td className="py-2.5 pr-3 text-center">{m.projectCount}</td>
                      <td className="py-2.5 text-forest/60">
                        {new Date(m.lastActive).toLocaleDateString("en-KE", { day: "numeric", month: "short" })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="mt-10 flex gap-10 text-xs font-bold text-forest/60">
                <div>
                  <p className="w-48 border-t-2 border-forest/30 pt-2">&nbsp;</p>
                  <p className="mt-1 text-[10px] uppercase tracking-widest">{t("Teacher signature", "Sahihi ya mwalimu")}</p>
                </div>
                <div>
                  <p className="w-48 border-t-2 border-forest/30 pt-2">&nbsp;</p>
                  <p className="mt-1 text-[10px] uppercase tracking-widest">{t("Head teacher", "Mwalimu mkuu")}</p>
                </div>
              </div>

              <footer className="mt-10 border-t-2 border-forest pt-4 text-center text-xs font-bold text-forest/50">
                codalot.netlify.app · Code a lot. Dream a lot.
              </footer>
            </>
          )}
        </main>
      </div>
    );
  }


  if (certsCode) {
    const members = [...(dash?.members ?? [])].sort((a, b) =>
      a.displayName.localeCompare(b.displayName)
    );
    return (
      <div className="teach-print min-h-screen bg-white text-forest">
        <style>{`
          @media print {
            .teach-print__toolbar { display: none; }
            .teach-print { background: #fff !important; }
            .teach-print__cert { page-break-after: always; }
            .teach-print__cert:last-child { page-break-after: auto; }
            @page { margin: 14mm; }
          }
        `}</style>

        <div className="teach-print__toolbar sticky top-0 z-10 flex items-center justify-between border-b border-forest/10 bg-white/95 px-6 py-3 backdrop-blur">
          <Link to="/teach" className="flex items-center gap-2 text-sm font-black text-forest/70 hover:text-forest">
            <ArrowLeft className="size-4" /> {t("Back to dashboard", "Rudi kwenye dashibodi")}
          </Link>
          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-sm font-black text-cream shadow-sm hover:bg-forest/90"
            data-testid="print-handouts"
          >
            <Printer className="size-4" /> {t("Print / Save as PDF", "Chapa / Hifadhi kama PDF")}
          </button>
        </div>

        <main className="mx-auto max-w-3xl px-6 py-8">
          {dashFailed && (
            <p className="mb-6 rounded-2xl border-2 border-berry/30 bg-berry/5 p-4 text-sm font-bold text-berry">
              {t("Couldn't load the class roster — open this page from your teacher dashboard so the certificate names fill in. A blank certificate is shown below.", "Imeshindwa kupakia orodha ya darasa — fungua ukurasa huu kutoka dashibodi yako ya mwalimu ili majina ya vyeti vijae. Cheti tupu kinaonyeshwa hapa chini.")}
            </p>
          )}
          {!dash && !dashFailed && (
            <p className="text-sm font-bold text-forest/50">{t("Loading class roster…", "Inapakia orodha ya darasa…")}</p>
          )}
          {(members.length ? members : [null]).map((m) => (
            <section key={m?.roomSlug ?? "blank"} className="teach-print__cert flex min-h-[190mm] flex-col items-center justify-center rounded-[32px] border-4 border-forest/20 p-12 text-center">
              <p className="text-[11px] font-black uppercase tracking-[0.3em] text-berry">Codalot · by RIFT Labs</p>
              <p className="mt-2 text-4xl">🏅</p>
              <h1 className="mt-3 text-4xl font-black tracking-tight">{t("Certificate of Achievement", "Cheti cha Mafanikio")}</h1>
              <p className="mt-1 text-sm font-black uppercase tracking-[0.25em] text-forest/50">{t("Hedhi ya Mafanikio", "Certificate of Achievement")}</p>

              <p className="mt-8 text-sm font-bold text-forest/60">{t("This certifies that", "Hii inathibitisha kwamba")}</p>
              <p className="mt-2 border-b-2 border-forest/30 px-10 pb-2 text-3xl font-black text-forest">
                {m ? `${m.avatar} ${m.displayName}` : "______________________"}
              </p>

              <p className="mt-6 max-w-md text-base font-bold leading-relaxed text-forest/80">
                {m
                  ? t(
                      `has completed ${m.missionsCompleted} mission${m.missionsCompleted === 1 ? "" : "s"} and earned ${m.stars} star${m.stars === 1 ? "" : "s"} on the Msimbo coding trail — writing real programs and solving real problems.`,
                      `amekamilisha misheni ${m.missionsCompleted} na kupata nyota ${m.stars} kwenye njia ya programu ya Msimbo — akiandika programu halisi na kutatua matatizo halisi.`
                    )
                  : t("has been building, debugging, and shipping real programs on the Msimbo coding trail.", "amekuwa akiunda, kutatua hitilafu, na kufungua programu halisi kwenye njia ya programu ya Msimbo.")}
              </p>

              <div className="mt-12 grid w-full max-w-md grid-cols-3 gap-6 text-xs font-bold text-forest/60">
                <div>
                  <p className="border-t-2 border-forest/30 pt-2">{dash?.name ?? t("Class", "Darasa")}</p>
                  <p className="mt-1 text-[10px] uppercase tracking-widest">{t("Class", "Darasa")}</p>
                </div>
                <div>
                  <p className="border-t-2 border-forest/30 pt-2">{todayLong()}</p>
                  <p className="mt-1 text-[10px] uppercase tracking-widest">{t("Date", "Tarehe")}</p>
                </div>
                <div>
                  <p className="border-t-2 border-forest/30 pt-2">&nbsp;</p>
                  <p className="mt-1 text-[10px] uppercase tracking-widest">{t("Teacher", "Mwalimu")}</p>
                </div>
              </div>

              <p className="mt-10 text-[10px] font-black uppercase tracking-[0.3em] text-forest/40">
                Code a lot. Dream a lot. · codalot.netlify.app
              </p>
            </section>
          ))}
        </main>
      </div>
    );
  }

  return (
    <div className="teach-print min-h-screen bg-white text-forest">
      <style>{`
        @media print {
          .teach-print__toolbar { display: none; }
          .teach-print { background: #fff !important; }
          .teach-print__lesson { break-inside: avoid; page-break-inside: avoid; }
          .teach-print__lesson + .teach-print__lesson { page-break-before: always; }
          @page { margin: 18mm; }
        }
      `}</style>

      <div className="teach-print__toolbar sticky top-0 z-10 flex items-center justify-between border-b border-forest/10 bg-white/95 px-6 py-3 backdrop-blur">
        <Link to="/teach" className="flex items-center gap-2 text-sm font-black text-forest/70 hover:text-forest">
          <ArrowLeft className="size-4" /> {t("Back to dashboard", "Rudi kwenye dashibodi")}
        </Link>
        <button
          onClick={() => window.print()}
          className="flex items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-sm font-black text-cream shadow-sm hover:bg-forest/90"
          data-testid="print-handouts"
        >
          <Printer className="size-4" /> {t("Print / Save as PDF", "Chapa / Hifadhi kama PDF")}
        </button>
      </div>

      <main className="mx-auto max-w-2xl px-6 py-8">
        <header className="border-b-2 border-forest pb-5">
          <p className="text-[11px] font-black uppercase tracking-[0.25em] text-berry">Codalot · by RIFT Labs</p>
          <h1 className="mt-1 text-3xl font-black">{t("Teacher handout — first sessions", "Karatasi ya mwalimu — vipindi vya kwanza")}</h1>
          <p className="mt-1 text-sm font-semibold text-forest/60">
            {t("Six ready-to-run lessons for Msimbo Studio. The on-screen step guides do the demos — you walk the room.", "Masomo sita tayari kwa Studio ya Msimbo. Viongozi vya hatua kwenye skrini hufanya maonyesho — wewe unazunguka darasani.")}
          </p>
          <div className="mt-4 flex gap-8 text-sm font-bold text-forest/70">
            <span>{t("Class", "Darasa")}: ______________________</span>
            <span>{t("Class code", "Msimbo wa darasa")}: ______________</span>
            <span>{t("Date", "Tarehe")}: ____________</span>
          </div>
        </header>

        {lessonPlans.map((lesson, i) => (
          <section key={lesson.id} className="teach-print__lesson mt-8">
            <div className="flex items-start gap-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-berry/10 text-xl font-black text-berry">
                {i + 1}
              </span>
              <div>
                <h2 className="text-xl font-black">{t(lesson.title, lessonPlansSw[lesson.id]?.title)}</h2>
                <p className="text-sm font-bold text-forest/60">
                  {t(lesson.duration, lessonPlansSw[lesson.id]?.duration)} · {t(lesson.concept, lessonPlansSw[lesson.id]?.concept)} · {t(lesson.missions, lessonPlansSw[lesson.id]?.missions)}
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-2xl border-2 border-forest/15 p-4">
              <p className="text-[11px] font-black uppercase tracking-widest text-forest/50">{t("Objective", "Lengo")}</p>
              <p className="mt-1 text-sm font-bold">{t(lesson.objective, lessonPlansSw[lesson.id]?.objective)}</p>
            </div>

            <ol className="mt-4 space-y-2.5">
              {lesson.flow.map((step, j) => (
                <li key={j} className="flex items-start gap-3 text-sm font-semibold text-forest/85">
                  <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border-2 border-forest/25 text-[11px] font-black">
                    {j + 1}
                  </span>
                  {t(step, lessonPlansSw[lesson.id]?.flow?.[j])}
                </li>
              ))}
            </ol>

            <div className="mt-4 rounded-2xl bg-butter/25 p-4">
              <p className="text-[11px] font-black uppercase tracking-widest text-forest/50">{t("Board note", "Doa la ubao")}</p>
              <p className="mt-1 text-sm font-bold">💡 {t(lesson.boardNote, lessonPlansSw[lesson.id]?.boardNote)}</p>
            </div>

            <div className="mt-4 flex items-center gap-3 text-xs font-bold text-forest/50">
              <span>{t("Observed by", "Alingaliwa na")}: ____________</span>
              <span className="ml-auto">{t("Stars landed", "Nyota zilizopatikana")}: ______</span>
            </div>
          </section>
        ))}

        <footer className="mt-10 border-t-2 border-forest pt-4 text-center text-xs font-bold text-forest/50">
          codalot.netlify.app · Code a lot. Dream a lot.
        </footer>
      </main>
    </div>
  );
}
