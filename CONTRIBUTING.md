# Contributing to LittleMinds

LittleMinds is a proprietary project. Contributions are by invitation only; see [LICENSE](LICENSE).

## Development setup

Requires Node.js 20+ and pnpm.

```bash
pnpm install
pnpm dev        # client + Express API on http://localhost:8080
```

## Quality gates

Run these before opening a pull request:

```bash
pnpm typecheck
pnpm test
pnpm build
```

## Pull requests

- Keep each PR focused on one change and include tests for new behaviour.
- Use Conventional Commit messages (`feat:`, `fix:`, `docs:` ...).
- Never commit `.env` files, credentials or any child's personal data. LittleMinds is zero-PII by design.

## Code of Conduct

This project follows the [Contributor Covenant](CODE_OF_CONDUCT.md).
