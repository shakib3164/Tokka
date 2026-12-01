# Architecture Specification — Tokka

## 1. Tech Stack Summary

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| Monorepo | npm workspaces + TypeScript (`strict: true`, `"type": "module"`) | Shared contracts across `shared/`, `client/`, `server/` |
| Frontend UI | React 19 + Vite + Tailwind CSS v4 (`@tailwindcss/vite`) + Lucide React | Lobby, buzzer CTA, emote bar, reveal, podium |
| Client State | Zustand (`useGameStore`) | Authoritative snapshot store readable without React re-renders |
| 2D Stage | HTML5 Canvas 2D (`1920×1080` logical space) | 60fps courtyard soil stage, cartoon rigs, slap & flinch animations |
| Audio | Howler.js (`howler`, `@types/howler`) | `.mp3`/`.wav` SFX playback, mute/volume persistence, unlock |
| Backend | Node.js + Express + Socket.IO + in-memory `Map<RoomCode, RoomState>` | Authoritative buzzer race, timers, victim state redaction |
| Validation | Zod | Runtime validation on every Socket.IO client event |
| Quality & Dev | Vitest + ESLint (flat config + custom plugin) + `tsc --noEmit` + `concurrently` + `tsx` | Automated guardrails (`npm run check`) & single `npm run dev` |

---

## 2. Monorepo & ESM Resolution Strategy

```text
Tokka/
├── package.json              # Root workspaces ["shared", "client", "server"], scripts: dev, build, check
├── tsconfig.base.json        # strict: true, ES2022, NodeNext/Bundler compatible settings
├── eslint.config.mjs         # Root flat ESLint config + scripts/eslint-game-plugin.mjs
├── scripts/
│   ├── eslint-game-plugin.mjs
│   └── check-docs.mjs
├── shared/                   # @tokka/shared — pure TS types, constants, Zod schemas
├── client/                   # @tokka/client — Vite + React 19 + Tailwind v4 + Zustand + Canvas 2D + Howler
└── server/                   # @tokka/server — Express + Socket.IO + pure engine + AI bots
```

### Preventing Workspace ESM Friction
- Every workspace (`root`, `shared`, `client`, `server`) declares `"type": "module"`.
- `@tokka/shared` exports clean entrypoints pointing to `./dist/index.js` (and `"types": "./dist/index.d.ts"`), while `tsconfig` path aliases / Vite `resolve.alias` can map `@tokka/shared` cleanly in dev (`tsx` watches server + `tsc -w` or direct `src` alias in Vite/Vitest) and production compiles `shared` first (`npm run build -w @tokka/shared`) before `server` and `client`.

---

## 3. Zustand vs. 60fps Canvas 2D Separation

To prevent React re-renders from causing frame drops during 60fps animations:

1. **Zustand (`client/src/stores/gameStore.ts`)** holds **only authoritative snapshots** received from Socket.IO (`roomState`, `connectionStatus`, `localPlayerId`, `lastError`, `lastEmoteEvent`, `lastSlapImpact`).
2. **React components** subscribe selectively (`useGameStore((s) => s.roomState?.phase)`) for HUD overlays, timers, and buttons.
3. **Canvas 2D Renderer (`client/src/game/`)** NEVER calls React hooks. It reads snapshots via `useGameStore.getState()` and listens to state transitions via `useGameStore.subscribe(...)`.
4. **Per-frame Animation State** (character positions, dash progress, open-hand slap arc, victim flinch angle, soil dust particles, orbiting stars, screen shake) lives strictly in plain mutable TypeScript objects inside `client/src/game/StageController.ts`.

---

## 4. Unidirectional Layering Rules (ESLint Enforced)

```text
shared/  <───────────────────────────────────────────────┐
  ▲                                                      │
  ├──── server/src/engine/   (pure state machine, no IO) │
  │       ▲                                              │
  │     server/src/transport/ (Socket.IO + Zod + redact) │
  │                                                      │
  └──── client/src/                                      │
          ├── services/socket/  (ONLY socket.io-client)  │
          ├── services/audio/   (Howler.js SFX manager)  │
          ├── stores/           (Zustand store)          │
          ├── game/             (Canvas 2D, no socket)   │
          ├── components/       (UI primitives, no socket)
          ├── features/<name>/  (no cross-feature import)
          └── pages/            (thin route/view shells)─┘
```

### Custom ESLint Plugin (`scripts/eslint-game-plugin.mjs`)
1. `no-any` / no unexplained `@ts-ignore` / `max-lines: 300` (warn at 220, error at 300).
2. `thin-page-boundary`: `client/src/pages/*` may only import from `features/`, `components/`, `stores/`, `services/`, and `@tokka/shared`—no business reducers or raw canvas math.
3. `no-socket-in-renderer-or-ui`: `client/src/game/`, `client/src/components/`, and `client/src/features/` must NEVER import `socket.io-client` (only `client/src/services/socket/` may).
4. `no-cross-feature-imports`: `client/src/features/A/*` cannot import from `client/src/features/B/*`.
5. `no-server-import-in-client` & `no-client-import-in-server`: Strictly forbids cross-workspace imports between `client/` and `server/`.

---

## 5. Machine-Enforced `npm run check` Gate

Wired into `.githooks/pre-push` and `.github/workflows/check.yml`:

| Command | Tool | What It Verifies |
| :--- | :--- | :--- |
| `npm run typecheck` | `tsc --noEmit` | Strict TypeScript across `shared`, `client`, `server` |
| `npm run lint` | `eslint .` | Zero warnings/errors + all 5 custom layering rules + `max-lines: 300` |
| `npm run test` | `vitest run` | State machine, buzzer ties, swaps, bots, audio mock, and **Victim redaction anti-cheat tests** |
| `npm run check:docs` | `node scripts/check-docs.mjs` | See 5 checks below |

### `scripts/check-docs.mjs` Checks
1. `AGENTS.md` character count is strictly `< 12,000`.
2. Every chunk status (`[x]` / `[~]` / `[ ]`) in `docs/IMPLEMENTATION_PLAN.md` matches task checkboxes in `docs/plan/**/*.md` (`[x]` requires zero unchecked `- [ ]` tasks; `[ ]` requires zero checked `- [x]` tasks).
3. Every `[x]` chunk (except `DOC-00`) has both an Activity Log row in `docs/IMPLEMENTATION_PLAN.md` and a `docs/learn/<ID>-<slug>.md` file.
4. Every Socket.IO event name in `shared/src/protocol.ts` appears in `docs/NETWORK_PROTOCOL.md` (once `shared/src/protocol.ts` exists).
5. Every runtime/dev dependency in any `package.json` appears in the **Approved Dependencies Log** below.

---

## 6. Single-Instance Hosting Architecture

For v1, `@tokka/server` holds rooms in an in-memory `Map<RoomCode, RoomState>`. In production, `@tokka/server` serves the built `@tokka/client/dist` static bundle on the same Express HTTP server (`PORT` env var) and attaches Socket.IO to it. Deploy on a single Node instance (Render, Fly.io, or Railway) so WebSocket connections and room state stay co-located without Redis.

---

## 7. Dependency Approval Policy & Approved Dependencies Log

**Policy:** No agent may install, upgrade, or remove any package in any `package.json` without prior human approval, a Deviation Log entry, and a row in the table below. `scripts/check-docs.mjs` enforces that every installed package is logged here.

### Approved Baseline Dependencies

| Package | Workspace | Kind | Rationale | Approved By |
| :--- | :--- | :--- | :--- | :--- |
| `typescript` | root | dev | Strict TypeScript compiler across workspaces | Stage-0 Baseline |
| `eslint`, `@eslint/js`, `typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`, `globals` | root | dev | Flat ESLint + React rules | Stage-0 Baseline |
| `vitest` | root | dev | Fast ESM unit & integration tests | Stage-0 Baseline |
| `concurrently` | root | dev | Single `npm run dev` launching Vite + Server | Stage-0 Baseline |
| `zod` | `shared` | prod | Runtime validation at Socket.IO boundary | Stage-0 Baseline |
| `react`, `react-dom` | `client` | prod | React 19 UI shell | Stage-0 Baseline |
| `@types/react`, `@types/react-dom` | `client` | dev | React 19 TypeScript definitions | Stage-0 Baseline |
| `vite`, `@vitejs/plugin-react` | `client` | dev | Frontend bundler & dev server | Stage-0 Baseline |
| `tailwindcss`, `@tailwindcss/vite` | `client` | dev | Tailwind CSS v4 styling & `@theme` tokens | User Approved (`2026-12-02`) |
| `zustand` | `client` | prod | Reactive UI + non-reactive `.getState()` Canvas bridge | User Approved (`2026-12-02`) |
| `lucide-react` | `client` | prod | Crisp arcade/UI icons | Stage-0 Baseline |
| `howler` | `client` | prod | `.mp3`/`.wav` SFX playback (`PD-09`) | User Approved (`2026-12-02`) |
| `@types/howler` | `client` | dev | TypeScript types for Howler.js | User Approved (`2026-12-02`) |
| `socket.io-client` | `client` | prod | Real-time client transport | Stage-0 Baseline |
| `express`, `cors`, `socket.io` | `server` | prod | Authoritative game HTTP + WebSocket server | Stage-0 Baseline |
| `@types/express`, `@types/cors`, `@types/node` | `server` | dev | Node & Express TypeScript types | Stage-0 Baseline |
| `tsx` | `server` | dev | TypeScript ESM watch runner for dev server | Stage-0 Baseline |
