# Chunk Plan — `AUD-01`: Howler.js SFX Engine & Audio Clips

- **Wave:** 4
- **Depends:** `FND-03`
- **PD items to settle:** `PD-09` (Accepted)
- **Read first:** `AGENTS.md` -> `docs/IMPLEMENTATION_PLAN.md` -> `docs/ARCHITECTURE.md` -> `docs/DECISIONS.md` -> `docs/RENDERING_AND_AUDIO.md` -> `AUD-01`

---

## Goal & Overview
Implement the **Howler.js** sound effects engine (`audioEngine.ts`) implementing `AudioService` from `FND-03`, generate clean playable default `.wav` clips for all 8 SFX cues in `client/public/sfx/` (ready for drop-in custom `.mp3`/`.wav` replacements), handle browser autoplay unlock, and persist mute/volume settings in `localStorage`.

## Files Owned
- `scripts/generate-sfx.mjs`
- `client/public/sfx/countdown-tick.wav`
- `client/public/sfx/buzzer-go.wav`
- `client/public/sfx/false-start.wav`
- `client/public/sfx/footsteps.wav`
- `client/public/sfx/slap-smack.wav`
- `client/public/sfx/emote-pop.wav`
- `client/public/sfx/guess-correct.wav`
- `client/public/sfx/guess-wrong.wav`
- `client/src/services/audio/audioEngine.ts`
- `client/src/services/audio/index.ts`
- `client/tests/audioEngine.test.ts`

## Specification
1. `scripts/generate-sfx.mjs`: Pure Node script generating crisp 16-bit PCM `.wav` clips (no external binaries needed) for each of the 8 cues (`countdown-tick`, `buzzer-go`, `false-start`, `footsteps`, `slap-smack` punchy noise+pitch drop, `emote-pop`, `guess-correct` cheerful chord, `guess-wrong` comical trombone drop).
2. `client/src/services/audio/audioEngine.ts`:
   - Preloads all 8 `Howl` instances pointing to `/sfx/<cue>.wav` (configurable extension map if `.mp3` overrides are added).
   - Implements `play(cue)`, `setMuted(muted)`, `setVolume(vol)`, `getState()`, `unlock()`, and `subscribe(listener)`.
   - Persists `tokka_muted` and `tokka_volume` safely in `localStorage`.
   - Unlocks `Howler.ctx?.resume()` on first user gesture.
3. Update `VolumeControl` wiring via `client/src/services/audio/index.ts` export (replacing stub usage).

## Tasks
- [ ] Write `scripts/generate-sfx.mjs` and generate all 8 `.wav` files in `client/public/sfx/`.
- [ ] Implement `client/src/services/audio/audioEngine.ts` using `howler` (`Howl`, `Howler`) and `localStorage` persistence.
- [ ] Export active singleton via `client/src/services/audio/index.ts`.
- [ ] Write `client/tests/audioEngine.test.ts` mocking `howler` to verify preloading, mute/volume persistence, `play(cue)` dispatch, and safe error handling when `localStorage` is unavailable.
- [ ] Run `npm run check` and confirm all tests pass.

## Acceptance Checks
- **Automated:** `npm run check` passes; all 8 `.wav` files exist in `client/public/sfx/` and `audioEngine.test.ts` passes.
- **Manual:** In browser, click `[Test Slap SFX]` in Settings modal and adjust volume slider + mute toggle across page reloads to verify audible slap SFX and persistence.

## Out of Scope
- Wiring SFX calls into Socket/HUD gameplay events (`UI-01`, `UI-02`, `UI-03`).
