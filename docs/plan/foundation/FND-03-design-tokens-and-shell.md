# Chunk Plan — `FND-03`: Tailwind v4 Design Tokens & App Shell

- **Wave:** 2
- **Depends:** `FND-01`
- **PD items to settle:** `PD-01` (Accepted), `PD-03` (Accepted), `PD-11`
- **Read first:** `AGENTS.md` -> `docs/IMPLEMENTATION_PLAN.md` -> `docs/ARCHITECTURE.md` -> `docs/DECISIONS.md` -> `docs/DESIGN_SYSTEM.md` -> `FND-03`

---

## Goal & Overview
Configure Tailwind CSS v4 `@theme` warm village courtyard soil & cartoon arcade tokens, create reusable cartoon UI primitives, set up the Zustand `useGameStore` snapshot store, define the audio service contract interface, and wire the responsive top-level `App.tsx` view router shell.

## Files Owned
- `client/index.html` (Google Fonts `Fredoka`, `Nunito`, `JetBrains Mono` + page title `"Tokka"`)
- `client/src/index.css`
- `client/src/stores/gameStore.ts`
- `client/src/services/audio/audioTypes.ts`
- `client/src/services/audio/audioStub.ts`
- `client/src/components/Button.tsx`
- `client/src/components/Card.tsx`
- `client/src/components/Badge.tsx`
- `client/src/components/Modal.tsx`
- `client/src/components/ToastContainer.tsx`
- `client/src/components/VolumeControl.tsx`
- `client/src/components/AvatarPreview.tsx`
- `client/src/pages/LobbyPage.tsx` (placeholder shell)
- `client/src/pages/GameStagePage.tsx` (placeholder shell)
- `client/src/pages/MatchSummaryPage.tsx` (placeholder shell)
- `client/src/App.tsx`

## Specification
1. `client/src/index.css`: Import Tailwind v4 (`@import "tailwindcss";`) and declare exact `@theme` tokens from `docs/DESIGN_SYSTEM.md` (`soil-dark`, `soil-mid`, `soil-warm`, `sand-cream`, `parchment`, `ink`, `slap-red`, `sun-gold`, `leaf-green`, `sky-teal`, `plum-accent`, cartoon shadows, font families).
2. `client/src/stores/gameStore.ts`: Zustand store holding `roomState`, `localPlayerId`, `connectionStatus`, `lastEmote`, `lastSlapImpact`, `toasts`, `lastError`, plus clean setter/reset actions.
3. Shared UI components strictly under `< 150` lines each, zero `socket.io-client` imports, using `lucide-react` icons and `>= 44px`/`48px` mobile touch targets.
4. `App.tsx`: Switches cleanly between `LobbyPage` (`roomState === null || phase === 'LOBBY'`), `GameStagePage` (active match phases), and `MatchSummaryPage` (`phase === 'MATCH_END'`), plus renders `ToastContainer`.

## Tasks
- [x] Update `client/index.html` and write `client/src/index.css` with Tailwind v4 `@theme` courtyard soil/cartoon tokens.
- [x] Create `client/src/stores/gameStore.ts` and `client/src/services/audio/audioTypes.ts` + `audioStub.ts`.
- [x] Build shared UI primitives (`Button`, `Card`, `Badge`, `Modal`, `ToastContainer`, `VolumeControl`, `AvatarPreview`).
- [x] Create thin placeholder `LobbyPage.tsx`, `GameStagePage.tsx`, `MatchSummaryPage.tsx`, and wire `App.tsx`.
- [x] Verify `npm run check` passes cleanly.

## Acceptance Checks
- **Automated:** `npm run check` passes with zero ESLint or TypeScript errors.
- **Manual:** Run `npm run dev` and open in browser (desktop & 375px mobile viewport) to confirm courtyard soil theme styling, font rendering, and button press animations render properly.

## Out of Scope
- Real Socket.IO client logic (`UI-01`), Canvas 2D renderer (`GFX-01`), or Howler.js implementation (`AUD-01`).
