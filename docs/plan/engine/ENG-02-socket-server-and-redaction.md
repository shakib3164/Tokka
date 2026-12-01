# Chunk Plan — `ENG-02`: Socket.IO Server, Reconnect & Redaction

- **Wave:** 4
- **Depends:** `ENG-01`
- **PD items to settle:** `PD-04`, `PD-10`
- **Read first:** `AGENTS.md` -> `docs/IMPLEMENTATION_PLAN.md` -> `docs/ARCHITECTURE.md` -> `docs/DECISIONS.md` -> `docs/GAME_RULES.md` -> `docs/NETWORK_PROTOCOL.md` -> `ENG-02`

---

## Goal & Overview
Wire the authoritative Express + Socket.IO server around `ENG-01`'s pure state machine: manage the in-memory `Map<RoomCode, RoomRecord>`, Zod-validate every incoming event, drive phase/jitter/grace timers, handle `sessionToken` reconnects, and enforce Victim redaction at the network boundary with live Socket.IO integration tests.

## Files Owned
- `server/src/transport/roomStore.ts`
- `server/src/transport/timerManager.ts`
- `server/src/transport/broadcaster.ts`
- `server/src/transport/socketHandlers.ts`
- `server/src/transport/socketServer.ts`
- `server/src/index.ts`
- `server/tests/transport/redaction.integration.test.ts`
- `server/tests/transport/reconnectAndRooms.test.ts`

## Specification
1. `roomStore.ts`: Holds `Map<string, ServerRoomRecord>` (state + socket map + reconnect timers + idle cleanup every `60s` for rooms inactive `> 30 min`).
2. `timerManager.ts`: Executes engine timer effects (`ROLE_ASSIGN` 1.5s, `BUZZER_COUNTDOWN` `3000ms + random(400..1400)ms`, `BUZZER_DRAW` 5s timeout, `SLAP_ANIMATION` 1.8s, `GUESS_PHASE` 10/15/20s, `REVEAL_AND_SWAP` 4s, `10s` disconnect grace) and clears stale timers on phase changes.
3. `broadcaster.ts`:
   - Sends `room:state` individually to each connected socket via `projectStateForPlayer(state, playerId)`.
   - Sends `game:buzzer_go` and `game:false_start` **only** to Attacker sockets (never Victim).
   - Sends `game:slap_impact` with `slapperId: null` to Victim socket and full `slapperId` to Attackers.
4. `socketHandlers.ts`: Parses every incoming event with `@tokka/shared` Zod schemas before dispatching to `ENG-01`.
5. `server/src/index.ts`: Express app (`CORS`, `/health` JSON endpoint, optional static client serving in `NODE_ENV=production`) + Socket.IO server listening on `PORT || 3001`.

## Tasks
- [ ] Implement `roomStore.ts` and `timerManager.ts` with clean timer cancellation and stale-room eviction.
- [ ] Implement `broadcaster.ts` enforcing per-socket `projectStateForPlayer` and Victim-safe event targeting.
- [ ] Implement `socketHandlers.ts` (Zod validation + ack callbacks + `sessionToken` reconnect) and `socketServer.ts`.
- [ ] Update `server/src/index.ts` to boot Express + Socket.IO cleanly (exporting factory for tests).
- [ ] Write `redaction.integration.test.ts` spinning up an ephemeral Socket.IO server with 3 real `socket.io-client` sockets (1 Victim + 2 Attackers), playing through false-start, buzz, and slap, and asserting Victim socket NEVER receives `slapperId` or false-starter IDs before `REVEAL_AND_SWAP`.
- [ ] Write `reconnectAndRooms.test.ts` testing room creation/join, invalid Zod payload rejection, `10s` reconnect restoration, and host migration.
- [ ] Run `npm run check` and confirm all unit and integration tests pass.

## Acceptance Checks
- **Automated:** `npm run check` passes; all Socket.IO integration tests pass.
- **Manual:** Start server (`npm run dev`), check `http://localhost:3001/health` returns `{ ok: true }`.

## Out of Scope
- AI bot automation (`ENG-03`) or frontend Socket client (`UI-01`).
