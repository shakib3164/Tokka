# Decisions & Proposed Defaults (`PD-*`) — Tokka

Every `PD-*` decision marked `Proposed` MUST be confirmed as `Accepted` by the human before any chunk blocked by it may begin.

---

## Summary Status Table

| ID | Topic | Status | Decision Summary | Blocking Chunks |
| :--- | :--- | :--- | :--- | :--- |
| `PD-01` | Title, Courtyard Soil Theme & Open-Hand Slap/Flinch | **Accepted** | Title: **Tokka**. Warm village courtyard soil background, cartoon characters, exaggerated open-hand slap + victim flinch. | `FND-03`, `GFX-01`, `GFX-02` |
| `PD-02` | Player Capacity & AI Bots | **Accepted** | Min 3, max 8 players per room + optional "Fill with AI Bots" toggle in lobby. | `FND-02`, `ENG-03`, `UI-01` |
| `PD-03` | Frontend & 2D Rendering Stack | **Accepted** | React 19 + Vite + Tailwind CSS v4 + Zustand + HTML5 Canvas 2D (`1920×1080` logical space). | `FND-01`, `FND-03`, `GFX-01` |
| `PD-04` | Multiplayer Topology | **Accepted** | Online/LAN rooms with 4–6 char room codes via Node + Socket.IO; single-device pass-and-play out of scope for v1. | `FND-02`, `ENG-02`, `UI-01` |
| `PD-05` | Buzzer Draw Rules | **Accepted** | `3-2-1` countdown + `400ms–1400ms` random jitter; false start locks Attacker out for the round; `5s` timeout or all-false-start randomly selects an Attacker. | `FND-02`, `ENG-01`, `UI-02` |
| `PD-06` | Scoring & Match End | **Accepted** | `+1` Attacker (unspotted slap), `+1` Victim (correct guess); Fixed Rounds (default 10, options 5/10/15) or Endless mode. | `FND-02`, `ENG-01`, `UI-03` |
| `PD-07` | Turn Timers | **Accepted** | `15s` guess timer (auto-miss on timeout); `4s` reveal phase before next round starts automatically. | `FND-02`, `ENG-01`, `UI-02` |
| `PD-08` | Attacker Bluff Emotes | **Accepted** | 4 cosmetic emotes during `GUESS_PHASE` (Innocent Whistle, Sweating, Pointing, Sly Smirk) with `1.5s` cooldown. | `FND-02`, `ENG-01`, `GFX-02`, `UI-02` |
| `PD-09` | Audio Engine (Howler.js) | **Accepted** | Howler.js (`howler`) playing `.mp3`/`.wav` clips from `client/public/sfx/` (with bundled default `.wav` clips for dev/QA). | `AUD-01` |
| `PD-10` | Disconnect & Host Migration | **Accepted** | `10s` reconnect grace via `sessionToken`; permanent Victim disconnect resets round (if `>= 3` players remain) or returns to Lobby; Host migrates to earliest-joined human. | `ENG-01`, `ENG-02` |
| `PD-11` | Device Support | **Accepted** | Desktop + Mobile responsive web (`Space` on desktop, large tap CTA on mobile, landscape-friendly stage). | `FND-03`, `UI-01`, `UI-02` |
| `PD-12` | Hosting & Deployment | **Accepted** | Single `npm run dev` via `concurrently`; production build deploys as single-instance Node server serving static client on Render / Fly.io / Railway. | `FND-01`, `REL-01` |

---

## Detailed Decision Records

### `PD-01` — Game Title, Visual Theme & Hit Style
- **Status:** `Accepted` *(confirmed by user on 2026-12-02)*
- **Decision:** The game is titled **Tokka**. The 2D stage depicts a **warm village courtyard** with a layered earthy **soil background** (pebbles, grass tufts, warm horizon, rustic wooden stool/*pira*) and expressive **cartoon characters** with bold dark outlines. The attack animation is an **exaggerated open-hand cartoon slap** to the back of the head, and the **Victim visibly flinches** (recoil, squeezed eyes, orbiting dizzy stars, stool wobble, screen shake).

### `PD-02` — Player Capacity & AI Bots
- **Status:** `Accepted` *(confirmed by user on 2026-12-02)*
- **Default:** Minimum **3** players, maximum **8** players per room. Lobby includes an optional **"Fill with AI Bots"** toggle (and bot count/fill-to-minimum controls) so 1–2 humans can play or test a full 3+ player match seamlessly.
- **Alternatives:** Strict human-only (blocks solo/duo testing).

### `PD-03` — Frontend & 2D Rendering Stack
- **Status:** `Accepted` *(confirmed by user on 2026-12-02)*
- **Decision:** React 19 + Vite + **Tailwind CSS v4** (`@tailwindcss/vite` + CSS `@theme`) + **Zustand** + **HTML5 Canvas 2D** rendered in a fixed `1920×1080` logical stage scaled cleanly via `ResizeObserver` (`dpr <= 2`).

### `PD-04` — Multiplayer Topology
- **Status:** `Accepted` *(confirmed by user on 2026-12-02)*
- **Default:** Real-time online/LAN rooms identified by 5-character unambiguous alphanumeric room codes (omitting `0/O/1/I`) over Node.js + Socket.IO. Single-device pass-and-play is out of scope for v1 because simultaneous buzzer reactions require separate devices/tabs.

### `PD-05` — Buzzer Draw Rules (Jitter, False Start, Timeout)
- **Status:** `Accepted` *(confirmed by user on 2026-12-02)*
- **Default:** Each round plays a `3... 2... 1...` countdown followed by a hidden server-randomized delay (`400ms–1400ms`) before emitting `SLAP!` (`game:buzzer_go`). Any Attacker pressing before `SLAP!` receives a **false-start lockout** for that round (and their identity is redacted from the Victim). If all Attackers false-start or `5000ms` elapse with no valid press, the server randomly picks one Attacker to execute the slap so the round never stalls.

### `PD-06` — Scoring & Match End Condition
- **Status:** `Accepted` *(confirmed by user on 2026-12-02)*
- **Default:**
  - **Attacker** earns `+1` point when they slap and the Victim guesses someone else (or times out).
  - **Victim** earns `+1` point when they correctly identify the slapper (and swaps out of the stool).
  - **Match Modes:** Fixed Round Count (`5`, `10` [default], or `15` rounds) OR Endless mode (Host can click "End Match" anytime).

### `PD-07` — Turn Timers
- **Status:** `Accepted` *(confirmed by user on 2026-12-02)*
- **Default:** `GUESS_PHASE` timer = `15s` (timeout triggers an automatic miss — Victim scores `0`, Slapper scores `+1`, Victim stays on stool). `REVEAL_AND_SWAP` phase = `4s` before automatically advancing to the next round.

### `PD-08` — Attacker Bluff Emotes
- **Status:** `Accepted` *(confirmed by user on 2026-12-02)*
- **Default:** During `GUESS_PHASE`, Attackers have 4 harmless visual emote buttons (`whistle`, `sweat`, `point`, `smirk`) on a `1.5s` per-player cooldown. Emotes appear as cartoon speech/thought bubbles above their avatar in the lineup—purely cosmetic, no forced mechanical tells.

### `PD-09` — Audio Engine (Howler.js)
- **Status:** `Accepted` *(confirmed by user on 2026-12-02)*
- **Decision:** Use **Howler.js** (`howler`) loading custom `.mp3`/`.wav` clips from `client/public/sfx/`. In `AUD-01`, bundle clean synthesized default `.wav` clips generated at build/setup time so audio works out-of-the-box, while allowing custom recorded `.mp3`/`.wav` clips to replace them drop-in without code changes.

### `PD-10` — Disconnect, Reconnect Grace & Host Migration
- **Status:** `Accepted` *(confirmed by user on 2026-12-02)*
- **Default:** Clients store `{ roomCode, playerId, sessionToken }` in `sessionStorage` and get a `10s` reconnect grace window on brief network drops. If the Victim disconnects permanently mid-round, the round aborts and a random remaining Attacker becomes Victim if `>= 3` players remain (otherwise return to `LOBBY`). If the Host disconnects permanently, host status transfers to the earliest-joined human player.

### `PD-11` — Device Support
- **Status:** `Accepted` *(confirmed by user on 2026-12-02)*
- **Default:** Desktop + Mobile responsive web. Desktop supports `Space` key for buzzer draw and mouse click for guessing; Mobile provides a giant thumb-friendly `SLAP!` tap zone (`>= 64px` height) and direct canvas/card tap targets (`>= 48px`).

### `PD-12` — Hosting & Deployment Target
- **Status:** `Accepted` *(confirmed by user on 2026-12-02)*
- **Default:** Local development uses a single `npm run dev` command (`concurrently` running Vite + `tsx watch` server). Production builds compile `@tokka/shared` and `@tokka/client` static assets served by the single-instance `@tokka/server` Express + Socket.IO process, compatible with Render, Fly.io, or Railway.

---

## Open Questions (`OQ-*`)

| ID | Question | Impacted Chunks | Current Working Assumption |
| :--- | :--- | :--- | :--- |
| `OQ-01` | Will the user supply custom recorded `.mp3`/`.wav` SFX files before `AUD-01`, or start with generated `.wav` placeholders and swap later? | `AUD-01`, `REL-01` | `AUD-01` generates clean `.wav` clips in `client/public/sfx/` so audio works immediately; user can overwrite files anytime. |
| `OQ-02` | Any specific character archetype names or cultural accessories desired for the 8 courtyard cartoon avatars? | `FND-02`, `GFX-01` | 8 distinct playful village/arcade cartoon personas with vibrant colors and distinctive hats/hairstyles. |
| `OQ-03` | Preferred production host for `REL-01` (Render, Fly.io, or Railway)? | `REL-01` | Provide generic Node + `PORT` single-server build + `render.yaml`/Dockerfile-ready start script. |
