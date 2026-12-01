# 2D Rendering & Howler Audio Spec — Tokka

## 1. HTML5 Canvas 2D Stage Architecture

- **Logical Coordinate Space:** Fixed `1920 × 1080` (`16:9` 1080p landscape).
- **Responsive Scaling:** `CanvasStage.tsx` wraps `<canvas>` inside a `ResizeObserver` container, computes uniform fit scale + DPR clamped to `Math.min(window.devicePixelRatio || 1, 2)`, and scales the 2D context cleanly so artwork stays razor-sharp on Retina and mobile screens without hurting FPS.
- **Zero-React-Re-Render Loop:** `StageController` runs `requestAnimationFrame`, reads snapshots from `useGameStore.getState()`, and stores all animation timers, spring physics, particles, and screen shake in local mutable objects.

---

## 2. Warm Village Courtyard Soil Background (`GFX-01`)

Rendered onto a cached **offscreen background canvas** on resize/init so static courtyard geometry costs `< 0.5ms` per frame:

1. **Warm Golden-Hour Sky Gradient:** `#FBE6C2` (top) -> `#F4C78D` (horizon).
2. **Distant Village Courtyard Wall:** Low mud-plaster / terracotta wall (`#D99B66`) with subtle brick lines, terracotta roof cap (`#B55336`), and leafy neem/mango tree silhouettes peeking over the wall.
3. **Layered Soil Ground (Primary Theme):**
   - Base warm packed earth `#C98A55` transitioning to foreground rich soil `#B3723F`.
   - Hand-drawn subtle darker soil patches (`#9E5F30`), scattered smooth pebbles (`#876A58`), faint swept-dirt arc strokes, and small vibrant courtyard grass tufts (`#6A994E`) along the wall edges.
4. **Props & Depth Anchors:**
   - **Wooden Stool (*Pira*):** Foreground center-bottom (`x: 960, y: 818`) with warm wood grain (`#8C5230`), short sturdy legs, and soft elliptical ground shadow.
   - **Attacker Lineup Spots:** Evenly spaced along a subtle curved soil arc behind the stool (`y: 525–562`, `x` distributed symmetrically for 2–7 Attackers).

---

## 3. Cartoon Characters & 8 Avatar Personas

All 8 characters share a modular **cartoon vector rig** drawn in Canvas 2D with bold espresso ink outlines (`#2A1B14`, `5px` stroke), squash-and-stretch body capsules, floating/swinging hands, expressive eyes/brows, and distinct headgear/palettes:

1. `chintu` — Saffron Kurta & Red Cap
2. `meera` — Teal Scarf & Twin Pigtails
3. `raju` — Mustard Vest & Messy Spikes
4. `tara` — Berry Tunic & Round Glasses
5. `kabir` — Forest Hoodie & Backward Cap
6. `nina` — Coral Ribbon & Curly Bob
7. `golu` — Sky Shirt & Sleepy Headband
8. `zoya` — Plum Jacket & Star Hairclip

---

## 4. POV & Animation State Machine (`GFX-01` + `GFX-02`)

### 4.1 Attacker POV (`viewerId !== victimId`)
- **Wide Courtyard Shot:** Victim sits on the wooden stool in foreground (`scale: 1.15`, facing away toward bottom-right/front with a colorful cloth blindfold wrapped around head). Lineup of Attackers stands facing the Victim's back.
- **`BUZZER_COUNTDOWN` / `BUZZER_DRAW`:** Attackers bounce slightly in a ready crouch; false-started Attackers show a cartoon sweat drop + crossed arms + dimmed lockout halo.
- **`SLAP_ANIMATION` (`1800ms` timeline):**
  1. `0–420ms` **Sprint In:** Winning Attacker leans forward and dashes across the soil toward the Victim's stool, kicking up small **soil dust puffs**.
  2. `420–680ms` **Exaggerated Open-Hand Wind-Up:** Attacker raises a comically oversized open cartoon palm behind their head with motion arc streaks.
  3. `680–820ms` **Impact (`TOKKA!`):** Giant open-hand arc connects with back of Victim's head -> starburst comic impact (`SMACK!` / `TOKKA!` badge), **screen shake** (`10px` decaying over `350ms`), bright impact flash, and **Victim Flinch** begins!
  4. `820–1350ms` **Victim Flinch & Retreat:** Victim's head snaps forward (`+28°` pitch), eyes squeeze (`>_<`), mouth forms cartoon `'O'`, stool wobbles, and 3 golden stars orbit above their head. Simultaneously, the Slapper scrambles backward to their exact lineup slot.
  5. `1350–1800ms` **Settle Innocent:** Slapper lands cleanly in formation looking completely innocent before `GUESS_PHASE` starts.
- **`GUESS_PHASE`:** Lineup faces forward innocently; bluff emotes (`whistle`, `sweat`, `point`, `smirk`) animate above triggering Attackers.

### 4.2 Victim POV (`viewerId === victimId`)
- **`ROLE_ASSIGN` -> `SLAP_ANIMATION` (Anti-Cheat Blindfolded Perspective):**
  - Renders the **blindfolded close-up POV** (warm sunlit vignette + fabric blindfold edge overlay + Victim character centered on the stool facing the camera/away from lineup; **zero Attackers are drawn or animated**).
  - At `680ms` into `SLAP_ANIMATION` (`game:slap_impact`), Victim plays the full **dramatic flinch**: sudden head recoil, comic stars orbiting, `"WHACK!"` burst behind the head, dust puffs around the stool, and `12px` screen shake — without ever revealing direction or attacker identity.
- **`GUESS_PHASE` (Turnaround):**
  - Quick `300ms` camera whip/turnaround reveals all Attackers standing innocently in the lineup.
  - Hovering/tapping an Attacker highlights them with a golden target ring (`#F4A226`); clicking emits `game:guess` (via callback prop to UI feature, never directly from `game/`).

---

## 5. Howler.js Audio Architecture (`AUD-01`)

- **Library:** `howler` (`Howl`, `Howler`) wrapped in `client/src/services/audio/audioEngine.ts`.
- **Asset Directory:** `client/public/sfx/` — supports `.mp3` or `.wav` clips. `AUD-01` includes a small Node generator script that produces clean, playable default `.wav` clips for all 8 cues so the game has audio immediately, and custom recorded `.mp3`/`.wav` clips can be dropped in with matching filenames.
- **Autoplay Unlock:** First pointer/keyboard gesture invokes `Howler.ctx?.resume()` silently.
- **Persistence:** `localStorage` keys `tokka_muted` (`boolean`) and `tokka_volume` (`0..1`, default `0.8`).

### Required SFX Cue Manifest

| Cue Key | File (`client/public/sfx/`) | Trigger Moment |
| :--- | :--- | :--- |
| `countdown_tick` | `countdown-tick.wav` | `3`, `2`, `1` countdown steps |
| `buzzer_go` | `buzzer-go.wav` | Server emits `game:buzzer_go` (`SLAP!`) |
| `false_start` | `false-start.wav` | Attacker false-starts (Attacker POV only) |
| `footsteps` | `footsteps.wav` | Slap sprint start (`0ms` of `SLAP_ANIMATION`) |
| `slap_smack` | `slap-smack.wav` | Open-hand impact moment (`680ms` of `SLAP_ANIMATION`) |
| `emote_pop` | `emote-pop.wav` | Bluff emote bubble appears |
| `guess_correct` | `guess-correct.wav` | `REVEAL_AND_SWAP` when Victim guessed right |
| `guess_wrong` | `guess-wrong.wav` | `REVEAL_AND_SWAP` when Victim guessed wrong |
