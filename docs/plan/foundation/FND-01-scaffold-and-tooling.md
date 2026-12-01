# Chunk Plan — `FND-01`: Monorepo Scaffold, Tooling & Checks

- **Wave:** 1
- **Depends:** `DOC-00`
- **PD items to settle:** `PD-03` (Accepted), `PD-12`
- **Read first:** `AGENTS.md` -> `docs/IMPLEMENTATION_PLAN.md` -> `docs/ARCHITECTURE.md` -> `docs/DECISIONS.md` -> `FND-01`

---

## Goal & Overview
Initialize the TypeScript (`strict: true`, ESM `"type": "module"`) npm workspaces monorepo (`shared/`, `client/`, `server/`) and install the machine-enforced `npm run check` guardrail suite (`typecheck`, custom ESLint layering plugin, Vitest, `check:docs`, pre-push git hook, and GitHub Actions workflow).

## Files Owned
- `package.json`
- `tsconfig.base.json`
- `eslint.config.mjs`
- `.gitignore`
- `scripts/eslint-game-plugin.mjs`
- `scripts/check-docs.mjs`
- `.githooks/pre-push`
- `.github/workflows/check.yml`
- `shared/package.json`
- `shared/tsconfig.json`
- `shared/src/index.ts` (minimal placeholder export for build smoke test)
- `client/package.json`
- `client/tsconfig.json`
- `client/vite.config.ts`
- `client/index.html`
- `client/src/main.tsx` (minimal smoke entry)
- `server/package.json`
- `server/tsconfig.json`
- `server/src/index.ts` (minimal `/health` placeholder)
- `vitest.config.ts`

## Specification
1. Configure root `package.json` with `"workspaces": ["shared", "client", "server"]`, `"type": "module"`, and scripts:
   - `dev`: `concurrently -n CLIENT,SERVER -c cyan,yellow "npm run dev -w @tokka/client" "npm run dev -w @tokka/server"`
   - `build`: builds `@tokka/shared` -> `@tokka/client` -> `@tokka/server`
   - `typecheck`, `lint`, `test`, `check:docs`, `check` (runs all 4 sequentially).
2. Configure `@tailwindcss/vite` in `client/vite.config.ts` and path alias for `@tokka/shared` in dev/Vitest.
3. Implement `scripts/eslint-game-plugin.mjs` enforcing:
   - `thin-page-boundary`
   - `no-socket-in-renderer-or-ui`
   - `no-cross-feature-imports`
   - `no-server-import-in-client`
   - `no-client-import-in-server`
   Plus `max-lines: 300`, no `any`, no unexplained `@ts-ignore`.
4. Implement `scripts/check-docs.mjs` checking all 5 rules in `docs/ARCHITECTURE.md` Section 5.
5. Install only the approved baseline packages listed in `docs/ARCHITECTURE.md` Section 7.

## Tasks
- [ ] Create root `package.json`, `tsconfig.base.json`, `.gitignore`, and workspace manifests (`shared/`, `client/`, `server/`) with `"type": "module"` and `strict: true`.
- [ ] Install approved npm dependencies via `npm install` and verify clean `package-lock.json`.
- [ ] Configure `client/vite.config.ts` (React + `@tailwindcss/vite`), `client/index.html`, and minimal `main.tsx` + `server/src/index.ts` health check.
- [ ] Configure `vitest.config.ts` and verify workspace smoke tests run.
- [ ] Write `scripts/eslint-game-plugin.mjs` and `eslint.config.mjs` enforcing all 5 layering rules + `max-lines: 300`.
- [ ] Write `scripts/check-docs.mjs` verifying `AGENTS.md` size, chunk checkbox sync, learn notes, protocol doc coverage, and dependency log sync.
- [ ] Add `.githooks/pre-push` and `.github/workflows/check.yml` running `npm run check`.
- [ ] Run `npm run dev` briefly to verify Vite + Express start concurrently, and run `npm run check` to confirm all 4 gates pass.

## Acceptance Checks
- **Automated:** `npm run check` passes (`typecheck`, `lint`, `test`, `check:docs` all exit 0); `npm run build` succeeds.
- **Manual:** Run `npm run dev`, open Vite URL in browser to see placeholder mount, and hit `http://localhost:3001/health` (expected `200 OK`).

## Out of Scope
- Implementing game types, Zod schemas, Tailwind design tokens, Socket.IO handlers, or Canvas rendering.
