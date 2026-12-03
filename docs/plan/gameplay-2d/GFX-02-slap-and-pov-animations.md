# Chunk Plan — `GFX-02`: Open-Hand Slap, Victim Flinch & POVs

- **Wave:** 4
- **Depends:** `GFX-01`
- **PD items to settle:** `PD-01` (Accepted), `PD-08`
- **Read first:** `AGENTS.md` -> `docs/IMPLEMENTATION_PLAN.md` -> `docs/ARCHITECTURE.md` -> `docs/RENDERING_AND_AUDIO.md` -> `docs/screens/game-stage-victim.md` -> `docs/screens/game-stage-attacker.md` -> `GFX-02`

---

## Goal & Overview
Bring **Tokka** to life with the exaggerated open-hand cartoon slap animation, dramatic Victim flinch reaction (recoil, `>_<` eyes, orbiting dizzy stars, stool wobble, screen shake), soil dust particles, strict blindfolded Victim POV (never rendering Attackers before turnaround), bluff emote bubbles, and interactive canvas guess hitboxes.

## Files Owned
- `client/src/game/particles.ts`
- `client/src/game/slapAnimator.ts`
- `client/src/game/victimPovRenderer.ts`
- `client/src/game/emoteBubbles.ts`
- `client/src/game/StageController.ts` *(extend `GFX-01` controller)*
- `client/src/game/CanvasStage.tsx` *(add `onSelectAttacker` callback prop & pointer hover/tap)*
- `client/tests/slapAnimator.test.ts`

## Specification
1. `particles.ts`: Capped particle pool (`<= 40` items) for courtyard soil dust puffs (during sprint & stool wobble), comic starburst spikes (`TOKKA!` / `WHACK!`), and Victim orbiting dizzy stars.
2. `slapAnimator.ts`: Pure timeline interpolation (`0..1800ms`) driving:
   - `0..420ms`: Slapper leans forward & sprints across soil toward Victim stool (`emitDust`).
   - `420..680ms`: Exaggerated oversized open-hand wind-up behind head with speed arc.
   - `680..820ms`: Impact! Open palm connects -> comic burst + flash + `10–12px` decaying screen shake.
   - `820..1350ms`: **Victim Flinch** (`+28°` head/torso recoil, squeezed `>_<` eyes, `'O'` mouth, stool tilt wobble, 3 orbiting dizzy stars) while Slapper dashes back.
   - `1350..1800ms`: Slapper settles cleanly into innocent lineup stance.
3. `victimPovRenderer.ts`:
   - When `viewerId === victimId` during `ROLE_ASSIGN`..`SLAP_ANIMATION`: draws blindfolded close-up courtyard POV (warm sunlit vignette + fabric blindfold edge + Victim seated on stool; **zero Attackers drawn**). At `680ms` into `SLAP_ANIMATION`, plays dramatic flinch + `"WHACK!"` burst + screen shake.
   - On `GUESS_PHASE` start: plays `300ms` turnaround transition revealing innocent lineup + hover/tap golden target rings.
4. `emoteBubbles.ts`: Draws comic speech/thought bubbles above Attackers (`whistle` musical notes, `sweat` droplets, `point` hand, `smirk` grin) decaying after `1.6s`.

## Tasks
- [x] Implement `particles.ts` (capped soil dust, comic starburst, dizzy stars).
- [x] Implement `slapAnimator.ts` (pure keyframe timeline for sprint, open-hand wind-up, impact, victim flinch, and retreat) + `slapAnimator.test.ts`.
- [x] Implement `victimPovRenderer.ts` (blindfolded Victim close-up POV, flinch trigger, `300ms` turnaround reveal).
- [x] Implement `emoteBubbles.ts` rendering the 4 bluff emotes above Attackers.
- [x] Integrate into `StageController.ts` & `CanvasStage.tsx` (exposing `onSelectAttacker?: (playerId: string) => void` for `GUESS_PHASE` and `onStageImpact?: () => void` / audio hook triggers).
- [x] Run `npm run check` and verify 60fps performance discipline (no per-frame Zustand writes).

## Acceptance Checks
- **Automated:** `npm run check` passes; `slapAnimator.test.ts` validates timeline bounds and flinch peak values.
- **Manual:** Verify both Attacker POV (open-hand slap + sprint + flinch) and Victim POV (blindfolded flinch without revealing Attackers) in browser once `UI-02` connects.

## Out of Scope
- Howler audio file loading (`AUD-01`) or React HUD buttons (`UI-02`).
