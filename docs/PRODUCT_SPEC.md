# Product Specification — Tokka

## 1. Product Vision

**Tokka** is a fast, hilarious 2D multiplayer social-deduction and reaction party game inspired by the classic backyard circle game where one blindfolded player sits in front while the group races to land a playful slap from behind—and the Victim must turn around and guess who did it.

Set on a warm, sunlit **village courtyard soil stage**, Tokka pairs expressive **cartoon characters**, an exaggerated **open-hand cartoon slap** with comic **victim flinch** reactions, and crisp **Howler.js** sound effects with a strict server-authoritative anti-cheat design so nobody can peek at who slapped them.

- **Genre:** 2D Social Deduction & Reaction Party Game
- **Players:** 3 to 8 players per room (human friends + optional AI Bots for solo/duo play & QA)
- **Session Length:** 3–7 minutes for a standard 10-round match, or Endless party mode

---

## 2. Player Personas & Roles

1. **The Party Host:** Creates a room, shares the 5-character room code or invite link, toggles AI bots and round count, and starts/ends the match.
2. **The Victim (1 per round):** Sits on the foreground wooden stool (*pira*) blindfolded, listens for suspenseful cues, takes the sudden slap + flinch, turns around, and reads faces/bluffs to spot the culprit.
3. **The Attackers (2–7 per round):** Stand in a horizontal lineup on the courtyard soil behind the Victim, race on the synchronized buzzer draw (`Space` or tap), watch the winner sprint up for the open-hand slap, and spam innocent bluff emotes during the guess phase.

---

## 3. Core Features & Acceptance Criteria

### F1 — Room Creation, Joining & Reconnect
- Host creates a room and receives a 5-character code (e.g., `K7M4P`) plus one-click copy invite link (`?room=K7M4P`).
- Players enter a display name (2–16 chars) and pick from 8 cartoon courtyard avatars.
- Clients store `{ roomCode, playerId, sessionToken }` in `sessionStorage` so refreshing or brief mobile network drops reconnect seamlessly within `10s`.

### F2 — Waiting Room & Optional AI Bots
- Shows live player roster, host crown badge, ready checkmarks, avatar picker, and Host Settings (Match Mode: `5 / 10 / 15 Rounds` or `Endless`; Guess Timer: `10s / 15s / 20s`; `Fill with AI Bots` toggle).
- Match Start activates when `>= 3` total players (humans + bots) are present and all connected humans are Ready (Host is auto-ready or toggles Ready).

### F3 — Synchronized Buzzer Draw & Anti-Pre-Fire Jitter
- Round begins by assigning 1 Victim (random in Round 1; determined by previous round swap thereafter) and placing all other players as Attackers.
- Countdown displays `3... 2... 1...` followed by a hidden server-randomized delay (`400ms–1400ms`) before `SLAP!` (`game:buzzer_go`).
- **False Start:** Any Attacker pressing before `SLAP!` is locked out for that round (`falseStart = true`). Their lockout is shown only to Attackers (never leaked to the Victim).
- **Winner:** First non-locked Attacker whose `game:buzz` reaches the server after `game:buzzer_go` wins the slap right.
- **Fallback:** If all Attackers false-start or `5s` elapse without a valid buzz, the server randomly picks one Attacker to slap so rounds never stall.

### F4 — Exaggerated Open-Hand Slap & Victim POV Asymmetry
- **Attackers' View:** See the winning Attacker dash across the soil behind the Victim, wind up an exaggerated open-hand cartoon slap, smack the back of the Victim's head with a comic `TOKKA!` burst + soil dust puff, and dash back into formation.
- **Victim's View (Blindfolded POV):** Cannot see the lineup or who dashed. Sees a suspenseful blindfolded view, hears footsteps + sharp slap SFX, and triggers a dramatic **flinch animation** (head snaps forward, `>_<` squeezed eyes, orbiting stars, stool wobble, camera shake).
- **Security Invariant:** Server redacts `slapperId` AND `lockedOutAttackerIds` from all Victim payloads until `REVEAL_AND_SWAP`.

### F5 — Victim Turnaround, Guess & Attacker Bluff Emotes
- After the slap animation (`~1.8s`), the Victim turns around to face the innocent-looking Attacker lineup for `15s`.
- Victim clicks/taps any Attacker directly on the 2D canvas (or fallback quick-select buttons below the stage).
- Attackers can tap 4 cosmetic bluff emotes (`Whistle`, `Sweat`, `Point`, `Smirk`) with a `1.5s` cooldown; bubbles pop above their heads on the canvas.

### F6 — Reveal, Role Swap & Scoring
- `REVEAL_AND_SWAP` (`4s`) reveals the true `slapperId` and highlights the Victim's guess:
  - **Correct Guess:** Victim earns `+1` point and **swaps roles** with the Slapper (Slapper becomes next round's Victim; former Victim joins Attackers).
  - **Wrong Guess / Timeout:** Slapper earns `+1` point and **Victim remains on the stool** for the next round.

### F7 — Match Summary & Play Again
- Displays a cartoon podium (Top 3), full player leaderboard, and playful match awards:
  - **Fastest Hand** (best average buzzer reaction time)
  - **Iron Detective** (most correct Victim guesses)
  - **Stool Veteran** (most consecutive rounds stuck as Victim)
- Host can click **Play Again** to return everyone to the Waiting Room keeping names/avatars.

### F8 — Audio & How-to-Play Controls
- Persistent header controls for Mute/Unmute, Volume slider (persisted in `localStorage`), and a concise **How to Play** rules modal.

---

## 4. Edge Cases & Recovery Rules

| Scenario | Expected Behavior |
| :--- | :--- |
| Two Attackers buzz within milliseconds | Server processes single-threaded Node event loop sequentially; exact first receipt wins. |
| All Attackers false-start | Server immediately picks a random Attacker as slapper after short beat (`500ms`) so the Victim never waits indefinitely. |
| Victim disconnects mid-round (`> 10s` grace) | Round aborts cleanly. If `>= 3` players remain, random Attacker becomes Victim and starts next round; otherwise return room to `LOBBY`. |
| Attacker who won buzzer disconnects during `SLAP_ANIMATION` | Animation completes using cached avatar; if `< 3` players remain afterward, return to `LOBBY`. |
| Host disconnects permanently | Earliest-joined connected human becomes the new Host; toast notifies room. |
| Victim refreshes browser tab mid-guess | `sessionToken` restores Victim state *still redacted* (`slapperId: null`), preserving anti-cheat integrity. |

---

## 5. Explicit v1 Out of Scope

- User accounts, passwords, OAuth, or persistent database profiles
- Global matchmaking / public room browser / ranked MMR
- Voice chat or free-text room chat (bluff emotes cover social banter safely)
- Single-device pass-and-play mode (simultaneous buzzer requires separate devices)
- Custom image uploads for avatars
- Multi-server horizontal scaling (single Node process `Map<RoomCode, RoomState>` for v1)
