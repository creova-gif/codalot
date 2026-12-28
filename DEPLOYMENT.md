# Deployment & Operations

Codalot is a static SPA + Express serverless API deployed on **Netlify**, git-connected to `main`. Pushing to `main` is the deploy.

## Production

| Item | Value |
|---|---|
| Site | https://codalot.netlify.app |
| Deploy mechanism | Netlify git-connected builds (push → build → publish) |
| Build command | `npm run build:client` |
| Publish dir | `dist/spa` (see `netlify.toml`) |
| Serverless API | `netlify/functions/api.mjs` wraps the Express app (`/api/*` → function) |

## Environment variables

Set in Netlify → Site configuration → Environment variables:

| Variable | Required | Default | Purpose |
|---|---|---|---|
| `STORAGE_DRIVER` | optional | auto-detect | Explicit override: `blobs` (Netlify Blobs), `file` (local JSON). Unset on Netlify, `AWS_LAMBDA_FUNCTION_NAME`/`NETLIFY` auto-selects blobs. |
| `PING_MESSAGE` | optional | `"ping"` | `/api/ping` health-check payload |

No secrets are required at runtime — the product is zero-PII and has no third-party credentials.

## Storage

- **`blobs`** (production): Netlify Blobs store `codalot`. One JSON blob per room/project/class/feedback record under key prefixes (`rooms/`, `projects/`, `classes/`, `feedback/`). Data survives deploys; nothing to back up manually beyond Netlify's blob durability — exports are possible by listing the store.
- **`file`** (local dev): `.data/codalot-storage.json` in the repo root, gitignored. Delete it to reset a dev environment.

## Deploy procedure

1. `pnpm typecheck && pnpm test && pnpm build` — all must pass locally.
2. Commit and `git push origin main`.
3. Netlify builds automatically (~1–2 min). Verify the deploy state shows `ready` in the Netlify dashboard or via the API.
4. Smoke test: `curl -sI https://codalot.netlify.app` → `200`; `curl https://codalot.netlify.app/api/ping` → JSON message.

## Rollback

- **Fast path**: Netlify dashboard → Deploys → pick the last good deploy → "Publish deploy". No rebuild needed; instant.
- **Git path**: `git revert <bad-sha> && git push origin main` — rebuilds and publishes the revert. Prefer revert over force-push; history stays honest.

## Monitoring & error reporting

- Health check: `GET /api/ping` (uptime-monitor friendly).
- Deploy secrets scanning: enabled at Netlify (0 findings expected — no secrets in the bundle).
- Client crashes: caught by `ErrorBoundary` (`client/components/ErrorBoundary.tsx`) → branded reload screen, logged to console only. No external error-tracking vendor is wired in; user feedback lands via `POST /api/feedback` → `feedback/` records in the blob store.

## Data rights

- No PII exists in the system — rooms are identified by passcode hashes and generated names; feedback stores message text only.
- Classroom/room deletion: remove the blob records under the record's key prefix.
- Self-hosters run `STORAGE_DRIVER=file` and own their data file entirely.

## CI

`.github/workflows/ci.yml` runs `pnpm install --frozen-lockfile` → `typecheck` → `test` → `build` on pushes and PRs to `main`. Netlify's own build is the deploy gate; GitHub Actions is the regression gate.
