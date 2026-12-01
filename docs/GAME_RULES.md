# Authoritative Game Rules — Tokka

All round transitions, timers, buzzer resolution, scoring, and role swaps are governed exclusively by the pure server state machine in `server/src/engine/`.

---

## 1. Round State Machine

```mermaid
stateDiagram-v2
    [*] --> LOBBY
    LOBBY --> ROLE_ASSIGN : Host starts match (>= 3 players, humans ready)
    ROLE_ASSIGN --> BUZZER_COUNTDOWN : Victim & Attackers seated (1.5s intro)
    BUZZER_COUNTDOWN --> BUZZER_DRAW : Countdown 3-2-1 + jitter (400-1400ms) ends -> GO
    BUZZER_DRAW --> SLAP_ANIMATION : First valid Attacker buzz OR 5s timeout / all false-start fallback
    SLAP_ANIMATION --> GUESS_PHASE : Open-hand slap + victim flinch completes (1.8s)
    GUESS_PHASE --> REVEAL_AND_SWAP : Victim submits guess OR 15s guess timer expires
    REVEAL_AND_SWAP --> ROLE_ASSIGN : Match continues (next round, 4s reveal ends)
    REVEAL_AND_SWAP --> MATCH_END : Target rounds reached OR Host ends match
    MATCH_END --> LOBBY : Host clicks Play Again
    BUZZER_COUNTDOWN --> LOBBY : Players drop < 3
    BUZZER_DRAW --> LOBBY : Players drop < 3
    SLAP_ANIMATION --> LOBBY : Players drop < 3
    GUESS_PHASE --> LOBBY : Players drop < 3
```

---

## 2. Phase-by-Phase Rules

### 2.1 `LOBBY`
- Minimum **3 players**, maximum **8 players** (humans + optional AI bots).
- Host can configure:
  - `roundLimit`: `5`, `10` (default), `15`, or `null` (Endless mode).
  - `guessDurationSec`: `10`, `15` (default), or `20`.
  - `botsEnabled`: `boolean` + `botCount` (auto-fills up to 3–4 players when enabled, or customizable up to `8 - humans`).
- Match starts when `players.length >= 3` and every connected human player has `ready === true`.

### 2.2 `ROLE_ASSIGN` (`1500ms`)
- **Round 1:** Randomly selects 1 connected player as the **Victim** (`victimId`); all other players become **Attackers**.
- **Round 2+:** `victimId` is determined by the previous round's outcome (either stayed the same or swapped with the Slapper).
- Resets per-round transient fields: `slapperId = null`, `slapTriggerReason = null`, `guessedAttackerId = null`, `lockedOutAttackerIds = []`, `reactionMsByPlayer = {}`.

### 2.3 `BUZZER_COUNTDOWN` (`3000ms` + `400ms..1400ms` hidden jitter)
- Displays `3... 2... 1...` across `3000ms`, then waits a server-generated random jitter (`400ms` to `1400ms`) before emitting `game:buzzer_go` and entering `BUZZER_DRAW`.
- **False Start Rule:** If any Attacker sends `game:buzz` during `BUZZER_COUNTDOWN` (before `BUZZER_DRAW`):
  - Add their `playerId` to `lockedOutAttackerIds`.
  - Emit `game:false_start` **only to Attackers** (NEVER to the Victim!).
  - If **every** Attacker is now locked out, immediately select a random Attacker as `slapperId` (`slapTriggerReason = "all_false_start"`), wait a brief `400ms` beat, and transition to `SLAP_ANIMATION`.

### 2.4 `BUZZER_DRAW` (up to `5000ms`)
- Server records `buzzerGoAtMs` upon entering `BUZZER_DRAW`.
- First non-locked Attacker whose valid `game:buzz` packet is processed by the server wins:
  - `slapperId = playerId`
  - `slapTriggerReason = "buzz"`
  - `reactionTimeMs = now - buzzerGoAtMs`
  - Immediately transitions to `SLAP_ANIMATION`.
- **Tie-Breaking:** Strictly single-threaded server receipt order (first packet processed wins). Client clocks are never trusted.
- **Timeout Fallback (`5000ms`):** If no valid buzz arrives within `5000ms`, the server selects a random non-disconnected Attacker (preferring non-locked Attackers if any remain, otherwise any Attacker) with `slapTriggerReason = "timeout"` and transitions to `SLAP_ANIMATION`.

### 2.5 `SLAP_ANIMATION` (`1800ms`)
- Server broadcasts `room:state` (with `slapperId` **redacted** for the Victim!) and `game:slap_impact`.
- Attackers see the Slapper sprint across the courtyard soil, wind up an exaggerated **open-hand cartoon slap**, impact the Victim, and sprint back to the lineup.
- Victim sees blindfolded suspense, hears footsteps + slap, and plays the **victim flinch** animation + screen shake.

### 2.6 `GUESS_PHASE` (`15000ms` default, configurable `10s/15s/20s`)
- Victim turns around to face the full lineup.
- Victim submits `game:guess { targetPlayerId }` (must be a valid Attacker in the room, not the Victim).
- During `GUESS_PHASE`, Attackers may trigger cosmetic bluff emotes (`whistle`, `sweat`, `point`, `smirk`) with a `1500ms` per-player cooldown.
- On timeout (`phaseEndsAtMs` reached with no guess): `guessedAttackerId = null` (counts as a miss) and transitions to `REVEAL_AND_SWAP`.

### 2.7 `REVEAL_AND_SWAP` (`4000ms`)
- Server stops redacting `slapperId` — everyone sees who slapped and whom the Victim guessed.
- **Outcome A — Victim Guessed Correctly (`guessedAttackerId === slapperId`):**
  - Victim earns `+1` point (`stats.correctGuesses += 1`).
  - **Role Swap:** `nextVictimId = slapperId`; former Victim becomes an Attacker.
- **Outcome B — Victim Guessed Wrong OR Timed Out:**
  - Slapper earns `+1` point (`stats.successfulSlaps += 1`).
  - **No Swap:** `nextVictimId = currentVictimId` (Victim remains on the stool; `stats.consecutiveVictimRounds` increments).
- After `4000ms`:
  - If `roundLimit !== null && roundNumber >= roundLimit` (or Host requested `room:end_match`), transition to `MATCH_END`.
  - Otherwise increment `roundNumber`, apply `nextVictimId`, and enter `ROLE_ASSIGN`.

### 2.8 `MATCH_END`
- Computes podium (sorted by `score` desc, tie-break by `correctGuesses + successfulSlaps` desc, then `avgReactionMs` asc) and match awards:
  - **Fastest Hand:** Lowest average valid buzzer reaction time (`ms`).
  - **Iron Detective:** Highest `correctGuesses`.
  - **Stool Veteran:** Highest `maxVictimStreak`.
- Host may trigger `room:play_again` to reset scores/rounds and return everyone to `LOBBY`.

---

## 3. AI Bot Behavior Rules (`ENG-03`)

- Bots never bypass the state machine; they invoke the exact same engine action handlers through a server-side bot scheduler.
- **Buzzer Draw:** Each bot schedules a reaction delay sampled around `320ms–950ms` after `BUZZER_DRAW` begins, with a small `8%` chance of false-starting `150ms–400ms` early during `BUZZER_COUNTDOWN`.
- **Victim Guess:** If a bot is Victim, it waits `2.0s–5.5s` into `GUESS_PHASE` and picks a random Attacker (slightly weighted if any Attacker triggered extra emotes, purely for flavor).
- **Bluff Emotes:** Attacker bots occasionally emit a random bluff emote (`~35%` chance per round) `1.5s–6.0s` into `GUESS_PHASE`.

---

## 4. Disconnect, Reconnect & Host Migration Rules

- On socket disconnect during an active match, mark player `connected = false` and start a `10s` grace timer.
- If they reconnect with matching `{ roomCode, playerId, sessionToken }` within `10s`, restore their socket and immediately push `projectStateForPlayer(state, playerId)`.
- If the `10s` grace timer expires:
  - Remove human player from `players` (if `remainingPlayers < 3`, immediately transition room back to `LOBBY` with toast `"Not enough players — returned to lobby"`).
  - If `remainingPlayers >= 3` and the departed player was the **Victim**, abort the active round, assign a random remaining Attacker as `victimId`, and start `ROLE_ASSIGN` cleanly.
  - If the departed player was the **Slapper** during `GUESS_PHASE`, complete the round normally (or allow Victim to guess remaining players) — wait: to keep `GUESS_PHASE` fair and solvable, if the **Slapper** permanently disconnects before `REVEAL_AND_SWAP`, abort the round and restart `ROLE_ASSIGN` with a toast explaining why.
  - If the departed player was the **Host**, promote the earliest-joined connected human player to `hostId`.
