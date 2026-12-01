# Network Protocol & Anti-Cheat Spec — Tokka

Transport: **Socket.IO** over WebSocket/HTTP, with **Zod** runtime validation on every incoming client event and strict role-based state projection on every outgoing server payload.

---

## 1. Connection & Session Reconnect Handshake

- Clients maintain a persistent `sessionToken` (UUID v4) and `playerId` per room in `sessionStorage`.
- On initial `room:create` or `room:join`, the server returns `{ playerId, sessionToken, roomCode }` via Socket.IO acknowledgment callback AND emits `room:state`.
- On reconnect after refresh or brief mobile drop, the client emits `room:join` with `{ roomCode, name, avatarId, sessionToken }` (or `room:reconnect` payload inside `room:join` with optional `sessionToken`), and the server restores the existing player slot if within the `10s` grace window.

---

## 2. Client-to-Server Events (`ClientToServerEvents`)

All payloads are validated with Zod schemas in `shared/src/schemas.ts`. Invalid payloads trigger `room:error` (`INVALID_PAYLOAD`) without mutating room state.

| Event | Payload Interface | Allowed Phases | Notes |
| :--- | :--- | :--- | :--- |
| `room:create` | `{ name: string; avatarId: AvatarId; sessionToken?: string }` | Pre-room | Ack returns `{ ok, roomCode, playerId, sessionToken }` |
| `room:join` | `{ roomCode: string; name: string; avatarId: AvatarId; sessionToken?: string }` | Pre-room / Reconnect | Case-insensitive 5-char code; reconnects if `sessionToken` matches |
| `room:leave` | `{}` | Any | Voluntary leave; triggers cleanup/migration |
| `room:update_profile` | `{ name?: string; avatarId?: AvatarId }` | `LOBBY` | Updates caller's display name or avatar |
| `room:toggle_ready` | `{ ready: boolean }` | `LOBBY` | Toggles caller's ready status |
| `room:update_settings` | `{ roundLimit?: 5 \| 10 \| 15 \| null; guessDurationSec?: 10 \| 15 \| 20; botsEnabled?: boolean; botCount?: number }` | `LOBBY` | Host-only; rejected if non-host |
| `room:start_match` | `{}` | `LOBBY` | Host-only; requires `>= 3` players & all humans ready |
| `room:end_match` | `{}` | Active game | Host-only; transitions cleanly to `MATCH_END` |
| `room:play_again` | `{}` | `MATCH_END` | Host-only; resets scores/round & returns to `LOBBY` |
| `game:buzz` | `{}` | `BUZZER_COUNTDOWN`, `BUZZER_DRAW` | Attackers only; triggers false-start lockout or buzzer win |
| `game:guess` | `{ targetPlayerId: string }` | `GUESS_PHASE` | Victim only; target must be an active Attacker |
| `game:emote` | `{ emote: BluffEmoteId }` | `GUESS_PHASE` | Attackers only; `1500ms` server-enforced cooldown |

---

## 3. Server-to-Client Events (`ServerToClientEvents`)

| Event | Payload Interface | Recipients | Redaction Rules |
| :--- | :--- | :--- | :--- |
| `room:state` | `ProjectedRoomState` | Targeted per socket via `projectStateForPlayer` | **MUST redact `slapperId` & `lockedOutAttackerIds` from Victim before `REVEAL_AND_SWAP`** |
| `game:buzzer_go` | `{ roundNumber: number; serverTimestampMs: number }` | **Attackers only** (or Victim sees only generic audio/tense cue without buzzer prompt) | Emitted when `BUZZER_DRAW` opens |
| `game:false_start` | `{ roundNumber: number; playerId: string }` | **Attackers only** | **NEVER emitted to Victim socket** |
| `game:slap_impact` | `{ roundNumber: number; slapperId: string \| null; impactAtMs: number }` | All players in room | `slapperId` MUST be `null` for Victim socket; full ID for Attackers |
| `game:emote_broadcast` | `{ roundNumber: number; playerId: string; emote: BluffEmoteId; sentAtMs: number }` | All players in room | Only during `GUESS_PHASE` |
| `room:toast` | `{ id: string; level: 'info' \| 'warning' \| 'success'; message: string }` | All players in room | Host migration, disconnects, etc. |
| `room:error` | `{ code: ErrorCode; message: string }` | Sender socket only | Validation or rule violation errors |

---

## 4. Victim Redaction Anti-Cheat Spec (Critical Invariant)

Every `room:state` broadcast MUST pass through the pure function:

```ts
export function projectStateForPlayer(
  state: RoomState,
  viewerPlayerId: string
): ProjectedRoomState
```

### Mandatory Redaction Rules
Let `isViewerVictim = state.round?.victimId === viewerPlayerId`.
Let `isRevealOrLater = state.phase === 'REVEAL_AND_SWAP' || state.phase === 'MATCH_END'`.

When `isViewerVictim && !isRevealOrLater`:
1. `projected.round.slapperId` **MUST be `null`** (never the real ID, never an empty string that differs by player).
2. `projected.round.slapTriggerReason` **MUST be `null`**.
3. `projected.round.lockedOutAttackerIds` **MUST be `[]`** (empty array — otherwise the Victim could eliminate false-starters by deduction!).
4. `projected.round.slapperReactionMs` **MUST be `null`**.
5. The transport layer MUST NEVER emit `game:false_start` to the Victim's socket ID, and `game:slap_impact` sent to the Victim MUST have `slapperId: null`.

### Verification Requirement
- `ENG-01` must include Vitest unit tests asserting `projectStateForPlayer(state, victimId)` strips all 4 fields across `ROLE_ASSIGN`, `BUZZER_COUNTDOWN`, `BUZZER_DRAW`, `SLAP_ANIMATION`, and `GUESS_PHASE`, while preserving them for Attackers and revealing them in `REVEAL_AND_SWAP`.
- `ENG-02` must include Socket.IO integration tests capturing live payloads received by a Victim client socket and asserting `JSON.stringify(payload).includes(slapperId)` is `false` for all pre-reveal events (`room:state`, `game:slap_impact`, `game:false_start`).
