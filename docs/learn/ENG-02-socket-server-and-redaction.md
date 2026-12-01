# `ENG-02`: Socket.IO Server, Reconnect & Redaction

## 1. What Was Built
Wired the Express + Socket.IO transport layer (`server/src/transport/` and `server/src/index.ts`) around `ENG-01`'s pure reducer. Added `RoomStore` (in-memory rooms + idle eviction), `timerManager` (phase + `10s` reconnect grace timers), Zod payload validation, Victim-safe per-socket broadcasting, and 2 live Socket.IO integration test suites.

## 2. Key Concepts
- **Per-Socket State Projection:** `broadcaster.ts` emits `room:state` individually per socket via `projectStateForPlayer`, never broadcasting raw `RoomState` to a shared room channel.
- **Targeted Anti-Cheat Events:** `game:buzzer_go` and `game:false_start` skip the Victim's socket completely, and `game:slap_impact` sends `slapperId: null` to the Victim.
- **SessionToken Reconnect:** `room:join` matches an existing `sessionToken` to cancel the `10s` grace timer and rebind the player's new `socket.id`.

## 3. Data Flow
```text
socket.io-client ──► socketHandlers (Zod .safeParse) ──► reduceRoom()
                                                             │
socket.io-client ◄── broadcaster (projectStateForPlayer) ◄───┘
```

## 4. File Tour
| File | Responsibility |
| :--- | :--- |
| `server/src/transport/roomStore.ts` | `Map<RoomCode, ServerRoomRecord>`, socket index, stale-room eviction |
| `server/src/transport/timerManager.ts` | Phase-advance and `10s` disconnect grace timer scheduling/cleanup |
| `server/src/transport/broadcaster.ts` | Executes `EngineEffect`s with Victim redaction & targeted emits |
| `server/src/transport/socketHandlers.ts` | Zod validation, ack responses, `sessionToken` reconnect, event wiring |
| `server/src/transport/socketServer.ts` | `attachSocketServer` orchestrating `RoomStore`, `reduceRoom`, and `broadcaster` |
| `server/src/index.ts` | Express (`/health`, production static serving) + HTTP + Socket.IO entrypoint |
| `server/tests/transport/*.test.ts` | Live Socket.IO integration tests for Victim redaction, Zod errors, reconnects, host migration |

## 5. Try It Yourself
Run `npm run test` to execute all 18 unit and Socket.IO integration tests, or `npm run dev` and hit `http://localhost:3001/health`.
