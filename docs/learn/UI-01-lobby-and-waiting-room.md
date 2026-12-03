# `UI-01`: Socket Service, Lobby & Waiting Room

## 1. What Was Built
Implemented the single `socket.io-client` transport boundary (`socketClient.ts` + `sessionStorage.ts`), the Landing screen (`LandingPanel.tsx`), the Waiting Room (`WaitingRoomPanel.tsx` + `HostSettingsPanel.tsx`), global `TopBar` with Rules & Audio Settings modals, and connected them into `LobbyPage.tsx` and `App.tsx`.

## 2. Key Concepts
- **Single Socket Boundary:** Only `client/src/services/socket/socketClient.ts` imports `socket.io-client`; UI components call `socketService` methods while reading reactive state from `useGameStore`.
- **Automatic Session Restore:** `{ roomCode, playerId, sessionToken, name, avatarId }` persists in `sessionStorage`, allowing a tab refresh to rejoin within the server's `10s` grace window.
- **Audio Autoplay Unlock:** Every `socketService` user action and modal `[Test Slap SFX]` button calls `audioEngine.unlock()` so browser audio works reliably.

## 3. Data Flow
```text
LandingPanel / WaitingRoomPanel ──► socketService ──► Socket.IO Server
                                         ▲
useGameStore ◄── room:state / events ────┘
```

## 4. File Tour
| File | Responsibility |
| :--- | :--- |
| `client/src/services/socket/*` | Single `socket.io-client` wrapper + `sessionStorage` token persistence |
| `client/src/features/lobby/LandingPanel.tsx` | `?room=` prefill, nickname validation, 8-avatar picker, Create/Join |
| `client/src/features/lobby/WaitingRoomPanel.tsx` | Room code + invite copy, live roster, avatar switcher, Ready, Start |
| `client/src/features/lobby/HostSettingsPanel.tsx` | Host controls for Rounds, Guess Timer, and Fill with AI Bots |
| `client/src/features/lobby/TopBar.tsx`, `HowToPlayModal.tsx`, `SettingsModal.tsx` | Header, Rules modal, and Howler Audio Settings + `[Test Slap SFX]` |
| `client/src/pages/LobbyPage.tsx`, `App.tsx` | Thin lobby page & root socket connect/reconnect lifecycle |

## 5. Try It Yourself
Run `npm run dev` and open `http://localhost:5173` in 2+ browser tabs to create a room, copy the invite link, toggle AI bots, and refresh a tab to test `sessionToken` reconnect.
