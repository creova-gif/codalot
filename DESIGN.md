---
name: Codalot
description: Creative coding & spatial learning for kids — playful, phone-first, bilingual EN/SW
colors:
  forest: "#173E35"
  forest-light: "#24574B"
  forest-deep: "#0C241E"
  cream: "#FFFDF5"
  fog: "#EEF3F0"
  mint: "#B9E8CD"
  mint-dark: "#287359"
  butter: "#FFD66B"
  coral: "#EF705E"
  coral-dark: "#D4573F"
  coral-light: "#F8A08D"
  berry: "#B751A9"
  berry-deep: "#823A7B"
  lilac: "#E9C5F3"
  slate: "#5B6B66"
  rule: "#D8E3DE"
typography:
  display:
    fontFamily: "Nunito, ui-sans-serif, system-ui, sans-serif"
    fontWeight: 900
    lineHeight: 1.05
  body:
    fontFamily: "DM Sans, ui-sans-serif, system-ui, sans-serif"
    fontWeight: 400
    lineHeight: 1.6
  mono:
    fontFamily: "DM Mono, ui-monospace, monospace"
    fontWeight: 400
rounded:
  sm: "9px"
  md: "16px"
  lg: "28px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.butter}"
    textColor: "{colors.forest-deep}"
    rounded: "{rounded.md}"
    padding: "12px 24px"
  button-primary-hover:
    backgroundColor: "{colors.butter}"
    textColor: "{colors.forest-deep}"
  card-surface:
    backgroundColor: "#FFFFFF"
    textColor: "{colors.forest}"
    rounded: "{rounded.lg}"
    padding: "24px"
  chip:
    backgroundColor: "{colors.mint}"
    textColor: "{colors.forest}"
    rounded: "{rounded.full}"
    padding: "4px 12px"
---

# Design System: Codalot

## Overview

**Creative North Star: "The Quest Map"**

Codalot is an illustrated adventure map a kid unfolds: pathways to choose, milestones earned, terrain that gets richer as you go. Every surface answers to that metaphor — the learn dashboard reads as a map of pathways, missions are stops, progress is a trail of stars, and the Msimbo block studio is the clearing where things get built. A kid should always be able to see where they are, what's next, and how far they've come.

The world is warm and physical. It borrows its warmth from East African life (gardens, markets, matatu routes — the mission settings) rather than from abstract gamification chrome: cream paper, forest ink, sunlit-butter actions, clay-and-berry accents. It is deliberately not the dark-purple, glassy, neon-accented look of generic ed-tech dashboards — the EduView-style navy surfaces that predated this system were removed as anti-references, and purple/indigo gradient chrome stays out.

**Key Characteristics:**

- Phone-first 390px layouts that scale up to a single shared 1240px rail; nothing assumes a laptop.
- Chunky tactile controls — big rounded corners, hard "pressed" bottom lips, font-black Nunito labels — sized for small hands and classroom taps.
- Warm-paper surfaces (cream, fog, white cards) with forest ink; never pure-black or corporate-gray chrome.
- Bilingual EN/SW as a visual constraint: every label tolerates Swahili length without breaking rhythm.
- Real data only — progress, counters, and stats always come from the kid's actual state; nothing on screen is decorative invention.

## Colors

A warm storybook palette: forest greens for ink and depth, cream paper, sunlit butter for action, and a clay/berry/lilac accent family for categories and rewards.

### Primary
- **Forest** (#173E35): the ink of the world — headlines, primary text, the app shell's dark bands, and the base of hero surfaces. Lightens to forest-light (#24574B) for secondary ink and deepens to forest-deep (#0C241E) for the darkest bands and button lip shadows.
- **Butter** (#FFD66B): the action color — primary CTAs, RUN controls, progress highlights, and the brand mark tile. Butter on forest is the signature action pairing.

### Secondary
- **Mint** (#B9E8CD): friendly fill for chips, badges, success states, and soft highlight tiles; mint-dark (#287359) is its ink for text on light surfaces.
- **Coral** (#EF705E): energy and alert-adjacent warmth — Start/Sound block categories, destructive-adjacent accents; darkens to coral-dark (#D4573F) and lightens to coral-light (#F8A08D) for tints.
- **Berry** (#B751A9): the playful accent — Quest categories, rewards, stickers, and creative surfaces like Sound Studio; berry-deep (#823A7B) for lips and pressed states, lilac (#E9C5F3) for soft tints.

### Neutral
- **Cream** (#FFFDF5): the paper — page background under everything.
- **Fog** (#EEF3F0): recessed surface — inset panels, wells, alternating card ground.
- **Rule** (#D8E3DE): hairline borders; most borders are forest at 8–30% alpha rather than a separate gray.
- **Slate** (#5B6B66): muted secondary text on light surfaces — a green-tinted gray, never pure gray.

### Named Rules

**The Sunlight Rule.** Butter is reserved for forward action and earned progress — the one warm spotlight on the map. A butter element must always be tappable or earned; it never decorates.

**The Forest Ink Rule.** Text, dark surfaces, and hard shadow lips use the forest ramp — never pure black (#000), slate-900, or off-kit navy. A dark pixel in Codalot is a green-inked pixel.

**The Tactile Press Rule.** Interactive primary controls carry a hard bottom lip (`box-shadow: 0 3–6px 0 <deeper tone of the element's own hue>`). The lip is the shadow of a real press — diffused blur is reserved for things that float (cards, modals), never for things that press.

## Typography

**Display / Body / Label-Mono Fonts:** Nunito (display and UI voice, self-hosted variable woff2), DM Sans (body copy), DM Mono (code, room codes, technical labels). All fonts are self-hosted in `public/fonts/` — no CDN dependency, which keeps the app fast on classroom connections and avoids leaking requests to third parties.

Nunito's rounded, black-weighted letterforms are the product's voice: headers run at font-black (900) with tight leading; buttons and chips inherit the same heavy weight so labels read as friendly blocks, not wireframe text. DM Sans carries reading-length copy at comfortable 1.6 leading. DM Mono signals "machine talk" — room slugs, class codes, code snippets.

### Hierarchy

- **Display:** Nunito 900 — hero headlines on marketing pages and dashboard heroes (roughly 2.5–4rem, tight leading ~1.05).
- **Headline:** Nunito 900 — card titles and section headers (1.25–1.875rem).
- **Label:** Nunito 800–900, often uppercase tracked (`text-xs font-black uppercase`) — topic badges, button labels, micro-CTAs.
- **Body:** DM Sans 400–600 — descriptions, parent-facing copy, lesson text.
- **Mono:** DM Mono — class codes, slugs, block output, anything the kid should read as literal.

## Layout

A single shared rail: `max-width: 1240px`, centered, with `padding-inline: 20px` on phones and `32px` from `sm` up. Header chrome and every page's outer column sit on the same rail; narrower content (prose, heroes, focused tasks) nests inside as centered `max-w-2xl/3xl` columns — nested headings need not align to the rail's left edge; that variance is intentional editorial layout.

- **Phone-first:** surfaces are designed at 390px and scale up; grid columns collapse to a single stack below `lg`.
- **Section rhythm:** sections breathe in 24–32px gaps (`gap-6`/`gap-8`); card interiors pad 24px.
- **Density:** Operate surfaces (dashboards, studio) keep tighter 12–16px rhythm; marketing and Read surfaces open up.

## Elevation & Depth

Two kinds of depth, and they mean different things:

- **The Press** — a hard, un-blurred bottom lip in a deeper tone of the element's own color (`0 3–6px 0 #0C241E`, `…#823A7B`, `…#A87B1B`, etc.). Every lip color is the deeper sibling of its face color — forest-deep under forest, berry-deep under berry, darkened butter under butter. This is the product's signature tactile signal: if it has a lip, a kid can press it. Selected states add or deepen the lip rather than scaling.
- **The Float** — soft ambient blur for surfaces that hover: `shadow-card` (0 10px 30px, forest at 8%) for resting cards, `shadow-float` (0 12px 30px, forest at 16%) for raised/modal surfaces. Float shadows always tint toward forest, never neutral black.

Hover states prefer a small lift (`-translate-y-0.5`) over color shifts; selected states prefer lip + border over scale transforms (a `scale` on a bordered card shifts its visual box — measured and removed).

## Shapes

Generous storybook radii at every scale — nothing in Codalot is sharp-cornered.

- **sm 9px** — the brand mark tile and tight chips.
- **md 16px** (`rounded-2xl`) — buttons, inputs, list cards, and most interactive controls.
- **lg 28px** (`rounded-[28px]`) — feature cards, hero panels, modal shells.
- **full** — pills, avatars, progress tracks, and badge chips.

Borders are thin and mostly tonal: `border-forest/8–30` on white and cream surfaces; hairlines use `rule` where forest alpha would be too soft. Selected interactive states upgrade to a solid `border-forest` (same 1–2px width — selection is signaled by color and lip, never by a width change that shifts layout).

## Components

The recurring anatomy, distilled from the shipped code:

- **Press Button (primary):** butter face, forest-deep ink, Nunito 800–900 label, `rounded-2xl`, `shadow-[0_4px_0_#0C241E]` lip; hover lifts slightly, active state can deepen the lip. Secondary variants swap the face to mint/white with the same lip discipline (lip = deeper sibling hue).
- **Card:** white face on cream or fog ground, `rounded-[28px]`, `border-forest/10`, `shadow-card`; interior padding 24px, Nunito headline over DM Sans body.
- **Chip / Badge:** mint or lilac fill (or berry for reward/quest contexts), forest or berry-deep ink, `rounded-full`, uppercase Nunito label at `text-[10–12px]`.
- **Selected List Row:** white card, `border-forest`, hard lip `shadow-[0_4px_0_#173E35]` — the "pressed flat against the map" state.
- **Dark Band:** forest/forest-deep hero and footer surfaces; butter CTAs and mint accents live on these, cream text for copy.
- **Block Chips (Msimbo):** category-colored chunky blocks (clay, sunflower-deep, leaf, forest, berry) — each Blockly category owns one kit hue end-to-end.

## Do's and Don'ts

**Do:**

- Do reach for kit tokens first (`forest`, `butter`, `mint`, `berry`, `coral`, `cream`, `fog`, `slate`, `rule`) — every UI hue should trace to this palette.
- Do give every tappable primary control a hard lip in its own hue's deeper tone.
- Do keep stat displays honest — render real state (missions, stars, XP from `activeRoom`) and let empty states say so.
- Do test Swahili label lengths on every new control.
- Do keep accent families consistent per domain: butter = action/progress, berry = creative/quest, clay-coral = start/sound, mint = success/friendly fill.

**Don't:**

- Don't introduce off-palette accents — no Tailwind `purple`/`indigo`/`violet`/`emerald`/`sky`/`rose`/`blue` classes; the swept list is now empty and should stay that way. (One grandfathered exception: the amber "Campfire Wind-Down" firelight theme, which is intentional scene art.)
- Don't put blur shadows on buttons or hard lips on floating surfaces — press and float are different signals.
- Don't use pure black, neutral grays, or white page backgrounds; ink is forest, paper is cream.
- Don't change border width to signal selection — it shifts layout; use color and lip.
- Don't fabricate metrics, testimonials, or counts — ever.
