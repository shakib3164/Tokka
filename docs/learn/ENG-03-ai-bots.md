# `ENG-03`: Server-Side AI Bot Controller

## 1. What Was Built
Implemented the server-side AI bot system (`botNames.ts`, `botController.ts`), hooked it into `socketServer.ts` on room updates/cleanup/shutdown, and added Vitest fake-timer coverage in `server/tests/bots/botController.test.ts`.

## 2. Key Concepts
- **Engine-Action Parity:** Bots never mutate `RoomState` directly—they dispatch `SYNC_BOTS`, `BUZZ`, `GUESS`, and `EMOTE` through the exact same `reduceRoom` pipeline as human sockets.
- **Idempotent Sync & Timer Cleanup:** `BotController` tracks `phase:roundNumber` per room so repeated `room:state` updates don't reschedule timers, and cancels all pending `setTimeout`s on phase change or room deletion.
- **Human-Like Timing:** Bots buzz `320–950ms` after `BUZZER_DRAW` (`8%` early false-start chance), guess after `2–5.5s` when Victim, and occasionally send bluff emotes (`35%`).

## 3. Data Flow
```text
socketServer.dispatch() ──► BotController.onRoomUpdated(state, dispatch)
                                ├── LOBBY -> SYNC_BOTS (if count differs)
                                └── Active Phase -> setTimeout -> BUZZ / GUESS / EMOTE
```

## 4. File Tour
| File | Responsibility |
| :--- | :--- |
| `server/src/bots/botNames.ts` | Courtyard bot names (`Bot Babu`, `Bot Mitu`, etc.) and unique avatar picker |
| `server/src/bots/botController.ts` | Per-room bot timer scheduler, lobby sync, and clean cancellation |
| `server/src/transport/socketServer.ts` | Hooks `BotController` into `dispatch`, room cleanup, and `close()` |
| `server/tests/bots/botController.test.ts` | Fake-timer tests for sync, false starts, buzzing, guessing, emotes, cleanup |

## 5. Try It Yourself
Run `npm run test` to run `botController.test.ts`, or toggle **Fill with AI Bots** in the Waiting Room once `UI-01` is wired.
