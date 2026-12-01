# Chunk Plan — `GFX-01`: 2D Courtyard Soil Stage & Cartoon Rigs

- **Wave:** 3
- **Depends:** `FND-02`, `FND-03`
- **PD items to settle:** `PD-01` (Accepted), `PD-03` (Accepted)
- **Read first:** `AGENTS.md` -> `docs/IMPLEMENTATION_PLAN.md` -> `docs/ARCHITECTURE.md` -> `docs/DECISIONS.md` -> `docs/RENDERING_AND_AUDIO.md` -> `docs/PERFORMANCE.md` -> `GFX-01`

---

## Goal & Overview
Build the 60fps HTML5 Canvas 2D warm village courtyard stage, cached offscreen soil background + wooden stool (*pira*), 8 modular cartoon character rigs, lineup layout math, and the Zustand `.getState()` / `.subscribe()` bridge component `CanvasStage.tsx`.

## Files Owned
- `client/src/game/constants.ts`
- `client/src/game/types.ts`
- `client/src/game/courtyardBackground.ts`
- `client/src/game/characterRig.ts`
- `client/src/game/layoutMath.ts`
- `client/src/game/StageController.ts`
- `client/src/game/CanvasStage.tsx`
- `client/tests/layoutMath.test.ts`

## Specification
1. Logical `1920 × 1080` canvas coordinate system scaled via `ResizeObserver` with `dpr <= 2`.
2. `courtyardBackground.ts`: Builds and caches an offscreen `HTMLCanvasElement` drawing the golden-hour sky, terracotta village courtyard wall + neem/mango tree silhouettes, layered warm ochre/terracotta soil (`#C98A55` -> `#B3723F`), smooth pebbles, swept-dirt arcs, grass tufts, and foreground wooden stool (*pira*) with soft shadow.
3. `characterRig.ts`: Modular Canvas 2D cartoon renderer with bold `#2A1B14` ink outlines (`5px`), squash-and-stretch breathing idle, expressive eyes/brows, distinct palettes + headgear/accessories for all 8 avatars (`chintu`..`zoya`), nameplates, and blindfold accessory for the sitting Victim.
4. `layoutMath.ts`: Pure coordinate helpers computing symmetric curved lineup positions behind the stool for 2–7 Attackers and pointer hit-testing in logical `1920 × 1080` coordinates.
5. `StageController.ts` & `CanvasStage.tsx`: Reads `useGameStore.getState()` without triggering React re-renders; keeps zero `socket.io-client` imports.

## Tasks
- [ ] Define logical stage coordinates, color palettes, and local animation structs in `client/src/game/constants.ts` & `types.ts`.
- [ ] Implement offscreen cached `courtyardBackground.ts` (warm village courtyard, soil layers, pebbles, grass tufts, wooden stool).
- [ ] Implement `characterRig.ts` supporting all 8 cartoon avatars, idle bobbing, ready crouch, locked-out crossed-arms pose, and Victim blindfold pose.
- [ ] Implement `layoutMath.ts` + `client/tests/layoutMath.test.ts` verifying lineup spacing and hitboxes across 2–7 Attackers.
- [ ] Implement `StageController.ts` (60fps `requestAnimationFrame` loop + `useGameStore.subscribe`) and `CanvasStage.tsx`.
- [ ] Run `npm run check` and verify zero layering violations (`no-socket-in-renderer-or-ui`).

## Acceptance Checks
- **Automated:** `npm run check` passes; `layoutMath.test.ts` passes.
- **Manual:** Temporarily preview or inspect via Storybook/dev view (or `UI-02` integration) to verify crisp HiDPI soil courtyard, stool, and all 8 cartoon avatars render at 60fps.

## Out of Scope
- Open-hand slap sprint animation, victim flinch, particles, screen shake, or blindfolded Victim POV (`GFX-02`).
