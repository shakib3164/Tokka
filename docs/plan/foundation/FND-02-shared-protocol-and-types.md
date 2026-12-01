# Chunk Plan — `FND-02`: Shared Protocol, Types & Zod Schemas

- **Wave:** 2
- **Depends:** `FND-01`
- **PD items to settle:** `PD-02`, `PD-04`, `PD-05`, `PD-06`, `PD-07`, `PD-08`
- **Read first:** `AGENTS.md` -> `docs/IMPLEMENTATION_PLAN.md` -> `docs/ARCHITECTURE.md` -> `docs/DECISIONS.md` -> `docs/GAME_RULES.md` -> `docs/NETWORK_PROTOCOL.md` -> `FND-02`

---

## Goal & Overview
Define the single source of truth in `@tokka/shared` (`shared/src/`) for all game types, constants, 8 cartoon avatar definitions, Socket.IO typed event interfaces, and Zod validation schemas—and lock the Contract Lock table upon completion.

## Files Owned
- `shared/src/constants.ts`
- `shared/src/types.ts`
- `shared/src/protocol.ts`
- `shared/src/schemas.ts`
- `shared/src/index.ts`
- `shared/tests/schemas.test.ts`

## Specification
1. `shared/src/constants.ts`:
   - `MIN_PLAYERS = 3`, `MAX_PLAYERS = 8`, `ROOM_CODE_LENGTH = 5`, `ROOM_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'`
   - Phase durations (`ROLE_ASSIGN_MS = 1500`, `COUNTDOWN_MS = 3000`, `JITTER_MIN_MS = 400`, `JITTER_MAX_MS = 1400`, `BUZZER_TIMEOUT_MS = 5000`, `SLAP_ANIMATION_MS = 1800`, `REVEAL_MS = 4000`, `RECONNECT_GRACE_MS = 10000`, `EMOTE_COOLDOWN_MS = 1500`)
   - `AVATARS`: 8 cartoon courtyard personas (`chintu`, `meera`, `raju`, `tara`, `kabir`, `nina`, `golu`, `zoya`) with display name, primary/secondary hex colors, and accessory key.
   - `BLUFF_EMOTES`: `['whistle', 'sweat', 'point', 'smirk']`.
2. `shared/src/types.ts`:
   - `GamePhase`, `AvatarId`, `BluffEmoteId`, `RoomSettings`, `Player`, `PlayerStats`, `RoundState`, `ProjectedRoundState` (`slapperId: string | null`, `lockedOutAttackerIds: string[]`), `ProjectedRoomState`, `MatchSummary`, `MatchAwards`, `ErrorCode`.
3. `shared/src/protocol.ts`:
   - `ClientToServerEvents`, `ServerToClientEvents`, `RoomAckResponse` strictly matching `docs/NETWORK_PROTOCOL.md`.
4. `shared/src/schemas.ts`:
   - Zod schemas for every `ClientToServerEvents` payload (validating player name `2..16` trimmed chars, 5-char room code uppercase, valid `AvatarId`, valid `BluffEmoteId`, valid `RoomSettings`).
5. Update **Contract Lock** table in `docs/IMPLEMENTATION_PLAN.md` to `Locked` when `FND-02` finishes.

## Tasks
- [ ] Implement `shared/src/constants.ts` with game timings, room constants, 8 avatars, and 4 bluff emotes.
- [ ] Implement `shared/src/types.ts` with strict domain, projected state, and match summary types.
- [ ] Implement `shared/src/protocol.ts` with complete `ClientToServerEvents` and `ServerToClientEvents` interfaces matching `docs/NETWORK_PROTOCOL.md`.
- [ ] Implement `shared/src/schemas.ts` with Zod validators for all client payloads and export everything from `shared/src/index.ts`.
- [ ] Write `shared/tests/schemas.test.ts` testing valid and malformed payloads (oversized names, bad room codes, unknown avatar/emote IDs).
- [ ] Build `@tokka/shared`, verify `npm run check` passes (including `check:docs` verifying every event in `protocol.ts` is documented in `NETWORK_PROTOCOL.md`), and mark Contract Lock `Locked` in `docs/IMPLEMENTATION_PLAN.md`.

## Acceptance Checks
- **Automated:** `npm run check` passes; `shared/tests/schemas.test.ts` passes all cases; `npm run build -w @tokka/shared` emits clean `.d.ts` and `.js` files.
- **Manual:** Review `shared/src/protocol.ts` against `docs/NETWORK_PROTOCOL.md` to confirm zero missing or mismatched event names.

## Out of Scope
- Server state machine logic (`ENG-01`), Socket.IO handlers (`ENG-02`), or client UI (`FND-03`, `UI-*`).
