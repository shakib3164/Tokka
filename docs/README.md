# Tokka Documentation Index

Welcome to the **Tokka** engineering documentation hub. All planning, architecture, game rules, screen specifications, and chunk execution plans live here.

---

## Mandatory Read Order for Coding Sessions

1. **[AGENTS.md](file:///d:/docoumant/Sublime%20code/Tokka/AGENTS.md)** — Global rulebook, work loop, Contract Lock, ask-first gates, and verification rules.
2. **[IMPLEMENTATION_PLAN.md](file:///d:/docoumant/Sublime%20code/Tokka/docs/IMPLEMENTATION_PLAN.md)** — Live chunk tracker (Waves 0–7), Contract Lock table, Activity Log, and Deviation Log.
3. **[ARCHITECTURE.md](file:///d:/docoumant/Sublime%20code/Tokka/docs/ARCHITECTURE.md)** — Monorepo layout, Zustand + Canvas 2D boundary, unidirectional ESLint rules, `npm run check` spec, and Approved Dependencies Log.
4. **[DECISIONS.md](file:///d:/docoumant/Sublime%20code/Tokka/docs/DECISIONS.md)** — Accepted decisions, Proposed Defaults (`PD-01`–`PD-12`), and Open Questions (`OQ-*`).
5. **Relevant Domain & Screen Docs** (below) for the chunk you are executing.
6. **Assigned Chunk Spec** in `docs/plan/<category>/<ID>-<slug>.md`.

---

## Directory Map

### Core Planning & Governance
| File | Purpose |
| :--- | :--- |
| [AGENTS.md](file:///d:/docoumant/Sublime%20code/Tokka/AGENTS.md) | Root agent rulebook (`< 12,000` chars enforced) |
| [docs/README.md](file:///d:/docoumant/Sublime%20code/Tokka/docs/README.md) | This documentation index and directory map |
| [docs/IMPLEMENTATION_PLAN.md](file:///d:/docoumant/Sublime%20code/Tokka/docs/IMPLEMENTATION_PLAN.md) | Live status board, Contract Lock, Activity & Deviation Logs |
| [docs/DECISIONS.md](file:///d:/docoumant/Sublime%20code/Tokka/docs/DECISIONS.md) | Product & technical decisions (`PD-01`–`PD-12`, `OQ-*`) |
| [docs/CONTRIBUTOR_PROMPT.md](file:///d:/docoumant/Sublime%20code/Tokka/docs/CONTRIBUTOR_PROMPT.md) | Copy-paste session prompt template + 8-part handoff format |

### Product, Architecture & Technical Specs
| File | Purpose |
| :--- | :--- |
| [docs/PRODUCT_SPEC.md](file:///d:/docoumant/Sublime%20code/Tokka/docs/PRODUCT_SPEC.md) | Features, acceptance criteria, edge cases, v1 Out of Scope |
| [docs/ARCHITECTURE.md](file:///d:/docoumant/Sublime%20code/Tokka/docs/ARCHITECTURE.md) | Stack, workspaces, ESM resolution, layering, `npm run check` |
| [docs/GAME_RULES.md](file:///d:/docoumant/Sublime%20code/Tokka/docs/GAME_RULES.md) | Authoritative state machine, Mermaid diagram, buzzer/swap/disconnect rules |
| [docs/NETWORK_PROTOCOL.md](file:///d:/docoumant/Sublime%20code/Tokka/docs/NETWORK_PROTOCOL.md) | Socket.IO event contracts, Zod validation, Victim redaction spec |
| [docs/RENDERING_AND_AUDIO.md](file:///d:/docoumant/Sublime%20code/Tokka/docs/RENDERING_AND_AUDIO.md) | Canvas 2D courtyard stage, cartoon rigs, slap/flinch animation, Howler.js SFX |
| [docs/DESIGN_SYSTEM.md](file:///d:/docoumant/Sublime%20code/Tokka/docs/DESIGN_SYSTEM.md) | Tailwind v4 `@theme` soil/arcade palette, typography, components |
| [docs/PERFORMANCE.md](file:///d:/docoumant/Sublime%20code/Tokka/docs/PERFORMANCE.md) | 60fps canvas budget, latency fairness, bundle budget, QA log |

### Screen Specifications (`docs/screens/`)
| File | Screen / View |
| :--- | :--- |
| [landing-lobby.md](file:///d:/docoumant/Sublime%20code/Tokka/docs/screens/landing-lobby.md) | Home screen: Create Room / Join Room by code |
| [room-waiting.md](file:///d:/docoumant/Sublime%20code/Tokka/docs/screens/room-waiting.md) | Waiting room: roster, avatar picker, bot toggle, settings |
| [game-stage-victim.md](file:///d:/docoumant/Sublime%20code/Tokka/docs/screens/game-stage-victim.md) | Victim POV: blindfolded buildup, slap flinch, turnaround guess |
| [game-stage-attacker.md](file:///d:/docoumant/Sublime%20code/Tokka/docs/screens/game-stage-attacker.md) | Attacker POV: buzzer draw, false-start lockout, slap watch, bluff emotes |
| [round-reveal.md](file:///d:/docoumant/Sublime%20code/Tokka/docs/screens/round-reveal.md) | Post-guess reveal, role-swap banner, scoreboard delta |
| [match-summary.md](file:///d:/docoumant/Sublime%20code/Tokka/docs/screens/match-summary.md) | Final podium, match awards, Play Again flow |
| [how-to-play-and-settings.md](file:///d:/docoumant/Sublime%20code/Tokka/docs/screens/how-to-play-and-settings.md) | Rules modal & Howler audio/controls settings drawer |

### Executable Chunk Plans (`docs/plan/`)
- **Foundation:** [DOC-00](file:///d:/docoumant/Sublime%20code/Tokka/docs/plan/foundation/DOC-00-documentation.md), [FND-01](file:///d:/docoumant/Sublime%20code/Tokka/docs/plan/foundation/FND-01-scaffold-and-tooling.md), [FND-02](file:///d:/docoumant/Sublime%20code/Tokka/docs/plan/foundation/FND-02-shared-protocol-and-types.md), [FND-03](file:///d:/docoumant/Sublime%20code/Tokka/docs/plan/foundation/FND-03-design-tokens-and-shell.md)
- **Engine:** [ENG-01](file:///d:/docoumant/Sublime%20code/Tokka/docs/plan/engine/ENG-01-game-state-machine.md), [ENG-02](file:///d:/docoumant/Sublime%20code/Tokka/docs/plan/engine/ENG-02-socket-server-and-redaction.md), [ENG-03](file:///d:/docoumant/Sublime%20code/Tokka/docs/plan/engine/ENG-03-ai-bots.md)
- **Gameplay 2D & Audio:** [GFX-01](file:///d:/docoumant/Sublime%20code/Tokka/docs/plan/gameplay-2d/GFX-01-canvas-stage-and-characters.md), [GFX-02](file:///d:/docoumant/Sublime%20code/Tokka/docs/plan/gameplay-2d/GFX-02-slap-and-pov-animations.md), [AUD-01](file:///d:/docoumant/Sublime%20code/Tokka/docs/plan/gameplay-2d/AUD-01-howler-sfx.md)
- **UI:** [UI-01](file:///d:/docoumant/Sublime%20code/Tokka/docs/plan/ui/UI-01-lobby-and-waiting-room.md), [UI-02](file:///d:/docoumant/Sublime%20code/Tokka/docs/plan/ui/UI-02-in-game-hud-and-buzzer.md), [UI-03](file:///d:/docoumant/Sublime%20code/Tokka/docs/screens/../plan/ui/UI-03-reveal-and-match-summary.md)
- **Release:** [REL-01](file:///d:/docoumant/Sublime%20code/Tokka/docs/plan/release/REL-01-polish-e2e-and-deploy.md)

### Learning Notes & References
- [docs/learn/README.md](file:///d:/docoumant/Sublime%20code/Tokka/docs/learn/README.md) — 5-section learner note template (one created per completed chunk).
- [docs/reference/README.md](file:///d:/docoumant/Sublime%20code/Tokka/docs/reference/README.md) — Art, soil palette, and custom `.mp3`/`.wav` SFX reference dropzone.
