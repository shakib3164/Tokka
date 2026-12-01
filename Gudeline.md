```markdown

\# Stage-0 Architect Prompt (`DOC-00`) — 2D Web Game: "Slap \& Guess"



You are acting as the \*\*Stage-0 Software Architect\*\* for a new web-based 2D multiplayer party game built with \*\*React, TypeScript, and supporting 2D/real-time libraries\*\*.



Your job in this session (`DOC-00`) is \*\*strictly documentation and planning\*\*.

\- \*\*DO NOT\*\* run `npm install`, scaffold Vite/Node projects, create `src/` application code, or write configs yet.

\- \*\*DO\*\* create `AGENTS.md` and the complete `docs/` directory tree defined below so that all subsequent coding sessions execute through disjoint, wave-ordered chunks with machine-enforced guardrails and human-in-the-loop approval gates.



\---



\## 1. Product Vision \& Core Gameplay Rules



\*\*Working Title:\*\* Slap \& Guess \*(confirm via `PD-01`)\*

\*\*Genre:\*\* 2D web-based social deduction \& reaction party game.

\*\*Players:\*\* Minimum \*\*3 players\*\* per match (1 \*\*Victim\*\* + at least 2 \*\*Attackers\*\*). Support up to 8 players \*(confirm via `PD-02`)\*, plus optional \*\*AI Bot\*\* fill so a single developer or 2 friends can play/test a full 3+ player match.



\### Core Round Loop (State Machine)

1\. \*\*Lobby (`LOBBY`)\*\*: Host creates a room (receives a short room code / shareable link); players join, pick a display name and 2D character avatar, and toggle Ready. Match starts once at least 3 players (humans + optional bots) are present.

2\. \*\*Role Assignment (`ROLE\_ASSIGN`)\*\*: Round 1 randomly selects 1 player as the \*\*Victim\*\*; all other players become \*\*Attackers\*\*.

&#x20;  - \*\*Stage Positioning (2D):\*\* The \*\*Victim\*\* sits on a stool/chair in the foreground facing away from the lineup (blindfolded / eyes covered during the attack phase). The \*\*Attackers\*\* stand in a visible horizontal lineup behind the Victim.

3\. \*\*Buzzer Draw (`BUZZER\_COUNTDOWN` -> `BUZZER\_DRAW`)\*\*:

&#x20;  - Every round, all Attackers enter a synchronized \*\*buzzer draw\*\*.

&#x20;  - A countdown plays (`3... 2... 1... SLAP!`), with optional slight randomized jitter before the `GO` signal to prevent pre-firing \*(confirm via `PD-05`)\*.

&#x20;  - The \*\*first Attacker\*\* to press the Attack button (or `Space` key) after the signal wins the right to slap this round.

&#x20;  - Define explicit rules for \*\*false starts\*\* (pressing before `GO`) and \*\*timeouts\*\* (nobody presses in time) as `PD-\*` defaults.

4\. \*\*The Slap (`SLAP\_ANIMATION`)\*\*:

&#x20;  - \*\*Attackers' View:\*\* See the buzzer winner dash up behind the sitting Victim, play a comical 2D head-slap animation (with impact star/comic burst, screen shake, and slap SFX), and dash back into the lineup.

&#x20;  - \*\*Victim's View (Critical Information Asymmetry):\*\* The Victim's screen MUST NOT reveal who won the buzzer or moved. During `BUZZER\_DRAW` and `SLAP\_ANIMATION`, the Victim only sees their own front-facing/blindfolded perspective (e.g., suspense buildup, footsteps audio, then sudden slap impact + screen shake + dizzy stars). \*\*Security rule:\*\* The server MUST redact `slapperId` from all network payloads sent to the Victim until `REVEAL\_AND\_SWAP`.

5\. \*\*The Guess (`GUESS\_PHASE`)\*\*:

&#x20;  - The Victim turns around to face the full lineup of Attackers (all standing innocently in position) and clicks/selects the Attacker they believe slapped them before the guess timer expires.

&#x20;  - Attackers watch live (and can optionally trigger harmless visual bluff emotes like whistling/sweating — propose as `PD-08`).

6\. \*\*Reveal \& Role Swap (`REVEAL\_AND\_SWAP`)\*\*:

&#x20;  - Reveal who actually slapped the Victim.

&#x20;  - \*\*If the Victim guesses WRONG:\*\* The Victim \*\*remains the Victim\*\* for the next round.

&#x20;  - \*\*If the Victim guesses RIGHT:\*\* The Victim \*\*swaps roles with the Attacker who slapped them\*\* — that Attacker becomes the new \*\*Victim\*\*, and the former Victim joins the \*\*Attackers\*\*.

7\. \*\*Next Round / Match End (`MATCH\_END`)\*\*:

&#x20;  - Continue looping rounds until the match end condition is reached (or endless mode with host "End Match" — propose scoring and win conditions in `PD-06`).



\---



\## 2. Target Tech Stack \& Architecture Baseline



Design `docs/ARCHITECTURE.md` around a clean TypeScript monorepo (`shared/`, `client/`, `server/`) so the authoritative game state machine and buzzer race run server-side while the 2D canvas and React UI stay cleanly separated:



\- \*\*Workspace:\*\* npm workspaces (`shared/`, `client/`, `server/`), TypeScript `strict: true` everywhere.

\- \*\*Client UI:\*\* React 19 + Vite + Tailwind CSS + Lucide icons.

\- \*\*2D Game Stage:\*\* HTML5 2D Canvas (custom lightweight 60fps render loop driven by `requestAnimationFrame` and pure interpolation helpers in `client/src/game/`) OR `pixi.js` — propose the default and lock it via `PD-03`. Keep 2D rendering strictly decoupled from React state and WebSocket transport.

\- \*\*Audio:\*\* Web Audio API procedural SFX (or lightweight Howler.js + bundled SFX) with a global mute/volume toggle \*(confirm via `PD-09`)\*.

\- \*\*Real-Time Multiplayer Server:\*\* Node.js + Express + `socket.io` (in-memory room state for v1; zero database required).

\- \*\*Testing \& Quality:\*\* Vitest (unit tests for pure state machine, buzzer tie-breaking, role swaps, and victim payload redaction), ESLint with a custom project plugin, `tsc --noEmit`, and `scripts/check-docs.mjs`.



\### Unidirectional Layering Rules (to be enforced by ESLint)

\- `shared/`: Pure TypeScript types, Zod/runtime payload validators, game constants, and pure state-transition helpers (zero React, zero DOM, zero Socket.IO imports).

\- `server/src/engine/`: Pure authoritative game loop \& room state machine (no direct Socket.IO emits inside pure state reducers).

\- `server/src/transport/`: Thin Socket.IO handlers translating events <-> engine calls and applying role-based state projection (`projectStateForPlayer(state, playerId)`).

\- `client/src/pages/`: Thin route/view wrappers only.

\- `client/src/features/<feature>/`: Feature-scoped components and hooks. \*\*No cross-feature imports.\*\*

\- `client/src/game/`: Pure 2D canvas renderer, character rig/sprite animation, particle/screen-shake effects. \*\*No direct socket calls inside renderer files.\*\*

\- `client/src/services/socket/`: Single WebSocket client boundary; UI components never touch raw sockets directly.



\---



\## 3. Proposed Defaults (`PD-\*`) to Seed in `docs/DECISIONS.md`



Mark these as `Proposed` in `docs/DECISIONS.md` (with the owning chunk IDs that cannot begin until each is confirmed `Accepted` by the human):



\- \*\*`PD-01` Game Title \& Visual Theme:\*\* Working title "Slap \& Guess", playful 2D cartoon arcade style (bold outlines, expressive slapstick animations, bright stage lighting, comic impact effects).

\- \*\*`PD-02` Player Capacity \& Bots:\*\* Min 3, max 8 players per room. Optional "Fill with AI Bots" toggle in lobby (bots participate in buzzer draws with realistic reaction times, slap, and make guesses) so 1–2 humans can play or QA-test.

\- \*\*`PD-03` 2D Rendering Library:\*\* Native HTML5 Canvas 2D with custom sprite/vector character rigs (zero heavy engine bundle, fast load, full control) vs. `pixi.js`. Recommend Canvas 2D as baseline.

\- \*\*`PD-04` Multiplayer Topology:\*\* Real-time online rooms with 4–6 character room codes via Node + Socket.IO (also works seamlessly on LAN / local multi-tab testing). Local single-device pass-and-play is out of scope for v1 because simultaneous buzzer draws require separate inputs.

\- \*\*`PD-05` Buzzer Draw Rules (Jitter, False Start, Timeout):\*\* Countdown `3-2-1` + random `400ms–1400ms` delay before `SLAP!` prompt. Pressing before `SLAP!` locks that Attacker out for the current round (false start). If all Attackers false-start or nobody presses within `5s`, randomly pick an Attacker to slap so rounds never stall.

\- \*\*`PD-06` Scoring \& Match End Condition:\*\* Attackers earn `+1` point when they slap and escape detection; Victim earns `+1` point when they guess correctly (and escapes the chair). Match modes: Endless (host ends anytime) or First-to-N Points / Fixed Round Count (default: 10 rounds).

\- \*\*`PD-07` Turn Timers:\*\* Guess phase timer = `15s` (auto-random guess or auto-miss on timeout); Reveal phase = `4s` before next round starts automatically.

\- \*\*`PD-08` Attacker Bluffing / Micro-Tells:\*\* During `GUESS\_PHASE`, Attackers can trigger 3–4 playful pose/emote buttons (e.g., Innocent Whistle, Sweating, Pointing, Smirk) to bluff the Victim—purely cosmetic, no unfair forced tells.

\- \*\*`PD-09` Sound Effects:\*\* Synthesized Web Audio API cartoon SFX (countdown ticks, buzzer ding, running footsteps, slap smack, laugh/gasp, role-swap fanfare) with mute button—no external audio asset licensing needed for v1.

\- \*\*`PD-10` Disconnect \& Host Migration:\*\* If the Victim disconnects mid-round, round resets and a random Attacker becomes Victim (if >= 3 players remain; otherwise return to Lobby). If the Host disconnects, promote the earliest-joined human player.

\- \*\*`PD-11` Device Support:\*\* Desktop + Mobile web browsers (responsive layout; Attack button is a large tap target on mobile and `Space` on desktop; landscape-friendly 2D canvas stage).

\- \*\*`PD-12` Hosting / Deployment Target:\*\* Local dev via single `npm run dev` command (running Vite + Node concurrently) with production static-client + Node server build ready for Render/Fly.io/Railway.



\---



\## 4. Required Directory Tree \& Files to Generate in `DOC-00`



Create \*\*every file\*\* below with thorough, concrete, non-placeholder content:



```text

./

├── AGENTS.md                                 # Global agent rulebook (< 12,000 chars strictly enforced)

└── docs/

&#x20;   ├── README.md                             # Documentation index, numbered read order, directory map

&#x20;   ├── IMPLEMENTATION\_PLAN.md                # Live tracker: Contract Lock, Wave/Chunk Tables, Activity \& Deviation Logs

&#x20;   ├── DECISIONS.md                          # Accepted Decisions, Proposed Defaults (PD-01..PD-12), Open Questions (OQ-\*)

&#x20;   ├── CONTRIBUTOR\_PROMPT.md                 # Copy-paste session prompt template ({{BUILDER}}, {{AGENT\_NAME}}, {{CHUNK\_ID or auto}}, {{NOTES}})

&#x20;   │

&#x20;   ├── PRODUCT\_SPEC.md                       # Complete feature specs, acceptance criteria, edge cases, v1 Out of Scope

&#x20;   ├── ARCHITECTURE.md                       # Stack, workspace layout, Dependency Approval Policy + Log, layering, `npm run check` rules

&#x20;   ├── GAME\_RULES.md                         # Authoritative round state machine, Mermaid state diagram, buzzer/swap/disconnect rules

&#x20;   ├── NETWORK\_PROTOCOL.md                   # Client<->Server Socket.IO events, TypeScript payload contracts, victim redaction anti-cheat spec

&#x20;   ├── RENDERING\_AND\_AUDIO.md                # 2D canvas stage layout, coordinate system, character animation states, Victim vs Attacker POV, SFX map

&#x20;   ├── DESIGN\_SYSTEM.md                      # Color palette, typography, arcade UI tokens, Tailwind conventions, shared component inventory

&#x20;   ├── PERFORMANCE.md                        # FPS budget (60fps canvas), latency/buzzer fairness tolerance, bundle size budget, measurement log

&#x20;   │

&#x20;   ├── screens/                              # Compact 5-section UI specs (metadata, ASCII sketch, components, states, actions)

&#x20;   │   ├── landing-lobby.md                  # Home / Create Room / Join Room by code

&#x20;   │   ├── room-waiting.md                   # Waiting room: player roster, avatar picker, bot toggle, host settings, Start

&#x20;   │   ├── game-stage-victim.md              # Victim POV during countdown, blindfolded slap impact, and turning around to guess

&#x20;   │   ├── game-stage-attacker.md            # Attacker POV: buzzer draw button, false-start lockout, watching slap, bluff emotes

&#x20;   │   ├── round-reveal.md                   # Post-guess reveal overlay, correct/wrong animation, role-swap banner, scoreboard delta

&#x20;   │   ├── match-summary.md                  # Final podium, match stats (most slaps landed, best detective, longest victim streak), Play Again

&#x20;   │   └── how-to-play-and-settings.md       # Rules modal \& audio/controls settings drawer

&#x20;   │

&#x20;   ├── plan/                                 # Executable chunk specs across Waves 0–7 with disjoint `Files owned`

&#x20;   │   ├── foundation/

&#x20;   │   │   ├── DOC-00-documentation.md       # Wave 0 (mark \[x] upon finishing this session)

&#x20;   │   │   ├── FND-01-scaffold-and-tooling.md# Wave 1: Monorepo scaffold, TS strict, Vitest, custom ESLint plugin, check-docs.mjs, git hook, CI

&#x20;   │   │   ├── FND-02-shared-protocol-and-types.md # Wave 2: shared/ types, Socket event contracts, runtime validators, Contract Lock baseline

&#x20;   │   │   └── FND-03-design-tokens-and-shell.md   # Wave 2: Tailwind tokens, UI primitives, App router/views, audio manager stub

&#x20;   │   ├── engine/

&#x20;   │   │   ├── ENG-01-game-state-machine.md  # Wave 3: Pure server state machine (roles, buzzer race, false starts, guess, role swap, scoring) + unit tests

&#x20;   │   │   ├── ENG-02-socket-server-and-redaction.md # Wave 4: Express + Socket.IO rooms, disconnect/host migration, victim payload redaction tests

&#x20;   │   │   └── ENG-03-ai-bots.md             # Wave 4: Server-side AI bot controller (reaction jitter, guessing heuristic) + unit tests

&#x20;   │   ├── gameplay-2d/

&#x20;   │   │   ├── GFX-01-canvas-stage-and-characters.md # Wave 3: 60fps HTML5 Canvas 2D stage, stool/lineup layout, cartoon character rigs \& idle states

&#x20;   │   │   ├── GFX-02-slap-and-pov-animations.md     # Wave 4: Victim blindfold POV, attacker lunge-slap-retreat animation, particles, screen shake

&#x20;   │   │   └── AUD-01-web-audio-sfx.md       # Wave 4: Procedural Web Audio SFX engine (ticks, buzzer, footsteps, slap, fanfare) + mute/volume controls

&#x20;   │   ├── ui/

&#x20;   │   │   ├── UI-01-lobby-and-waiting-room.md # Wave 5: Landing screen, create/join room, avatar picker, bot toggle, room settings, client socket service

&#x20;   │   │   ├── UI-02-in-game-hud-and-buzzer.md # Wave 5: Victim guess controls, Attacker buzzer button (`Space`/tap), false-start indicator, bluff emotes, timers

&#x20;   │   │   └── UI-03-reveal-and-match-summary.md # Wave 6: Round reveal \& role-swap transitions, live scoreboard, match podium \& Play Again flow

&#x20;   │   └── release/

&#x20;   │       └── REL-01-polish-e2e-and-deploy.md # Wave 7: Multi-tab QA pass, latency/anti-cheat verification, responsive mobile audit, prod build \& README

&#x20;   │

&#x20;   ├── learn/

&#x20;   │   └── README.md                         # Standard 5-section 1-page learner note template (What Was Built, Key Concepts, Data Flow, File Tour, Try It Yourself)

&#x20;   └── reference/

&#x20;       └── README.md                         # Placeholder index for any visual/art references the human drops in later



```



\---



\## 5. Mandatory Guardrails \& Workflow Rules to Bake into `AGENTS.md` and `FND-01`



\### `AGENTS.md` Requirements (MUST stay strictly under `12,000` characters)



1\. \*\*Strict Read Order (6 steps):\*\* `AGENTS.md` -> `docs/IMPLEMENTATION\_PLAN.md` -> `docs/ARCHITECTURE.md` -> `docs/DECISIONS.md` -> relevant domain/screen docs -> assigned chunk `.md`.

2\. \*\*Standard Work Loop:\*\*

\* Verify all `Depends` chunks are `\[x]` and all required `PD-\*` items are `Accepted` before starting.

\* Claim the chunk (`\[\~]`, owner, start date) in `docs/IMPLEMENTATION\_PLAN.md`, commit `chore(plan): claim <ID>` on `main` (or current base branch).

\* Create an isolated branch `feat/<ID>-<slug>`.

\* Present a plain-language plan + exact `Files owned` list and \*\*STOP to wait for human approval\*\* before writing code.

\* Execute subtasks one by one: update docs if needed -> write code -> run checks -> tick `- \[x]` in chunk file -> commit.

\* Finish chunk: write `docs/learn/<ID>-<slug>.md`, mark `\[x]` + append Activity Log row in `docs/IMPLEMENTATION\_PLAN.md`, run `npm run check`, output the 8-part handoff report, and \*\*STOP\*\* (never auto-start the next chunk; human reviews, tests in browser, and merges).





3\. \*\*Scope, Ownership \& Contract Lock:\*\*

\* Only edit files listed in the chunk's `Files owned` (plus tracker/learn docs).

\* \*\*Contract Lock\*\* table in `docs/IMPLEMENTATION\_PLAN.md`: only the lock holder may edit `shared/src/protocol.ts` or `shared/src/types.ts` after `FND-02`.





4\. \*\*Ask-First Gates:\*\* Never add/upgrade npm packages, alter `shared/` contracts after `FND-02`, alter visual tokens/architecture, weaken lint/check rules, or build out-of-scope features without human approval and a Deviation Log entry.

5\. \*\*Honesty \& Verification:\*\* Never claim a chunk is done without running `npm run check` after the final edit. Report exact commands/outputs and explicitly list what was NOT manually verified across multiple browser tabs/mobile viewports. Keep files `< 200` lines (hard ESLint cap `300` lines).



\### Machine-Enforced `npm run check` Spec (to be documented in `ARCHITECTURE.md` and `FND-01`)



Define four automated scripts wired into `.githooks/pre-push` and `.github/workflows/check.yml`:



1\. `npm run typecheck` — `tsc --noEmit` across `shared`, `client`, and `server` (`strict: true`).

2\. `npm run lint` — ESLint + custom `scripts/eslint-game-plugin.mjs` enforcing:

\* No `any`, no unexplained `@ts-ignore`, `max-lines: 300`.

\* `thin-page-boundary` (pages/views compose features only).

\* `no-socket-in-renderer-or-ui` (2D canvas renderer \& UI primitives never import `socket.io-client`).

\* `no-cross-feature-imports` (`client/src/features/A` cannot import `client/src/features/B`).

\* `no-server-import-in-client` and `no-client-import-in-server`.





3\. `npm run test` — Vitest unit test suite (must include anti-cheat tests proving `slapperId` is never leaked to the Victim before `REVEAL\_AND\_SWAP`).

4\. `npm run check:docs` — `node scripts/check-docs.mjs` verifying:

\* `AGENTS.md` is strictly `< 12,000` characters.

\* Chunk status (`\[x]` / `\[\~]` / `\[ ]`) in `docs/IMPLEMENTATION\_PLAN.md` matches `- \[x]` / `- \[ ]` task checkboxes in `docs/plan/\*\*/\*.md`.

\* Every `\[x]` chunk (except `DOC-00`) has an Activity Log row and a `docs/learn/<ID>-<slug>.md` file.

\* Every Socket.IO event name in `shared/src/protocol.ts` is documented in `docs/NETWORK\_PROTOCOL.md`.

\* Every non-baseline dependency in any `package.json` is logged in `docs/ARCHITECTURE.md`'s Approved Dependencies Log.







\### `docs/CONTRIBUTOR\_PROMPT.md` Requirements



Include a copy-paste template with placeholders `{{BUILDER}}`, `{{AGENT\_NAME}}`, `{{CHUNK\_ID or auto}}`, and `{{NOTES}}`, ending with the mandatory \*\*8-part handoff report\*\*:



1\. What was built

2\. How it works

3\. Files touched

4\. Checks run (exact commands \& pass/fail results)

5\. Manual browser / multi-tab test steps

6\. Deviations (if any)

7\. Open questions

8\. Next unblocked chunks



\---



\## 6. Stage-0 Execution Instructions



1\. Write `AGENTS.md` and every file listed in Section 4.

2\. Ensure every chunk in `docs/plan/` has: `Depends`, `PD items to settle`, `Read first`, plain-language `Goal \& Overview`, exhaustive disjoint `Files owned`, `Specification`, ordered `- \[ ]` `Tasks`, `Acceptance Checks` (automated + manual multi-tab browser checks), and `Out of Scope`.

3\. Verify `AGENTS.md` is under `12,000` characters.

4\. Mark `DOC-00` as `\[x]` in `docs/IMPLEMENTATION\_PLAN.md` and add the initial Activity Log row.

5\. \*\*STOP immediately after completing `DOC-00`.\*\* Present a concise summary of all created files and list `PD-01` through `PD-12` for my review and sign-off before we start `FND-01`.



