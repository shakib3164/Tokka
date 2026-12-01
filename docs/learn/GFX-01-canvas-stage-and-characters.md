# `GFX-01`: 2D Courtyard Soil Stage & Cartoon Rigs

## 1. What Was Built
Built the 1080p (`1920×1080`) HTML5 Canvas 2D rendering layer for **Tokka**, featuring an offscreen-cached warm village courtyard soil background with a foreground wooden stool (*pira*), 8 modular cartoon character rigs with `5px` ink outlines, symmetric lineup math + hit-testing, and `StageController` / `CanvasStage.tsx`.

## 2. Key Concepts
- **Offscreen Courtyard Cache:** Static sky, mud-plaster courtyard wall, layered soil, pebbles, grass tufts, and stool render once to an offscreen `HTMLCanvasElement`, reducing per-frame background cost to a single `drawImage`.
- **Zero-React-Re-Render Loop:** `StageController` runs `requestAnimationFrame` and reads `useGameStore.getState()` directly, keeping hover/bobbing state out of React.
- **Logical `1920×1080` Space + DPR Cap:** `CanvasStage` scales via `ResizeObserver` (`dpr <= 2`) and maps DOM pointer coordinates back to logical `1920×1080` for crisp hit-testing.

## 3. Data Flow
```text
useGameStore.getState() ──► StageController.render()
                              ├── drawImage(cachedCourtyard)
                              ├── computeLineupPositions() -> drawCharacter() (Attackers)
                              └── STOOL_POS -> drawCharacter() (Victim)
```

## 4. File Tour
| File | Responsibility |
| :--- | :--- |
| `client/src/game/constants.ts`, `types.ts` | `1920×1080` dimensions, stool/lineup anchors, pose/hitbox types |
| `client/src/game/courtyardBackground.ts` | Offscreen cached village courtyard soil scene & wooden stool |
| `client/src/game/characterRig.ts` | Modular cartoon rig + 8 avatar accessories + blindfolded/locked poses |
| `client/src/game/layoutMath.ts` | Curved lineup positions and logical pointer hit-testing |
| `client/src/game/StageController.ts`, `CanvasStage.tsx` | 60fps rAF loop, `ResizeObserver`, and Zustand bridge |
| `client/tests/layoutMath.test.ts` | Unit tests for `1920×1080` lineup symmetry and hitbox picking |

## 5. Try It Yourself
Run `npm run test` to run `layoutMath.test.ts`, or mount `<CanvasStage />` inside `GameStagePage` (wired in `UI-02`).
