# Chunk Plan — `ENG-01`: Pure Game State Machine & Unit Tests

- **Wave:** 3
- **Depends:** `FND-02`
- **PD items to settle:** `PD-05`, `PD-06`, `PD-07`, `PD-08`, `PD-10`
- **Read first:** `AGENTS.md` -> `docs/IMPLEMENTATION_PLAN.md` -> `docs/ARCHITECTURE.md` -> `docs/DECISIONS.md` -> `docs/GAME_RULES.md` -> `docs/NETWORK_PROTOCOL.md` -> `ENG-01`

---

## Goal & Overview
Implement the pure, deterministic server-side game state machine, scoring/match summary calculator, and anti-cheat `projectStateForPlayer` reducer—with zero Socket.IO dependencies—backed by comprehensive Vitest unit tests.

## Files Owned
- `server/src/engine/types.ts`
- `server/src/engine/roomFactory.ts`
- `server/src/engine/gameReducer.ts`
- `server/src/engine/projection.ts`
- `server/src/engine/matchSummary.ts`
- `server/src/engine/index.ts`
- `server/tests/engine/gameReducer.test.ts`
- `server/tests/engine/projection.test.ts`
- `server/tests/engine/disconnectAndSwap.test.ts`

## Specification
1. Pure functions taking `(state, action, nowMs, rng?)` returning `{ state, effects }` where `effects` describe scheduled timers or targeted broadcasts without calling `setTimeout` or `socket.io` inside reducers.
2. Enforce every rule in `docs/GAME_RULES.md`:
   - `ROLE_ASSIGN` randomizes Round 1 Victim, preserves or swaps Victim on subsequent rounds.
   - `BUZZER_COUNTDOWN` false-start locks out early Attacker; if all Attackers false-start, picks random Attacker (`all_false_start`).
   - `BUZZER_DRAW` resolves first valid buzz (`reactionTimeMs = nowMs - buzzerGoAtMs`) or `5000ms` timeout fallback (`timeout`).
   - `GUESS_PHASE` records Victim's guess (`targetPlayerId`) or timeout miss; enforces `1500ms` bluff emote cooldown.
   - `REVEAL_AND_SWAP`: right guess = `+1` Victim + role swap; wrong/timeout = `+1` Slapper + Victim stays on stool.
   - `MATCH_END`: computes podium + `Fastest Hand`, `Iron Detective`, `Stool Veteran` awards.
   - Permanent disconnect handling (Victim disconnect restarts round if `>= 3` players, else returns to `LOBBY`; Slapper disconnect mid-round restarts round if `>= 3`; Host migration to earliest-joined human).
3. `projectStateForPlayer(state, viewerPlayerId)`:
   - Strictly sets `slapperId = null`, `slapTriggerReason = null`, `slapperReactionMs = null`, and `lockedOutAttackerIds = []` whenever `viewerPlayerId === state.round?.victimId` and `phase` is before `REVEAL_AND_SWAP`.

## Tasks
- [ ] Create `server/src/engine/types.ts` and `roomFactory.ts` (room code generator, player creation, initial stats).
- [ ] Implement `server/src/engine/gameReducer.ts` covering all lobby, round, buzzer, guess, reveal, and disconnect transitions.
- [ ] Implement `server/src/engine/matchSummary.ts` for podium ranking and awards.
- [ ] Implement `server/src/engine/projection.ts` (`projectStateForPlayer`) with strict Victim redaction.
- [ ] Write thorough Vitest suites (`gameReducer.test.ts`, `projection.test.ts`, `disconnectAndSwap.test.ts`) proving buzzer tie-breaking, false-start lockout, all-false-start fallback, role swap, host migration, and 100% Victim redaction across all pre-reveal phases.
- [ ] Run `npm run check` and confirm all tests pass.

## Acceptance Checks
- **Automated:** `npm run check` passes; all Vitest engine & redaction tests pass with zero skips.
- **Manual:** Inspect `projection.test.ts` assertions to verify both `slapperId` and `lockedOutAttackerIds` are stripped for Victim until `REVEAL_AND_SWAP`.

## Out of Scope
- Express/Socket.IO transport (`ENG-02`), timers/room map lifecycle (`ENG-02`), or AI bots (`ENG-03`).
