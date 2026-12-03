# Chunk Plan — `ENG-03`: Server-Side AI Bot Controller

- **Wave:** 4
- **Depends:** `ENG-01`, `ENG-02`
- **PD items to settle:** `PD-02`
- **Read first:** `AGENTS.md` -> `docs/IMPLEMENTATION_PLAN.md` -> `docs/ARCHITECTURE.md` -> `docs/DECISIONS.md` -> `docs/GAME_RULES.md` -> `ENG-03`

---

## Goal & Overview
Implement server-side AI bots so a single player or duo can host and play a full 3–8 player **Tokka** match, complete with realistic buzzer reaction jitter, occasional human-like false starts, guessing logic, and bluff emotes.

## Files Owned
- `server/src/bots/botNames.ts`
- `server/src/bots/botController.ts`
- `server/tests/bots/botController.test.ts`
- `server/src/transport/socketServer.ts` *(hook bot lifecycle callbacks after `ENG-02` completes)*

## Specification
1. When `botsEnabled` is toggled on or `botCount` changes in `LOBBY`, sync deterministic bot players (`isBot: true`, `ready: true`, fun courtyard names like `Bot Babu`, `Bot Mitu`, `Bot Pintu`, unique unused avatars) without exceeding `MAX_PLAYERS` (`8`).
2. Bots behave strictly through engine actions (`buzz`, `guess`, `emote`):
   - **Buzzer Draw:** On `BUZZER_DRAW`, schedule each non-locked bot to buzz after `320ms–950ms`. On `BUZZER_COUNTDOWN`, ~`8%` chance per round a bot false-starts `150ms–400ms` early.
   - **Guess Phase (Bot as Victim):** Wait `2000ms–5500ms` and guess a random Attacker.
   - **Bluff Emotes (Bot as Attacker):** During `GUESS_PHASE`, ~`35%` chance per bot to emit one random bluff emote between `1500ms–6000ms`.
3. Cancel all pending bot timers cleanly on phase change, player departure, or room deletion.

## Tasks
- [x] Create `server/src/bots/botNames.ts` with friendly bot display names and avatar picker helper.
- [x] Implement `server/src/bots/botController.ts` scheduling and cancelling bot buzzer, guess, and emote timers cleanly.
- [x] Hook `botController` into `server/src/transport/socketServer.ts` on state transitions and lobby settings updates.
- [x] Write `server/tests/bots/botController.test.ts` using Vitest fake timers to verify bot sync, reaction delays, false starts, guessing, and timer cleanup.
- [x] Run `npm run check` and confirm zero failures or leaked timers.

## Acceptance Checks
- **Automated:** `npm run check` passes; `botController.test.ts` passes cleanly with fake timers.
- **Manual:** Verified in multi-tab/solo browser session once `UI-01` & `UI-02` are wired (1 human + 2 AI bots play full rounds).

## Out of Scope
- Client UI for the bot toggle (`UI-01`).
