# Implementation Plan — Tokka

Live source of truth for chunk status, wave ordering, Contract Lock governance, Activity Log, and Deviation Log.

**Status Legend:** `[ ]` Not Started | `[~]` In Progress (Claimed) | `[x]` Done & Verified

---

## Contract Lock

Only the current Lock Holder may modify `shared/` contract files. Once `FND-02` is marked `[x]`, `shared/` contracts lock for all downstream chunks unless the human explicitly approves a contract change and logs a Deviation entry.

| File | Status | Lock Holder | Locked Since | Notes |
| :--- | :--- | :--- | :--- | :--- |
| `shared/src/types.ts` | Locked | `— (Locked)` | `2026-12-02` | Locked upon `FND-02` completion |
| `shared/src/protocol.ts` | Locked | `— (Locked)` | `2026-12-02` | Locked upon `FND-02` completion |
| `shared/src/schemas.ts` | Locked | `— (Locked)` | `2026-12-02` | Locked upon `FND-02` completion |
| `shared/src/constants.ts` | Locked | `— (Locked)` | `2026-12-02` | Locked upon `FND-02` completion |

---

## Wave & Chunk Roadmap

### Wave 0 — Documentation & Architecture
| ID | Chunk | Depends | Blocking `PD-*` | Status | Owner | Spec |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `DOC-00` | Stage-0 Documentation & Planning | — | — | `[x]` | Stage-0 Architect | [DOC-00](file:///d:/docoumant/Sublime%20code/Tokka/docs/plan/foundation/DOC-00-documentation.md) |

### Wave 1 — Monorepo & Guardrails
| ID | Chunk | Depends | Blocking `PD-*` | Status | Owner | Spec |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `FND-01` | Monorepo Scaffold, Tooling & Checks | `DOC-00` | `PD-03`, `PD-12` | `[x]` | Antigravity (2026-12-02) | [FND-01](file:///d:/docoumant/Sublime%20code/Tokka/docs/plan/foundation/FND-01-scaffold-and-tooling.md) |

### Wave 2 — Shared Contracts & UI Shell
| ID | Chunk | Depends | Blocking `PD-*` | Status | Owner | Spec |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `FND-02` | Shared Protocol, Types & Zod Schemas | `FND-01` | `PD-02`, `PD-04`, `PD-05`, `PD-06`, `PD-07`, `PD-08` | `[x]` | Antigravity (2026-12-02) | [FND-02](file:///d:/docoumant/Sublime%20code/Tokka/docs/plan/foundation/FND-02-shared-protocol-and-types.md) |
| `FND-03` | Tailwind v4 Design Tokens & App Shell | `FND-01` | `PD-01`, `PD-03`, `PD-11` | `[x]` | Antigravity (2026-12-02) | [FND-03](file:///d:/docoumant/Sublime%20code/Tokka/docs/plan/foundation/FND-03-design-tokens-and-shell.md) |

### Wave 3 — Core Engine & Base 2D Stage
| ID | Chunk | Depends | Blocking `PD-*` | Status | Owner | Spec |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `ENG-01` | Pure Game State Machine & Unit Tests | `FND-02` | `PD-05`, `PD-06`, `PD-07`, `PD-08`, `PD-10` | `[x]` | Antigravity (2026-12-02) | [ENG-01](file:///d:/docoumant/Sublime%20code/Tokka/docs/plan/engine/ENG-01-game-state-machine.md) |
| `GFX-01` | 2D Courtyard Soil Stage & Cartoon Rigs | `FND-02`, `FND-03` | `PD-01`, `PD-03` | `[x]` | Antigravity (2026-12-02) | [GFX-01](file:///d:/docoumant/Sublime%20code/Tokka/docs/plan/gameplay-2d/GFX-01-canvas-stage-and-characters.md) |

### Wave 4 — Real-Time Server, Bots, Slap Animations & Audio
| ID | Chunk | Depends | Blocking `PD-*` | Status | Owner | Spec |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `ENG-02` | Socket.IO Server, Reconnect & Redaction | `ENG-01` | `PD-04`, `PD-10` | `[x]` | Antigravity (2026-12-02) | [ENG-02](file:///d:/docoumant/Sublime%20code/Tokka/docs/plan/engine/ENG-02-socket-server-and-redaction.md) |
| `ENG-03` | Server-Side AI Bot Controller | `ENG-01`, `ENG-02` | `PD-02` | `[x]` | Antigravity (2026-12-03) | [ENG-03](file:///d:/docoumant/Sublime%20code/Tokka/docs/plan/engine/ENG-03-ai-bots.md) |
| `GFX-02` | Open-Hand Slap, Victim Flinch & POVs | `GFX-01` | `PD-01`, `PD-08` | `[x]` | Antigravity (2026-12-03) | [GFX-02](file:///d:/docoumant/Sublime%20code/Tokka/docs/plan/gameplay-2d/GFX-02-slap-and-pov-animations.md) |
| `AUD-01` | Howler.js SFX Engine & Audio Clips | `FND-03` | `PD-09` | `[x]` | Antigravity (2026-12-02) | [AUD-01](file:///d:/docoumant/Sublime%20code/Tokka/docs/plan/gameplay-2d/AUD-01-howler-sfx.md) |

### Wave 5 — Lobby & Active Gameplay UI
| ID | Chunk | Depends | Blocking `PD-*` | Status | Owner | Spec |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `UI-01` | Socket Service, Lobby & Waiting Room | `ENG-02`, `FND-03`, `AUD-01` | `PD-02`, `PD-04`, `PD-11` | `[x]` | Antigravity (2026-12-03) | [UI-01](file:///d:/docoumant/Sublime%20code/Tokka/docs/plan/ui/UI-01-lobby-and-waiting-room.md) |
| `UI-02` | In-Game HUD, Buzzer & Guess Controls | `GFX-02`, `AUD-01`, `UI-01` | `PD-05`, `PD-07`, `PD-08`, `PD-11` | `[x]` | Antigravity (2026-12-03) | [UI-02](file:///d:/docoumant/Sublime%20code/Tokka/docs/plan/ui/UI-02-in-game-hud-and-buzzer.md) |

### Wave 6 — Reveal, Scoreboard & Match End
| ID | Chunk | Depends | Blocking `PD-*` | Status | Owner | Spec |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `UI-03` | Round Reveal, Role Swap & Match Summary | `UI-02` | `PD-06` | `[x]` | Antigravity (2026-12-03) | [UI-03](file:///d:/docoumant/Sublime%20code/Tokka/docs/plan/ui/UI-03-reveal-and-match-summary.md) |

### Wave 7 — QA, Performance & Production Release
| ID | Chunk | Depends | Blocking `PD-*` | Status | Owner | Spec |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `REL-01` | Multi-Tab QA, Audit & Prod Deployment | `ENG-03`, `UI-03` | `PD-12` | `[x]` | Antigravity (2026-12-03) | [REL-01](file:///d:/docoumant/Sublime%20code/Tokka/docs/plan/release/REL-01-polish-e2e-and-deploy.md) |

---

## Activity Log

| Date | Chunk | Agent / Builder | Summary of Work | Checks Run |
| :--- | :--- | :--- | :--- | :--- |
| `2026-12-02` | `DOC-00` | Stage-0 Architect | Created `AGENTS.md` and complete `docs/` tree (governance, architecture, rules, network protocol, rendering/audio, design system, performance, 7 screen specs, 14 chunk plans, learn/reference guides) for **Tokka**. | Verified file inventory (35 new files) and `AGENTS.md` length `< 12,000` chars. |
| `2026-12-02` | `FND-01` | Antigravity | Scaffolded minimal ESM npm workspaces (`shared/`, `client/`, `server/`), installed approved deps, added custom ESLint layering plugin, `check-docs.mjs`, Vitest, git hook, and CI workflow. | `npm run check` (all 4 gates pass), `npm run build`, and `npm run dev` health/client smoke check. |
| `2026-12-02` | `FND-02` | Antigravity | Defined `@tokka/shared` constants, domain/projected Victim-safe types, Socket.IO `ClientToServerEvents`/`ServerToClientEvents`, Zod validators, and Vitest schema tests; locked `shared/` contracts. | `npm run check` (`typecheck`, `lint`, 4/4 `vitest`, `check:docs`) and `npm run build` pass. |
| `2026-12-02` | `FND-03` | Antigravity | Configured Tailwind v4 `@theme` courtyard soil tokens, Zustand `useGameStore`, `AudioService` contract/stub, 7 cartoon UI primitives, thin page shells, and `App.tsx` router. | `npm run check` (`typecheck`, `lint`, 4/4 `vitest`, `check:docs`) and `npm run build` pass. |
| `2026-12-02` | `ENG-01` | Antigravity | Implemented pure deterministic game reducer, room/round helpers, match podium/awards, and anti-cheat `projectStateForPlayer` Victim redaction with 8 Vitest tests. | `npm run check` (`typecheck`, `lint`, 12/12 `vitest`, `check:docs`) and `npm run build` pass. |
| `2026-12-02` | `GFX-01` | Antigravity | Built 1080p HTML5 Canvas 2D warm village courtyard soil stage, offscreen cached background + wooden stool, 8 modular cartoon character rigs, `layoutMath`, and `StageController`/`CanvasStage`. | `npm run check` (`typecheck`, `lint`, 16/16 `vitest`, `check:docs`) and `npm run build` pass. |
| `2026-12-02` | `AUD-01` | Antigravity | Implemented Howler.js `audioEngine` with `localStorage` persistence & unlock, generated 8 default `.wav` clips in `client/public/sfx/`, and added mocked unit tests. | `npm run check` (`typecheck`, `lint`, 16/16 `vitest`, `check:docs`) and `npm run build` pass. |
| `2026-12-02` | `ENG-02` | Antigravity | Built Express + Socket.IO server, `RoomStore`, `timerManager` (`10s` reconnect grace + phase timers), Zod boundary validation, Victim-safe `broadcaster`, and 2 live Socket.IO integration tests. | `typecheck`, `lint`, `check:docs`, `build`, and 18/18 `vitest` (integration tests run with local socket bind) pass. |
| `2026-12-03` | `GFX-02` | Antigravity | Implemented open-hand cartoon slap timeline, Victim flinch + dizzy stars + screen shake, capped soil dust particles, blindfolded Victim POV, bluff emote bubbles, and `slapAnimator` tests. | `typecheck`, `lint`, `check:docs`, `build`, and 19/19 `vitest` pass. |
| `2026-12-03` | `ENG-03` | Antigravity | Implemented server-side `BotController`, friendly bot name/avatar generator, `socketServer` lifecycle hook, and Vitest fake-timer tests for lobby sync, buzzer jitter, false starts, guessing, and emotes. | `typecheck`, `lint`, `check:docs`, `build`, and 21/21 `vitest` pass. |
| `2026-12-03` | `UI-01` | Antigravity | Built typed `socketService` + `sessionStorage` reconnect, Landing screen (create/join/8-avatar picker), Waiting Room (roster, Ready, host settings & AI bot toggle), TopBar, Rules & Audio Settings modals. | `typecheck`, `lint`, `check:docs`, `build`, and 21/21 `vitest` pass. |
| `2026-12-03` | `UI-02` | Antigravity | Built live `GameStagePage` (`100dvh`), `GameHeaderHud`, `AttackerBuzzerHud` (`Space` + giant mobile tap), `BluffEmoteBar` (`1.5s` cooldown), `VictimGuessHud` (canvas + quick-pick), and `useGameplayAudio`. | `typecheck`, `lint`, `check:docs`, `build`, and 21/21 `vitest` pass. |
| `2026-12-03` | `UI-03` | Antigravity | Built `RoundRevealOverlay` + `LiveScoreStrip` (`guess_correct`/`guess_wrong` SFX), `PodiumView`, `AwardsGrid`, and `MatchSummaryPage` with Host `Play Again` and `Leave Room`. | `typecheck`, `lint`, `check:docs`, `build`, and 21/21 `vitest` pass. |
| `2026-12-03` | `REL-01` | Antigravity | Verified `NODE_ENV=production` single-server static serving, logged bundle & automated redaction metrics in `docs/PERFORMANCE.md`, and created `README.md`, `Dockerfile`, and `render.yaml`. | `typecheck`, `lint`, `check:docs`, `build`, `NODE_ENV=production` probe, and 21/21 `vitest` pass. |

---

## Deviation Log

| Date | Chunk | Requested Change | Approved By | Rationale & Doc Updated |
| :--- | :--- | :--- | :--- | :--- |
| `2026-12-02` | `FND-02` | Add `'**/.vite/**'` to `eslint.config.mjs` `ignores` (outside `FND-02` `Files owned`). | User (`2026-12-02`) | `npm run dev` creates `client/.vite/deps/*.js` which caused `eslint .` to fail. Updated `eslint.config.mjs`. |
| `2026-12-02` | `FND-03` | Update `client/src/main.tsx` (owned by `FND-01`) to import `./index.css` and mount `<App />`. | User (`2026-12-02`) | Required so the `FND-03` shell and Tailwind v4 courtyard theme render instead of the `FND-01` `SmokeApp`. |
