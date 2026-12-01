# `FND-03`: Tailwind v4 Design Tokens & App Shell

## 1. What Was Built
Configured Tailwind CSS v4 `@theme` courtyard soil/arcade design tokens, Google Fonts (`Fredoka`, `Nunito`, `JetBrains Mono`), the Zustand snapshot store (`useGameStore`), the `AudioService` interface and no-op stub, 7 reusable cartoon UI primitives, thin page shells, and the top-level `App.tsx` phase router.

## 2. Key Concepts
- **Tailwind CSS v4 CSS-First `@theme`:** All soil/arcade colors, fonts, and hard-offset cartoon shadows live in `client/src/index.css` with zero `tailwind.config.ts`.
- **Snapshot-Only Zustand Store:** `useGameStore` holds only authoritative server snapshots and UI toasts/errors—keeping 60fps Canvas animations cleanly decoupled in `GFX-01`/`GFX-02`.
- **Zero-Socket UI Primitives:** Components under `client/src/components/` and `client/src/pages/` stay completely isolated from `socket.io-client`.

## 3. Data Flow
```text
useGameStore (roomState?.phase)
  ├── null | 'LOBBY' -> LobbyPage (Button, Card, AvatarPreview, VolumeControl)
  ├── active phases  -> GameStagePage
  └── 'MATCH_END'    -> MatchSummaryPage
```

## 4. File Tour
| File | Responsibility |
| :--- | :--- |
| `client/index.html`, `client/src/index.css` | Fonts and Tailwind v4 `@theme` courtyard soil/cartoon tokens |
| `client/src/stores/gameStore.ts` | Authoritative Zustand store for room, round events, errors, and toasts |
| `client/src/services/audio/audioTypes.ts`, `audioStub.ts` | Audio cue contract and default no-op stub before `AUD-01` |
| `client/src/components/*.tsx` | `Button`, `Card`, `Badge`, `Modal`, `ToastContainer`, `VolumeControl`, `AvatarPreview` |
| `client/src/pages/*.tsx`, `App.tsx`, `main.tsx` | Thin route shells and phase-based view switcher |

## 5. Try It Yourself
Run `npm run dev` and open `http://localhost:5173` to inspect the courtyard soil theme, fonts, all 8 cartoon `AvatarPreview` badges, and `VolumeControl`.
