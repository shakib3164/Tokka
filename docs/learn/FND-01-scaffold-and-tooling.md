# `FND-01`: Monorepo Scaffold, Tooling & Checks

## 1. What Was Built
Set up the lightweight **Tokka** TypeScript monorepo (`shared/`, `client/`, `server/`) using ESM (`"type": "module"`) and `strict: true`. Added Vite + React 19 + Tailwind CSS v4 on the client, an Express `/health` server smoke entry, Vitest, a custom ESLint layering plugin, a documentation sync validator (`check-docs.mjs`), pre-push hook, and GitHub Actions workflow.

## 2. Key Concepts
- **Composite Shared Workspace:** `@tokka/shared` compiles via `tsc -b` to `dist/` for Node/production while Vite and Vitest alias `@tokka/shared` directly to `shared/src/index.ts` in dev for instant feedback.
- **Automated Layering Guardrails:** `scripts/eslint-game-plugin.mjs` enforces `thin-page-boundary`, `no-socket-in-renderer-or-ui`, `no-cross-feature-imports`, `no-server-import-in-client`, and `no-client-import-in-server`, plus a hard `300`-line limit.
- **Docs-to-Code Sync:** `scripts/check-docs.mjs` prevents documentation drift by verifying chunk checkboxes, learner notes, `AGENTS.md` size, and approved npm packages.

## 3. Data Flow
```text
npm run check
  ├── npm run typecheck  -> tsc -b shared -> client -> server
  ├── npm run lint       -> eslint.config.mjs + scripts/eslint-game-plugin.mjs
  ├── npm run test       -> vitest run (aliasing @tokka/shared)
  └── npm run check:docs -> scripts/check-docs.mjs
```

## 4. File Tour
| File | Responsibility |
| :--- | :--- |
| `package.json`, `tsconfig.base.json` | Root workspace scripts (`dev`, `build`, `check`) and strict TS defaults |
| `shared/`, `client/`, `server/` | Minimal ESM workspaces, Vite + Tailwind v4 client, Express `/health` server |
| `eslint.config.mjs`, `scripts/eslint-game-plugin.mjs` | Unidirectional architecture rules + `max-lines: 300` |
| `scripts/check-docs.mjs`, `vitest.config.ts` | Docs/dependency integrity checks and Vitest runner config |
| `.githooks/pre-push`, `.github/workflows/check.yml` | Local pre-push and CI enforcement of `npm run check` |

## 5. Try It Yourself
Run `npm run check` to verify typechecking, linting, tests, and docs, or run `npm run dev` and visit `http://localhost:5173` and `http://localhost:3001/health`.
