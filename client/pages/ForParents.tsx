import { Eyebrow, Kicker, PillLink } from "@/components/Marketing";

const trustCards = [
  {
    iconBg: "bg-mint",
    icon: (
      <svg width="17" height="17" viewBox="0 0 17 17" className="shrink-0">
        <path d="M8.5 1.5 3 4v4c0 3.5 2.3 6.4 5.5 7.5 3.2-1.1 5.5-4 5.5-7.5V4Z" fill="none" stroke="#2E806B" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M6 8.5l1.8 1.8L11 7" fill="none" stroke="#2E806B" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    title: "No strangers, ever",
    body: "No chat with strangers, no public profiles, no leaderboards of children. Sharing goes to you, not the internet.",
  },
  {
    iconBg: "bg-butter",
    icon: (
      <svg width="17" height="17" viewBox="0 0 17 17" className="shrink-0">
        <circle cx="8.5" cy="8.5" r="6.5" fill="none" stroke="#0C241E" strokeWidth="1.6" />
        <path d="M8.5 5v3.5l2.5 1.5" fill="none" stroke="#0C241E" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    ),
    title: "Built to end, not to hook",
    body: "Missions are short and finish at a natural stopping point. No infinite scroll, no streaks that punish a day off.",
  },
  {
    iconBg: "bg-berry",
    icon: (
      <svg width="17" height="17" viewBox="0 0 17 17" className="shrink-0">
        <circle cx="8.5" cy="8.5" r="6.5" fill="none" stroke="#FFFFFF" strokeWidth="1.6" />
        <path d="M4 4l9 9" fill="none" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    ),
    title: "Zero ads, zero upsells",
    body: "Open source means no business model on your child's attention. Free forever — verified in the license.",
  },
];

const faqs = [
  {
    q: "Is it really free? What's the catch?",
    a: "No catch — it's MIT-licensed open source, built as a public-good project, not a business on your data.",
  },
  {
    q: "Does it work without internet?",
    a: "Missions run in the browser and progress saves locally first — it syncs when you're back online.",
  },
  {
    q: "What data do you collect?",
    a: "No names or emails — kids log in with a 3-icon passcode and get a generated name like 'Curious Lion 24'.",
  },
  {
    q: "Can I see what my child is learning?",
    a: "Yes — the parent view shows real progress: missions finished, concepts learned, and the projects they share with you.",
  },
];

export default function ForParents() {
  return (
    <div className="bg-fog font-dmsans">
      {/* Hero */}
      <section className="mx-auto flex max-w-[1240px] flex-col items-start gap-14 px-6 pb-14 pt-12 lg:flex-row lg:px-12">
        <div className="flex flex-[1.15] flex-col gap-[22px]">
          <Eyebrow className="text-berry">FREE · NO ADS · NO IN-APP PURCHASES</Eyebrow>
          <h1 className="font-sans text-[40px] font-black leading-[104%] tracking-[-0.03em] text-forest sm:text-[56px]">
            Screen time that sends home a report card.
          </h1>
          <p className="max-w-[540px] text-lg leading-[160%] text-slate">
            Your child builds games and apps on the phone they already have. The parent view shows you
            what they made and what they learned — in plain language.
          </p>
          <div className="flex flex-wrap gap-3.5">
            <PillLink to="/msimbo">Open Codalot — free</PillLink>
            <PillLink to="/parents" variant="outline">
              See the parent view
            </PillLink>
          </div>
          <Kicker className="mt-1 text-slate">WORKS OFFLINE · NO LOGIN TO START · EN + SW</Kicker>
        </div>

        {/* Week-card mockup */}
        <div className="w-full max-w-[460px] shrink-0 rounded-[28px] border border-rule bg-white p-[26px]">
          <div className="mb-3.5 flex items-center justify-between">
            <Kicker className="tracking-[0.12em] text-slate">PARENT VIEW · CURIOUS LION, AGE 9</Kicker>
            <Kicker className="text-mint-dark">THIS WEEK</Kicker>
          </div>
          <div className="relative mb-3.5 h-[120px] overflow-hidden rounded-[18px] bg-mint">
            <div className="absolute right-4 top-3.5 size-7 rounded-full bg-butter" />
            <div className="absolute bottom-[30px] left-[18px] flex gap-2">
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} className="size-5 rounded-[7px] bg-mint-dark" />
              ))}
            </div>
            <div className="absolute bottom-4 left-[18px] h-[5px] w-[170px] rounded-[3px] bg-forest opacity-15" />
          </div>
          <div className="flex flex-col gap-2">
            {[
              ["Built: Garden Path game", "NEW", "text-mint-dark"],
              ["Learned: repeat loops", "CONCEPT", "text-mint-dark"],
              ["Missions finished: 3", "REAL DATA", "text-slate"],
            ].map(([label, tag, tagClass]) => (
              <div key={label} className="flex items-center justify-between">
                <span className="text-sm font-bold leading-[18px] text-forest">{label}</span>
                <Kicker className={tagClass}>{tag}</Kicker>
              </div>
            ))}
          </div>
          <div className="my-3.5 h-px bg-rule" />
          <p className="text-[13px] italic leading-[150%] text-slate">
            “Ask her to show you the garden — she made it herself.”
          </p>
        </div>
      </section>

      {/* Trust cards */}
      <section className="mx-auto grid max-w-[1240px] gap-5 px-6 pb-12 sm:grid-cols-3 lg:px-12">
        {trustCards.map((c) => (
          <div key={c.title} className="flex flex-col gap-2.5 rounded-3xl border border-rule bg-white p-6">
            <span className={`grid size-[34px] place-items-center rounded-xl ${c.iconBg}`}>{c.icon}</span>
            <h3 className="font-sans text-[19px] font-black leading-6 text-forest">{c.title}</h3>
            <p className="text-sm leading-[155%] text-slate">{c.body}</p>
          </div>
        ))}
      </section>

      {/* FAQ */}
      <section className="mx-auto flex max-w-[1240px] flex-col gap-10 px-6 pb-12 md:flex-row lg:px-12">
        <div className="flex w-[300px] shrink-0 flex-col gap-1.5">
          <Kicker className="tracking-[0.12em] text-slate">QUESTIONS PARENTS ASK</Kicker>
          <h3 className="font-sans text-[26px] font-black leading-[115%] tracking-[-0.02em] text-forest">
            Honest answers, no fine print.
          </h3>
        </div>
        <div className="flex-1">
          {faqs.map((f, i) => (
            <div
              key={f.q}
              className={`flex flex-col gap-2 py-[18px] sm:flex-row sm:items-center sm:justify-between ${
                i < faqs.length - 1 ? "border-b border-rule" : ""
              }`}
            >
              <span className="text-[15px] font-bold leading-[18px] text-forest">{f.q}</span>
              <span className="max-w-[400px] text-sm leading-[18px] text-slate sm:text-right">{f.a}</span>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto flex max-w-[1240px] flex-col items-center justify-between gap-6 border-t border-rule px-6 py-8 sm:flex-row lg:px-12">
        <div className="flex flex-col gap-1 text-center sm:text-left">
          <h3 className="font-sans text-2xl font-black leading-[30px] tracking-[-0.02em] text-forest">
            Five minutes from now, they'll have built something.
          </h3>
          <p className="text-sm leading-[18px] text-slate">Hand them the phone — they take it from there.</p>
        </div>
        <div className="flex gap-3">
          <PillLink to="/parents" variant="outline">
            Parent view
          </PillLink>
          <PillLink to="/msimbo" className="bg-butter text-forest-deep">
            Start free →
          </PillLink>
        </div>
      </section>
    </div>
  );
}
