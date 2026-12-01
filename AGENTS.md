# AGENTS.md — Tokka Engineering Rulebook

Welcome to **Tokka**, a 2D multiplayer social deduction and reaction party game set in a warm village courtyard. Every coding session must follow this rulebook so parallel and sequential chunks stay strictly isolated, type-safe, and verifiable.

---

## 1. Project Identity & Critical Invariants

- **Title:** Tokka
- **Stack:** TypeScript (`strict: true`, ESM `"type": "module"`) npm workspaces (`shared/`, `client/`, `server/`), React 19 + Vite + Tailwind CSS v4 + Zustand + HTML5 Canvas 2D + Howler.js + Node.js + Express + Socket.IO + Zod + Vitest + ESLint.
- **Visual Theme:** Warm village courtyard with layered terracotta/ochre soil background, rustic wooden stool (*pira*), cartoon characters with bold ink outlines, exaggerated open-hand cartoon slap, and dramatic victim flinch.
- **Anti-Cheat Security Invariant (Non-Negotiable):**
  - Before `REVEAL_AND_SWAP`, the server MUST redact **both** `slapperId` **and** `lockedOutAttackerIds` (plus `game:false_start` attacker identities) from every payload sent to the Victim (`projectStateForPlayer(state, playerId)` and targeted Socket.IO broadcasts).
- **Canvas Separation Invariant:**
  - Authoritative state snapshots live in Zustand (`useGameStore`). The 60fps Canvas 2D loop in `client/src/game/` reads snapshots via `useGameStore.getState()` / `.subscribe()` and keeps all per-frame animation state (tweens, particles, limb angles, screen shake) in plain mutable objects—never mutating React/Zustand on every frame.

---

## 2. Strict 6-Step Read Order

Before proposing a plan or writing a single line of code, ALWAYS read in this exact order:

1. `AGENTS.md` (this file)
2. `docs/IMPLEMENTATION_PLAN.md` (check chunk status, dependencies, Contract Lock, Activity/Deviation Logs)
3. `docs/ARCHITECTURE.md` (stack, layering rules, `npm run check`, Approved Dependencies Log)
4. `docs/DECISIONS.md` (verify all `PD-*` items blocking your chunk are `Accepted`)
5. Relevant domain & screen docs (`PRODUCT_SPEC.md`, `GAME_RULES.md`, `NETWORK_PROTOCOL.md`, `RENDERING_AND_AUDIO.md`, `DESIGN_SYSTEM.md`, `PERFORMANCE.md`, `docs/screens/*.md`)
6. Your assigned chunk spec in `docs/plan/<category>/<ID>-<slug>.md`

---

## 3. Standard Chunk Work Loop

1. **Pre-Flight Check:** Confirm every chunk in your chunk's `Depends` list is `[x]` in `docs/IMPLEMENTATION_PLAN.md`, and every blocking `PD-*` item in `docs/DECISIONS.md` is `Accepted`. If any blocker is missing or `Proposed`, **STOP** and ask the human.
2. **Claim Chunk:** Update your chunk row in `docs/IMPLEMENTATION_PLAN.md` to `[~]` with your agent name and start date (`YYYY-MM-DD`). Commit `chore(plan): claim <ID>` on `main` (or current base branch).
3. **Create Isolated Branch:** `git checkout -b feat/<ID>-<slug>`.
4. **Approval Gate (Mandatory):** Present a concise plain-language plan summarizing what you will build, the exact `Files owned` list you will touch, and any questions. **STOP and wait for explicit human approval before creating or editing code.**
5. **Execute Subtasks Iteratively:**
   - Work through the `- [ ]` tasks in your chunk spec in order.
   - Update relevant docs first if clarifying details, write clean code, run local checks, tick `- [x]` in your chunk `.md`, and make small focused commits.
6. **Finish Chunk & Handoff:**
   - Write a 1-page learner note at `docs/learn/<ID>-<slug>.md` following `docs/learn/README.md`.
   - Mark your chunk `[x]` in `docs/IMPLEMENTATION_PLAN.md` and append a row to the **Activity Log** table.
   - Run `npm run check` **after your final edit** and confirm all 4 checks pass.
   - Output the mandatory **8-part handoff report** (defined in `docs/CONTRIBUTOR_PROMPT.md`) and **STOP**. Never auto-start the next chunk; the human reviews, tests in browser, and merges.

---

## 4. Scope, File Ownership & Contract Lock

- **Disjoint Ownership:** Only create or modify files explicitly listed in your chunk's `Files owned` section (plus `docs/IMPLEMENTATION_PLAN.md` and `docs/learn/<ID>-<slug>.md`).
- **No Unowned Edits:** If a task requires editing a file owned by another chunk or outside `Files owned`, STOP and request human approval + a Deviation Log entry.
- **Contract Lock (`shared/`):**
  - `shared/src/protocol.ts`, `shared/src/types.ts`, `shared/src/schemas.ts`, and `shared/src/constants.ts` are **Unlocked** only during `FND-02`.
  - Once `FND-02` completes, the **Contract Lock** table in `docs/IMPLEMENTATION_PLAN.md` switches to **Locked**. No chunk after `FND-02` may alter `shared/` contracts unless the human explicitly grants a lock change and records a Deviation Log entry.

---

## 5. Ask-First Gates (Hard Stops)

NEVER do any of the following without explicit human approval and a Deviation Log row in `docs/IMPLEMENTATION_PLAN.md`:

1. Add, upgrade, or remove any npm dependency in any `package.json` (must also be logged in `docs/ARCHITECTURE.md` Approved Dependencies Log).
2. Modify `shared/` contracts after `FND-02` locks them.
3. Change Tailwind v4 `@theme` design tokens, folder boundaries, or core architecture.
4. Weaken, disable, or bypass any `npm run check` rule (`eslint-disable`, `@ts-ignore`, `@ts-expect-error`, `any`, raising `max-lines`, skipping tests).
5. Implement v1 Out-of-Scope features (accounts, database, text/voice chat, local pass-and-play, custom avatar upload).

---

## 6. Honesty, Verification & Code Quality Rules

- **Full `npm run check` Gate:** Every code chunk must pass all 4 commands after the final edit:
  1. `npm run typecheck` (`tsc --noEmit` across `shared`, `client`, `server`)
  2. `npm run lint` (ESLint + `scripts/eslint-game-plugin.mjs`)
  3. `npm run test` (Vitest unit & redaction test suite)
  4. `npm run check:docs` (`node scripts/check-docs.mjs`)
- **Truthful Reporting:** Report exact commands run and exact observed pass/fail output. Never claim browser, multi-tab, or mobile viewport behavior works unless you (or the human) actually ran it; explicitly list what was **not** manually verified in the browser.
- **File & Function Hygiene:**
  - Target `< 200` lines per source file (hard ESLint cap: `300` lines).
  - Keep functions focused and single-purpose with shallow nesting; avoid duplicated logic.
  - Enforce unidirectional imports: no cross-feature imports (`features/A` -> `features/B`), no `socket.io-client` in `game/` or UI primitives, thin pages only, and no cross-side `client`/`server` imports.
