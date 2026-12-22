# Contributing to LittleMinds

LittleMinds is a free, open-source coding platform for children ages 5–19 —
phone-first, offline-first, English and Kiswahili — aligned to UN SDG 4
(Quality Education). Contributions of every kind are welcome: code, lessons,
translations, design, docs, and classroom feedback.

## Ways in

- **Engineers** — ship the platform: block engine, offline sync, runtime.
  Check issues labeled `good first issue`.
- **Teachers & translators** — write and localize lessons. Markdown lesson
  packs with local stories (boda bodas, markets, wildlife). Kiswahili,
  Luganda, and Amharic are priority languages.
- **Designers & docs** — the full brand kit lives in our Paper file; icon
  sets, printable worksheets, and guides all count as contributions.

## Ground rules

- **Children's safety is non-negotiable.** Zero child PII, no ads, no
  tracking, no third-party SDKs that collect data. See `SECURITY.md`.
- **Offline-first.** Anything that requires connectivity must degrade
  gracefully — our users may have minutes of data a week.
- **Everyday devices.** Assume a low-end Android phone, not a laptop.

## Workflow

1. Fork the repo and branch from `main`.
2. `pnpm install && pnpm dev` — the app runs at `http://localhost:8080`.
3. Keep imports at module top; match existing style (React 18 + TS +
   TailwindCSS 3, Express only where logic must live server-side).
4. Run `pnpm typecheck` and `pnpm test` before opening a PR.
5. Open a PR against `main` with a clear title and a test plan.
6. Sign-off on behavior changes touching kids' data, safety, or curriculum
   gets a second review before merge.

## Reporting issues

Use the issue templates. For security or child-safety concerns, **do not**
open a public issue — follow `SECURITY.md` instead.

## License

By contributing, you agree your work is licensed under the MIT License.
