# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Co-primary audiences, confirmed by the owner:
- **Kids in classrooms** — teacher-led sessions on shared/lab devices; join via class code + 3-icon passcode.
- **Kids at home** — solo explorers on a family phone, no teacher or account needed.
- Secondary: **teachers** (live roster, goals, announcements, lesson plans, printable handouts and certificates, passcode resets) and **parents** (a real-progress view of what their kid built and learned).

## Product Purpose

Codalot teaches coding to kids ages 5–19 on the phone the family already has — playful block missions set in East African life (gardens, markets, matatu routes). It exists so kids become builders of their digital world, not only consumers (UN SDG 4). Success is a kid finishing real missions without needing a laptop, an account, or a teacher standing over them.

## Positioning

A coding playground that a neighboring product could not truthfully copy the posture of: zero-PII by design (no names, emails, or child data anywhere — kids are generated names like "Curious Lion 24"), genuinely bilingual EN/SW at every layer, phone-first and offline-tolerant, free forever and MIT-licensed open source.

## Operating Context

- Classrooms and computer labs with shared devices and intermittent connectivity; teachers may lack a projector (printable handouts exist).
- Homes where a shared family phone is the only device.
- Deployed as a SPA + Express API on Netlify (codalot.netlify.app); storage via Netlify Blobs with a file adapter for local dev.

## Capabilities and Constraints

- 20 bilingual missions ("Msimbo" trail) with built-in step guides, journey map, Blockly studio, voxel plaza.
- Classrooms: class code join, live roster, announcements, goals, AI-hint toggle, passcode reset, gallery of classmates' shared projects.
- Teacher surface: dashboard, six-session lesson pack, printable handouts and per-student certificates.
- Parent surface: real progress feed, share links.
- Marketing site: `/`, `/schools`, `/for-parents`, `/open-source`, `/mission`.
- Hard constraint: **no fabricated data** — every number a kid, teacher, or parent sees must derive from real persisted state; aspirational marketing claims are not allowed.

## Brand Commitments

- Name: **Codalot**, by RIFT Labs.
- Voice: warm, playful, honest — English + Kiswahili side by side ("Anza sasa — start now").
- Brand identity kit exists (Paper design file): forest/sunflower/mint/berry palette, Nunito display + DM Sans + DM Mono, pill radii, 1200px container.
- Tagline family: "Every kid can build the world they live in." / "Code a lot. Dream a lot."

## Evidence on Hand

- Real content: 20 missions with bilingual copy, 6 lesson plans, 8 homework items, procedural name generator.
- No testimonials, metrics, press, or case studies — do not fabricate any.
- Repo: github.com/creova-gif/codalot (public, MIT, CONTRIBUTING.md present).

## Product Principles

- Zero-PII privacy is a product feature, not a policy page.
- Kiswahili is a first-class citizen, not a translation layer.
- Honest numbers only — never show invented stats, learners, or outcomes.
- The phone the family already has is the target device.
- Every surface degrades gracefully for solo kids (demo content is always labeled as demo).

## Accessibility & Inclusion

- Ages 5–19 including pre-readers: icon passcodes, minimal required reading, sound cues.
- Low-end Android phones and intermittent connectivity are the design floor.
- WCAG skip-links and focus-visible states are already in the site shell.
