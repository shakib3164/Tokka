# `ENG-01`: Pure Game State Machine & Unit Tests

## 1. What Was Built
Implemented the pure, deterministic server game engine in `server/src/engine/` (`types`, `roomFactory`, `matchSummary`, `projection`, `gameReducer`) with zero `socket.io` or timer side effects, backed by 3 Vitest suites covering buzzer races, false-start lockouts, role swaps, host migration, and Victim anti-cheat redaction.

## 2. Key Concepts
- **Declarative Side Effects (`EngineEffect`):** `reduceRoom(state, action, nowMs, rng)` returns `{ state, effects }` instead of calling `setTimeout` or `socket.emit`, keeping every transition 100% deterministic and testable.
- **Anti-Cheat Projection (`projectStateForPlayer`):** Strips `sessionToken` from all players and redacts `slapperId`, `slapTriggerReason`, `slapperReactionMs`, and `lockedOutAttackerIds` whenever the viewer is the Victim prior to `REVEAL_AND_SWAP`.
- **Role Swap & Streak Tracking:** Right guess awards `+1` to Victim and swaps roles with the Slapper; wrong guess or timeout awards `+1` to Slapper and increments the Victim's consecutive stool streak.

## 3. Data Flow
```text
Transport / Test ──(EngineAction, nowMs)──► reduceRoom() ──► { state, effects[] }
                                                                    │
                                    projectStateForPlayer(state, viewerId)
                                      ├── Victim (pre-reveal) -> redacted round
                                      └── Attackers / Reveal  -> full round
```

## 4. File Tour
| File | Responsibility |
| :--- | :--- |
| `server/src/engine/types.ts` | `RoomState`, `InternalPlayer`, `EngineAction`, `EngineEffect`, `EngineResult` |
| `server/src/engine/roomFactory.ts` | Room/player factories, round initialization, slap/guess resolution, disconnect handling |
| `server/src/engine/gameReducer.ts` | Pure action & phase-timer state machine (`LOBBY` through `MATCH_END`) |
| `server/src/engine/projection.ts` | `projectStateForPlayer` enforcing Victim anti-cheat redaction |
| `server/src/engine/matchSummary.ts` | Tie-aware podium ranking and `Fastest Hand` / `Iron Detective` / `Stool Veteran` awards |
| `server/tests/engine/*.test.ts` | 8 unit tests for reducer, redaction, swaps, disconnects, and host migration |

## 5. Try It Yourself
Run `npm run test` to execute all engine and schema tests, or `npm run check` to run all 4 quality gates.
