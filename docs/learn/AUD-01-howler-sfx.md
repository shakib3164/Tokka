# `AUD-01`: Howler.js SFX Engine & Audio Clips

## 1. What Was Built
Implemented the Howler.js audio engine (`audioEngine.ts`), exported it from `client/src/services/audio/index.ts`, generated 8 lightweight 16-bit PCM `.wav` clips in `client/public/sfx/` via `scripts/generate-sfx.mjs`, and added mocked Vitest coverage in `client/tests/audioEngine.test.ts`.

## 2. Key Concepts
- **Drop-In Custom Audio Ready:** All 8 cues map to `/sfx/<cue>.wav`, so custom recorded `.mp3`/`.wav` clips can replace the generated defaults anytime without changing gameplay code.
- **Autoplay Unlock & Lazy Preload:** `unlock()` preloads `Howl` instances and resumes suspended `AudioContext` on the first user gesture.
- **Safe Persistence:** `tokka_muted` and `tokka_volume` persist in `localStorage` with `try/catch` guards for restricted environments.

## 3. Data Flow
```text
UI / Gameplay Event ──► audioEngine.play(cue) ──► Preloaded Howl bank (/sfx/*.wav)
VolumeControl       ──► setMuted / setVolume  ──► Howler.mute/volume + localStorage
```

## 4. File Tour
| File | Responsibility |
| :--- | :--- |
| `scripts/generate-sfx.mjs` | Synthesizes 8 compact `.wav` clips (`countdown-tick`..`guess-wrong`) |
| `client/public/sfx/*.wav` | 8 playable default SFX files (`4–14 KB` each) |
| `client/src/services/audio/audioEngine.ts`, `index.ts` | Howler.js `AudioService` singleton and exports |
| `client/tests/audioEngine.test.ts` | Unit tests mocking `howler` for mute, volume clamping, and playback |

## 5. Try It Yourself
Run `node scripts/generate-sfx.mjs` to regenerate default `.wav` clips or `npm run test` to verify `audioEngine.test.ts`.
