# Coding For Kids - Project Guidelines

Full-stack React SPA (React 18 + React Router 6 + TailwindCSS 3) with an integrated Express server, Vite, Vitest, and TypeScript.

## Quick Reference Commands

- `pnpm dev` - Start dev server (frontend + Express backend on port 8080)
- `pnpm build` - Production build (client + server)
- `pnpm test` - Run Vitest unit/integration tests
- `pnpm typecheck` - Validate TypeScript

## Skill routing

When the user's request matches an available skill, invoke it via the Skill tool. When in doubt, invoke the skill.

Key routing rules:
- Product ideas/brainstorming → invoke `/office-hours`
- Strategy/scope/ambition → invoke `/plan-ceo-review`
- Architecture/design lock → invoke `/plan-eng-review`
- Design system/plan review → invoke `/design-consultation` or `/plan-design-review`
- Full review pipeline → invoke `/autoplan`
- Bugs/errors/investigation → invoke `/investigate`
- QA/testing site behavior → invoke `/qa` or `/qa-only`
- Code review/diff check → invoke `/review`
- Visual polish audit → invoke `/design-review`
- Security audits (OWASP / threat modeling) → invoke `/guard` or `/cso`
- Ship/deploy/PR → invoke `/ship` or `/land-and-deploy`
- Save progress → invoke `/context-save`
- Resume context → invoke `/context-restore`

## Browser QA & Testing with gstack

The gstack headless browser binary is located at:
`~/.gemini/antigravity/scratch/gstack/browse/dist/browse`

```bash
B="$HOME/.gemini/antigravity/scratch/gstack/browse/dist/browse"

# Navigate & dogfood local dev server
$B goto http://localhost:8080
$B snapshot -i
$B screenshot /tmp/app-view.png
$B console --errors
```
