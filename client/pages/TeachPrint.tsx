import { ArrowLeft, Printer } from "lucide-react";
import { Link } from "react-router-dom";
import { lessonPlans } from "@/lib/lessonPlans";

export default function TeachPrint() {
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
          <ArrowLeft className="size-4" /> Back to dashboard
        </Link>
        <button
          onClick={() => window.print()}
          className="flex items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-sm font-black text-cream shadow-sm hover:bg-forest/90"
          data-testid="print-handouts"
        >
          <Printer className="size-4" /> Print / Save as PDF
        </button>
      </div>

      <main className="mx-auto max-w-2xl px-6 py-8">
        <header className="border-b-2 border-forest pb-5">
          <p className="text-[11px] font-black uppercase tracking-[0.25em] text-berry">Codalot · by RIFT Labs</p>
          <h1 className="mt-1 text-3xl font-black">Teacher handout — first sessions</h1>
          <p className="mt-1 text-sm font-semibold text-forest/60">
            Three ready-to-run lessons for Msimbo Studio. The on-screen step guides do the demos — you walk the room.
          </p>
          <div className="mt-4 flex gap-8 text-sm font-bold text-forest/70">
            <span>Class: ______________________</span>
            <span>Class code: ______________</span>
            <span>Date: ____________</span>
          </div>
        </header>

        {lessonPlans.map((lesson, i) => (
          <section key={lesson.id} className="teach-print__lesson mt-8">
            <div className="flex items-start gap-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-berry/10 text-xl font-black text-berry">
                {i + 1}
              </span>
              <div>
                <h2 className="text-xl font-black">{lesson.title}</h2>
                <p className="text-sm font-bold text-forest/60">
                  {lesson.duration} · {lesson.concept} · {lesson.missions}
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-2xl border-2 border-forest/15 p-4">
              <p className="text-[11px] font-black uppercase tracking-widest text-forest/50">Objective</p>
              <p className="mt-1 text-sm font-bold">{lesson.objective}</p>
            </div>

            <ol className="mt-4 space-y-2.5">
              {lesson.flow.map((step, j) => (
                <li key={j} className="flex items-start gap-3 text-sm font-semibold text-forest/85">
                  <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border-2 border-forest/25 text-[11px] font-black">
                    {j + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>

            <div className="mt-4 rounded-2xl bg-butter/25 p-4">
              <p className="text-[11px] font-black uppercase tracking-widest text-forest/50">Board note</p>
              <p className="mt-1 text-sm font-bold">💡 {lesson.boardNote}</p>
            </div>

            <div className="mt-4 flex items-center gap-3 text-xs font-bold text-forest/50">
              <span>Observed by: ____________</span>
              <span className="ml-auto">Stars landed: ______</span>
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
