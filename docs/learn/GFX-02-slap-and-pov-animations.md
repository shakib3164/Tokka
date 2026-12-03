# `GFX-02`: Open-Hand Slap, Victim Flinch & POVs

## 1. What Was Built
Implemented the full `1800ms` exaggerated open-hand cartoon slap animation (`slapAnimator.ts`), dramatic Victim flinch + orbiting dizzy stars + `12px` decaying screen shake, capped `40`-particle courtyard soil dust pool (`particles.ts`), strict blindfolded Victim close-up POV (`victimPovRenderer.ts`), bluff emote bubbles (`emoteBubbles.ts`), and `StageController` / `CanvasStage` integration.

## 2. Key Concepts
- **Pure Keyframe Timeline (`computeSlapFrame`):** Separating `0..1800ms` interpolation into a pure function lets Vitest verify sprint, wind-up, impact (`680ms`), flinch/retreat, and settle without a browser DOM.
- **POV Information Asymmetry in Canvas:** When `localPlayerId === round.victimId` during pre-guess phases, `victimPovRenderer` draws only the blindfolded Victim and impacts—zero Attackers are rendered until `GUESS_PHASE` opens with a `300ms` turnaround wipe.
- **Bounded GC-Free Particles:** `ParticlePool` caps active soil dust puffs at `40` items so 60fps stays smooth on mobile.

## 3. Data Flow
```text
StageController.render(nowMs)
  ├── computeSlapFrame(elapsedMs) -> Attacker sprint + open-hand slap + Victim flinch + shake
  ├── viewerIsVictim && blindfolded -> drawVictimBlindfoldPov() (no Attackers)
  └── Attacker POV / GUESS_PHASE -> lineup + drawEmoteBubble() + ParticlePool
```

## 4. File Tour
| File | Responsibility |
| :--- | :--- |
| `client/src/game/particles.ts` | Capped `40`-item soil dust pool, comic starburst (`TOKKA!`/`WHACK!`), dizzy stars |
| `client/src/game/slapAnimator.ts` | Pure `0..1800ms` slap/flinch timeline + oversized open-hand renderer |
| `client/src/game/victimPovRenderer.ts` | Blindfolded Victim close-up POV + `300ms` turnaround wipe |
| `client/src/game/emoteBubbles.ts` | Comic speech bubbles for `whistle`, `sweat`, `point`, `smirk` |
| `client/src/game/StageController.ts`, `CanvasStage.tsx` | 60fps POV/slap/emote orchestration + `onStageImpact` callback |
| `client/tests/slapAnimator.test.ts` | Unit tests verifying all 5 slap sub-phases and flinch bounds |

## 5. Try It Yourself
Run `npm run test` to run `slapAnimator.test.ts`, or play a round in the browser once `UI-02` mounts `CanvasStage`.
